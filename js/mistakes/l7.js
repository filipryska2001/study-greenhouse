// Typical mistakes for lecture 7 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l7.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { slots, extend } from './slots.js';
import { SheetModel } from '../sheet.js';

const lib = {
  // BEGIN homemade
  'homemade': function lib(ex, d, ref) {
    const V = d.at(/Value of unlevered/), E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), r = d.at(/Interest rate/), ebit = d.at(/EBIT/), X = d.at(/Investor's holding/);
    return [
      // D1: net income of the levered firm
      { id: 'no-interest', step: 'D1', wrong: `=${ebit}`,
        why: 'You used the whole EBIT as the profit of the levered firm. That firm must first pay interest on its debt, and only what is left belongs to the shareholders.',
        fix: 'Take the interest off EBIT: EBIT minus the interest rate times the debt.' },
      { id: 'interest-on-equity', step: 'D1', wrong: `=${ebit}-${r}*${E}`,
        why: 'You charged the interest rate on the equity of the levered firm. Interest is paid only on the money that was borrowed, so it is charged on the debt.',
        fix: 'Use the interest rate times the debt of the levered firm.' },
      { id: 'interest-on-firm-value', step: 'D1', wrong: `=${ebit}-${r}*${V}`,
        why: 'You charged the interest rate on the value of the unlevered firm. Interest is paid only on the debt of the levered firm, not on a whole firm value.',
        fix: 'Use the interest rate times the debt of the levered firm.' },
      { id: 'rate-not-times-debt', step: 'D1', wrong: `=${ebit}-${r}`,
        why: 'You took off only the interest rate itself, a small percentage, not the interest in money. The interest paid is the rate times the amount of debt.',
        fix: 'Multiply the interest rate by the debt before you take it off EBIT.' },
      { id: 'rate-as-whole-number', step: 'D1', wrong: `=${ebit}-${r}*100*${D}`,
        why: 'You typed the interest rate as a whole number instead of a percentage, so the interest is a hundred times too big.',
        fix: 'Point to the interest rate cell (or type it with a % sign).' },
      // D2: yearly cash to the investor
      { id: 'share-of-firm-value', step: 'D2', wrong: `=D1*${X}/${V}`,
        why: 'You worked out the investor\'s share by dividing by the value of the unlevered firm. The investor owns shares of the levered firm, so the share is the holding divided by that firm\'s equity.',
        fix: 'Use the holding divided by the equity of the levered firm.' },
      { id: 'unlevered-ebit-yield', step: 'D2', wrong: `=${X}*${ebit}/${V}`,
        why: 'You gave the investor a share of the EBIT of the unlevered firm. But the investor holds shares in the levered firm, whose shareholders get only what is left after interest.',
        fix: 'Use the net income of the levered firm times the holding divided by its equity.' },
      { id: 'full-interest-on-share', step: 'D2', wrong: `=${ebit}*${X}/${E}-${r}*${D}`,
        why: 'You took the investor\'s share of EBIT but then subtracted the interest of the whole firm. The investor carries only their share of the interest too.',
        fix: 'First take the interest off EBIT for the whole firm, then multiply by the investor\'s share.' },
      { id: 'interest-twice', step: 'D2', wrong: `=D1*${X}/${E}-${r}*${D}*${X}/${E}`,
        why: 'The net income already has the interest taken off. You took the investor\'s share of the interest off a second time.',
        fix: 'Just multiply the net income by the investor\'s share; do not subtract interest again.' },
      { id: 'no-brackets-share', step: 'D2', wrong: `=${ebit}-${r}*${D}*${X}/${E}`,
        why: 'Without brackets only the interest is multiplied by the investor\'s share, so the investor gets almost the whole EBIT.',
        fix: 'Put EBIT minus the interest in brackets, then multiply the bracket by the investor\'s share.' },
      { id: 'own-loan-interest', step: 'D2', wrong: `=D1*${X}/${E}-D4*${r}`,
        why: 'You took the interest on the private loan off the cash in part (a). In part (a) the investor only holds shares of the levered firm and has borrowed nothing.',
        fix: 'For part (a), the cash is just the net income times the investor\'s share of the equity.' },
      { id: 'discounted-cash', step: 'D2', wrong: `=D1*${X}/${E}/(1+${r})`,
        why: 'You discounted the yearly cash by one year. The question asks for the cash the investor gets each year, not its value today.',
        fix: 'Leave out the division by (1 + interest rate).' },
      { id: 'grossed-up-cash', step: 'D2', wrong: `=D1*${X}/${E}*(1+${r})`,
        why: 'You added interest on top of the investor\'s cash. The cash each year is just the investor\'s share of the net income.',
        fix: 'Leave out the multiplication by (1 + interest rate).' },
      { id: 'plus-not-times', step: 'D2', wrong: `=D1+${X}/${E}`,
        why: 'You added the ownership share to the net income instead of multiplying. The investor gets the share times the net income.',
        fix: 'Use a times sign between the net income and the investor\'s share.' },
      // D3: rate of return
      { id: 'return-over-firm-value', step: 'D3', wrong: `=D2/${V}`,
        why: 'You divided the investor\'s cash by the value of the unlevered firm. The return is measured on what the investor put in, the holding.',
        fix: 'Divide the yearly cash by the investor\'s holding.' },
      { id: 'net-income-over-firm', step: 'D3', wrong: `=D1/${V}`,
        why: 'You measured the return on all the money in the firm, the borrowed part included. The investor in part (a) put in only the holding.',
        fix: 'Divide the investor\'s yearly cash by the holding.' },
      { id: 'net-income-over-debt-plus-equity', step: 'D3', wrong: `=D1/(${E}+${D})`,
        why: 'You divided the net income by the whole levered firm (debt plus equity). The net income belongs only to the shareholders, and the investor\'s return is their cash divided by their holding.',
        fix: 'Divide the investor\'s yearly cash by the holding.' },
      { id: 'holding-added-back', step: 'D3', wrong: `=(D2+${X})/${X}`,
        why: 'You added the holding to the cash before dividing, so the result is one plus the return. The return is only the cash earned divided by the holding.',
        fix: 'Divide only the yearly cash by the holding.' },
      { id: 'return-upside-down', step: 'D3', wrong: `=${X}/D2`,
        why: 'You divided the wrong way round. The return is the cash you get divided by the money you put in.',
        fix: 'Divide the yearly cash by the holding.' },
      { id: 'return-minus-sign', step: 'D3', wrong: `=-D2/${X}`,
        why: 'A minus sign slipped in. The investor receives the cash, so the return is positive.',
        fix: 'Remove the minus sign.' },
      // D4: amount to borrow
      { id: 'loan-debt-over-value', step: 'D4', wrong: `=${X}*${D}/${V}`,
        why: 'You used the debt divided by the whole firm value. To copy the levered firm, the investor must borrow the same amount per unit of equity as the firm does: debt divided by equity.',
        fix: 'Multiply the holding by the debt divided by the equity of the levered firm.' },
      { id: 'loan-ratio-flipped', step: 'D4', wrong: `=${X}*${E}/${D}`,
        why: 'You turned the debt-equity ratio upside down. The investor borrows debt per unit of equity, so the debt goes on top.',
        fix: 'Multiply the holding by debt divided by equity.' },
      { id: 'loan-interest-not-amount', step: 'D4', wrong: `=${X}*${D}/${E}*${r}`,
        why: 'You multiplied the loan by the interest rate, which gives the yearly interest, not the amount to borrow.',
        fix: 'The amount to borrow is the holding times debt divided by equity, without the interest rate.' },
      { id: 'loan-equals-holding', step: 'D4', wrong: `=${X}`,
        why: 'You borrowed exactly the holding. The loan must copy the firm\'s own mix of debt and equity, so it depends on the debt-equity ratio.',
        fix: 'Multiply the holding by the debt divided by the equity of the levered firm.' },
      { id: 'loan-whole-debt', step: 'D4', wrong: `=${D}`,
        why: 'You took the whole debt of the levered firm. The investor owns only a small part of that firm, so borrows only the matching part of its debt.',
        fix: 'Multiply the holding by the debt divided by the equity.' },
      { id: 'loan-from-cash', step: 'D4', wrong: `=D2*${D}/${E}`,
        why: 'You started from the yearly cash instead of the holding. The loan copies the firm\'s debt for the money invested, so it starts from the holding.',
        fix: 'Multiply the holding (not the cash) by debt divided by equity.' },
      { id: 'loan-grossed-up', step: 'D4', wrong: `=${X}*${D}/${E}*(1+${r})`,
        why: 'You added interest to the loan. The amount to borrow is the money taken today; the interest is paid later out of the cash.',
        fix: 'Leave out the multiplication by (1 + interest rate).' },
      { id: 'loan-total-invested', step: 'D4', wrong: `=${X}*(1+${D}/${E})`,
        why: 'You gave the total amount to put into the unlevered firm (own money plus the loan). The question asks only for the part that is borrowed.',
        fix: 'Leave out your own holding: borrow the holding times debt divided by equity.' },
      { id: 'loan-cash-over-rate', step: 'D4', wrong: `=D2/${r}`,
        why: 'You found the loan whose interest equals the investor\'s cash. The loan should copy the levered firm\'s debt for the same holding, not match the cash.',
        fix: 'Multiply the holding by the debt divided by the equity of the levered firm.' },
      { id: 'loan-forgot-interest', step: 'D4', wrong: `=D2*${V}/${ebit}-${X}`,
        why: 'You found the loan that makes the earnings from the unlevered firm equal to the cash, but forgot that the investor also pays interest on the loan, so the loan is too small.',
        fix: 'Simply borrow the holding times debt divided by equity; then the earnings minus the interest give the same cash.' },
      // D9: cost of equity of the unlevered firm
      { id: 'coe-is-interest', step: 'D9', wrong: `=${r}`,
        why: 'You used the interest rate on the debt. The unlevered firm has no debt; its shareholders carry all the business risk and earn EBIT divided by the firm value.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-ebit-over-levered-equity', step: 'D9', wrong: `=${ebit}/${E}`,
        why: 'You divided EBIT by the equity of the levered firm. For the unlevered firm, all of EBIT goes to its own shareholders, so divide by its own value.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-interest-taken-off', step: 'D9', wrong: `=D1/${V}`,
        why: 'Your number only counts the profit that is left after interest. The unlevered firm has no debt, so it pays no interest and all of EBIT goes to its shareholders.',
        fix: 'Divide the whole EBIT by the value of the unlevered firm.' },
      { id: 'coe-ebit-itself', step: 'D9', wrong: `=${ebit}`,
        why: 'You wrote EBIT itself, an amount of money, as a rate. A cost of equity is a percentage: the earnings divided by the value.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-mm-wrong-way', step: 'D9', wrong: `=D3+${D}/${E}*(D3-${r})`,
        why: 'You added a leverage term to the levered return. Going from levered to unlevered, the cost of equity goes down, not up, because the unlevered firm has no debt risk.',
        fix: 'Simply divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-plain-average', step: 'D9', wrong: `=(D3+${r})/2`,
        why: 'You took a plain average of the levered return and the interest rate. Any average would have to be weighted by equity and debt; easier is EBIT divided by the firm value.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-homemade-position', step: 'D9', wrong: `=D2/D5`,
        why: 'You divided the cash by the total money put into the unlevered firm, but that cash is after paying loan interest. The unlevered shareholders earn EBIT divided by the firm value.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-mm-added', step: 'D9', wrong: `=${ebit}/${V}+(${ebit}/${V}-${r})*${D}/${E}`,
        why: 'Your number is the return on the shares of the levered firm. Those shares are riskier because of the debt. The unlevered firm has no debt, so its shareholders ask for less.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
      { id: 'coe-copied-levered', step: 'D9', wrong: `=D3`,
        why: 'You used the return on the levered firm\'s shares. Those shares are riskier because of the debt; the unlevered firm\'s shareholders earn less.',
        fix: 'Divide EBIT by the value of the unlevered firm.' },
    ];
  },
  // END homemade
  // BEGIN tax-vs-no-tax
  'tax-vs-no-tax': function lib(ex, d, ref) {
    const V = d.at(/Firm value/), ru = d.at(/Cost of equity today/), D = d.at(/New debt/), rd = d.at(/Cost of debt/), t = d.at(/Tax rate/);
    return [
      // D1: firm value, no taxes
      { id: 'debt-lowers-firm', step: 'D1', wrong: `=${V}-${D}`,
        why: 'You took the debt off the firm value. Without taxes, borrowing and buying back shares only changes who owns the firm (lenders and shareholders); the total value stays the same.',
        fix: 'With no taxes, the firm value after the buy-back equals the firm value before.' },
      { id: 'debt-added-to-firm', step: 'D1', wrong: `=${V}+${D}`,
        why: 'You added the borrowed money to the firm value. The borrowed money is paid out at once to buy back shares, so it does not stay in the firm.',
        fix: 'With no taxes, the firm value after the buy-back equals the firm value before.' },
      // D2: equity, no taxes
      { id: 'equity-taxed-no-tax-world', step: 'D2', wrong: `=${V}*(1-${t})`,
        why: 'You used the tax rate in part (a), but part (a) is a world with no taxes. Also, the equity falls because of the debt, not because of tax.',
        fix: 'In part (a), equity = firm value minus the new debt, with no tax at all.' },
      { id: 'equity-minus-interest', step: 'D2', wrong: `=${V}-${D}-${rd}*${D}`,
        why: 'You also took one year of interest off the equity. The value of the debt is the amount borrowed; the interest is already paid for by the firm\'s earnings and is not taken off the value again.',
        fix: 'Equity = firm value minus the new debt.' },
      // D3: cost of equity, no taxes
      { id: 'spread-flipped', step: 'D3', wrong: `=${ru}+(${rd}-${ru})*${D}/D2`,
        why: 'You took the cost of debt minus the cost of equity, so the cost of equity goes down. Debt makes the shares riskier, so the cost of equity must go up: use cost of equity minus cost of debt.',
        fix: 'Use (old cost of equity − cost of debt) times debt divided by equity.' },
      { id: 'wacc-as-coe', step: 'D3', wrong: `=(${ru}*D2+${rd}*${D})/(D2+${D})`,
        why: 'You worked out a weighted average of the cost of equity and the cost of debt. That is the WACC of the whole firm, which stays the same; the question asks for the return the shareholders now need.',
        fix: 'Use the old cost of equity plus (old cost of equity − cost of debt) times debt divided by equity.' },
      { id: 'coe-unchanged-a', step: 'D3', wrong: `=${ru}`,
        why: 'You kept the old cost of equity. After borrowing, the shareholders carry more risk because the lenders are paid first, so they ask for a higher return.',
        fix: 'Add (old cost of equity − cost of debt) times debt divided by equity.' },
      { id: 'ratio-debt-over-firm-a', step: 'D3', wrong: `=${ru}+(${ru}-${rd})*${D}/${V}`,
        why: 'You divided the debt by the firm value. The formula needs the debt-equity ratio: debt divided by the equity after the buy-back.',
        fix: 'Divide the debt by the equity of part (a).' },
      { id: 'ratio-firm-over-equity-a', step: 'D3', wrong: `=${ru}+(${ru}-${rd})*${V}/D2`,
        why: 'You put the firm value on top of the ratio. The ratio is debt divided by equity.',
        fix: 'Use the new debt divided by the equity.' },
      { id: 'tax-in-no-tax-world', step: 'D3', wrong: `=${ru}+(${ru}-${rd})*${D}/D2*(1-${t})`,
        why: 'You used the factor (1 − tax rate) in part (a), but part (a) has no taxes.',
        fix: 'Leave out the tax factor in part (a).' },
      { id: 'base-cost-of-debt-a', step: 'D3', wrong: `=${rd}+(${ru}-${rd})*${D}/D2`,
        why: 'You started from the cost of debt. The formula starts from the cost of equity of the firm without debt and adds the extra risk.',
        fix: 'Start from the old cost of equity.' },
      { id: 'levered-by-multiplying', step: 'D3', wrong: `=${ru}*(1+${D}/D2)`,
        why: 'Your number leaves out what the lenders get. The extra return for the debt is not the whole cost of equity times debt / equity, but only the gap between the cost of equity and the cost of debt.',
        fix: 'Use old cost of equity + (old cost of equity − cost of debt) × debt / equity.' },
      { id: 'not-divided-by-equity', step: 'D3', wrong: `=${ru}+(${ru}-${rd})*${D}`,
        why: 'You multiplied the gap by the debt itself, not by debt divided by equity. The formula needs the ratio, not an amount of money.',
        fix: 'Divide the debt by the equity before multiplying by the gap.' },
      // D4: firm value with taxes
      { id: 'firm-taxed', step: 'D4', wrong: `=${V}*(1-${t})`,
        why: 'You took tax off the firm value. The firm value given already is after tax; borrowing adds a tax saving on top, it does not take value away.',
        fix: 'Firm value with taxes = firm value + tax rate times the new debt.' },
      { id: 'shield-on-firm-value', step: 'D4', wrong: `=${V}+${t}*${V}`,
        why: 'You worked out the tax saving on the whole firm value. The tax saving comes only from the interest on the debt, so its value is the tax rate times the debt.',
        fix: 'Add the tax rate times the new debt.' },
      { id: 'shield-one-year', step: 'D4', wrong: `=${V}+${t}*${rd}*${D}`,
        why: 'You added only one year of tax saving (tax rate × interest). The firm saves this every year for ever, and the value of all those savings is the tax rate times the debt.',
        fix: 'Add the tax rate times the new debt.' },
      { id: 'shield-at-cost-of-equity', step: 'D4', wrong: `=${V}+${t}*${rd}*${D}/${ru}`,
        why: 'You discounted the yearly tax saving at the cost of equity. The tax saving is as safe as the interest, so it is discounted at the cost of debt, which gives just the tax rate times the debt.',
        fix: 'Add the tax rate times the new debt.' },
      { id: 'shield-taxed-again', step: 'D4', wrong: `=${V}+${t}*${D}*(1-${t})`,
        why: 'You took tax off the tax saving. The tax saving is already money the firm keeps; it is not taxed again.',
        fix: 'Add the tax rate times the new debt, with no (1 − tax rate).' },
      // D5: equity with taxes
      { id: 'debt-off-twice', step: 'D5', wrong: `=D4-2*${D}`,
        why: 'You took the debt off twice. Take it off the firm value once to get the equity.',
        fix: 'Equity = firm value with taxes minus the new debt, once.' },
      { id: 'shield-added-twice', step: 'D5', wrong: `=D4-${D}+${t}*${D}`,
        why: 'You counted the tax saving twice. It is already in the firm value with taxes, so now the full debt must be taken off and nothing else.',
        fix: 'Equity = firm value with taxes minus the new debt.' },
      // D6: cost of equity with taxes
      { id: 'coe-unchanged-b', step: 'D6', wrong: `=${ru}`,
        why: 'You kept the old cost of equity. The shares become riskier with debt also when there are taxes, so the shareholders want a higher return.',
        fix: 'Add (old cost of equity − cost of debt) × debt/equity × (1 − tax rate).' },
      { id: 'base-cost-of-debt-b', step: 'D6', wrong: `=${rd}+(${ru}-${rd})*(${D}/D5)*(1-${t})`,
        why: 'You started from the cost of debt. The formula starts from the cost of equity of the firm without debt.',
        fix: 'Start from the old cost of equity.' },
      { id: 'ratio-old-equity-b', step: 'D6', wrong: `=${ru}+(${ru}-${rd})*(${D}/D2)*(1-${t})`,
        why: 'You used the equity from the no-tax world. With taxes the equity is higher (it includes the tax saving), and that is the equity to use.',
        fix: 'Divide the debt by the equity of part (b).' },
      { id: 'ratio-debt-over-firm-b', step: 'D6', wrong: `=${ru}+(${ru}-${rd})*(${D}/D4)*(1-${t})`,
        why: 'You divided the debt by the firm value. The formula needs debt divided by equity.',
        fix: 'Divide the debt by the equity of part (b).' },
      { id: 'tax-rate-in-spread', step: 'D6', wrong: `=${ru}+(${ru}-${t})*(${D}/D5)*(1-${t})`,
        why: 'You used the tax rate inside the gap. The gap is the cost of equity minus the cost of debt; the tax rate only appears in the factor (1 − tax rate).',
        fix: 'Use (old cost of equity − cost of debt) in the gap.' },
      { id: 'tax-on-whole-coe', step: 'D6', wrong: `=(${ru}+(${ru}-${rd})*${D}/D5)*(1-${t})`,
        why: 'You multiplied the whole cost of equity by (1 − tax rate). Only the extra risk part from the debt is reduced by tax, not the starting cost of equity.',
        fix: 'Multiply only the gap × debt/equity part by (1 − tax rate).' },
      { id: 'one-minus-cost-of-debt', step: 'D6', wrong: `=${ru}+(${ru}-${rd})*(${D}/D5)*(1-${rd})`,
        why: 'In the factor you wrote 1 minus the cost of debt. The factor is 1 minus the tax rate.',
        fix: 'Use (1 − tax rate).' },
      { id: 'tax-factor-no-brackets', step: 'D6', wrong: `=${ru}+(${ru}-${rd})*(${D}/D5)*1-${t}`,
        why: 'The brackets around (1 − tax rate) are missing, so the whole tax rate is subtracted from the cost of equity.',
        fix: 'Put brackets around (1 − tax rate).' },
      { id: 'tax-factor-left-out', step: 'D6', wrong: `=${ru}+(${ru}-${rd})*${D}/D5`,
        why: 'You left out the factor (1 − tax rate). With taxes the debt is cheaper after tax, so the extra risk for shareholders grows more slowly.',
        fix: 'Multiply the extra part by (1 − tax rate).' },
      { id: 'part-a-times-tax', step: 'D6', wrong: `=D3*(1-${t})`,
        why: 'You multiplied the no-tax cost of equity by (1 − tax rate). The formula must be built again with the equity of part (b), and only the extra part is multiplied by (1 − tax rate).',
        fix: 'Use old cost of equity + gap × debt / equity of part (b) × (1 − tax rate).' },
      { id: 'tax-on-base-only', step: 'D6', wrong: `=${ru}*(1-${t})+(${ru}-${rd})*${D}/D5`,
        why: 'You put the factor (1 − tax rate) on the starting cost of equity instead of on the extra risk part.',
        fix: 'Keep the starting cost of equity as it is and multiply the gap × debt/equity part by (1 − tax rate).' },
      { id: 'after-tax-debt-in-spread', step: 'D6', wrong: `=${ru}+(${ru}-${rd}*(1-${t}))*${D}/D5`,
        why: 'You used the after-tax cost of debt inside the gap. In this formula the gap uses the plain cost of debt, and the whole extra part is multiplied by (1 − tax rate).',
        fix: 'Use (old cost of equity − cost of debt) × debt/equity × (1 − tax rate).' },
      { id: 'start-from-part-a', step: 'D6', wrong: `=D3+(D3-${rd})*${D}/D5*(1-${t})`,
        why: 'You started from the levered cost of equity of part (a). The formula always starts from the cost of equity of the firm without debt.',
        fix: 'Start from the old cost of equity (before the buy-back).' },
      { id: 'times-tax-rate', step: 'D6', wrong: `=${ru}+(${ru}-${rd})*(${D}/D5)*${t}`,
        why: 'You multiplied by the tax rate instead of by (1 − tax rate).',
        fix: 'Multiply the extra part by (1 − tax rate).' },
    ];
  },
  // END tax-vs-no-tax
  // BEGIN mm2-no-tax
  'mm2-no-tax': function lib(ex, d, ref) {
    const wacc = d.at(/WACC/), rd = d.at(/Borrowing/), wNow = d.at(/Debt share now/), wLater = d.at(/Debt share later/);
    const sp = `(${wacc}-${rd})`;
    // the same slip in the cost of equity now (D3, with D1) and with more debt (D4, with D2)
    // (some slips only in the first: in the second they give the same number as a different slip in the WACC with more
    // debt, and the matcher tries the cost of equity first, so it would show the wrong explanation)
    const both = (id, f, why, fix, nowOnly) => [
      { id: id + '-now', step: 'D3', wrong: f('D1', wNow), why, fix },
      !nowOnly && { id: id + '-later', step: 'D4', wrong: f('D2', wLater), why, fix },
    ];
    return [
      // D1 / D2: debt-to-equity
      { id: 'de-is-debt-share-now', step: 'D1', wrong: `=${wNow}`,
        why: 'You used the debt share itself where the formula needs debt-to-equity (debt divided by equity). The debt share is debt divided by the WHOLE firm, which is a different, smaller number.',
        fix: 'Work out debt-to-equity first: debt share / (1 − debt share).' },
      { id: 'de-is-debt-share-later', step: 'D2', wrong: `=${wLater}`,
        why: 'You used the new debt share itself where the formula needs debt-to-equity (debt divided by equity). The debt share is debt divided by the WHOLE firm, which is a different, smaller number.',
        fix: 'Work out debt-to-equity first: new debt share / (1 − new debt share).' },
      { id: 'de-times-100', step: 'D1', wrong: `=${wNow}/(1-${wNow})*100`,
        why: 'You multiplied debt-to-equity by 100. It is a plain ratio (debt divided by equity) that goes straight into the formula, not a percentage to scale up.',
        fix: 'Use debt share / (1 − debt share) without multiplying by 100.' },
      // D3 / D4: cost of equity
      { id: 're-is-wacc-now', step: 'D3', wrong: `=${wacc}`,
        why: 'You took the WACC as the cost of equity. With debt, the shareholders carry more risk than the firm as a whole, so they ask for more: the WACC plus a premium that grows with debt-to-equity.',
        fix: 'Use WACC + (WACC − borrowing rate) × debt-to-equity.' },
      { id: 're-is-wacc-later', step: 'D4', wrong: `=${wacc}`,
        why: 'You took the WACC as the cost of equity. With debt, the shareholders carry more risk than the firm as a whole, so they ask for more: the WACC plus a premium that grows with debt-to-equity.',
        fix: 'Use WACC + (WACC − borrowing rate) × the new debt-to-equity.' },
      ...both('re-multiplier', (de) => `=${wacc}*(1+${de})`,
        'With your formula the borrowing rate drops out, and the cost of equity is just the WACC made bigger. But the extra return for the shareholders comes from the GAP between the WACC and the borrowing rate: the firm earns the WACC on borrowed money and pays only the borrowing rate for it. Only this gap is multiplied by debt-to-equity.',
        'Use WACC + (WACC − borrowing rate) × debt-to-equity.'),
      { id: 're-debt-over-equity-share', step: 'D3', wrong: `=${rd}/(1-${wNow})`,
        why: 'You divided the borrowing rate by the equity share. That is not how the cost of equity is found: it starts from the WACC and adds the gap between the WACC and the borrowing rate, times debt-to-equity.',
        fix: 'Use WACC + (WACC − borrowing rate) × debt-to-equity.' },
      { id: 're-equity-share-in-spread', step: 'D3', wrong: `=${wacc}+${sp}*(1-${wNow})`,
        why: 'You multiplied the gap by the equity share. The gap between the WACC and the borrowing rate must be multiplied by debt-to-equity (debt divided by equity), because the extra risk for shareholders grows with the debt.',
        fix: 'Use WACC + (WACC − borrowing rate) × debt-to-equity.' },
      { id: 're-equity-share-chain', step: 'D4', over: { D3: `=${wacc}+${sp}*(1-${wNow})`, D4: `=D3+${sp}*(D2-D1)` }, wrong: `=${wacc}+${sp}*(1-${wNow})+${sp}*(D2-D1)`,
        why: 'You built the new cost of equity on top of the first one, but the first one is wrong: there you multiplied the gap by the equity share instead of by debt-to-equity. The error carries over.',
        fix: 'Fix the first cost of equity (WACC + gap × debt-to-equity today), or work out the new one directly: WACC + gap × new debt-to-equity.' },
      ...both('re-divided-by-de', (de) => `=${wacc}+${sp}/${de}`,
        'You divided by debt-to-equity, or (which gives the same number) you turned debt-to-equity upside down as equity divided by debt. Debt-to-equity is debt divided by equity, and the shareholders\' extra risk grows WITH it, so the gap between the WACC and the borrowing rate is multiplied by it.',
        'Use debt-to-equity = debt share / (1 − debt share), and WACC + (WACC − borrowing rate) × debt-to-equity.'),
      ...both('re-base-borrowing-rate', (de) => `=${rd}+${sp}*${de}`,
        'You started from the borrowing rate. The cost of equity starts from the WACC (the cost of the whole firm) and then adds the premium for debt.',
        'Use WACC + (WACC − borrowing rate) × debt-to-equity.', true),
      ...both('re-debt-share-in-gap', (de, w) => `=${wacc}+${sp}*${w}`,
        'You multiplied the gap by the debt share itself. The formula needs debt-to-equity (debt divided by equity); the debt share is debt divided by the WHOLE firm, which is a smaller number.',
        'Work out debt-to-equity = debt share / (1 − debt share), then use WACC + (WACC − borrowing rate) × debt-to-equity.', true),
      { id: 're-base-and-share-now', step: 'D3', wrong: `=${rd}+${sp}*${wNow}`,
        why: 'Two slips: you started from the borrowing rate instead of the WACC, and you multiplied the gap by the debt share instead of by debt-to-equity (debt divided by equity).',
        fix: 'Use WACC + (WACC − borrowing rate) × debt-to-equity, with debt-to-equity = debt share / (1 − debt share).' },
      { id: 're-later-from-first', step: 'D4', wrong: `=D3+${sp}*D2`,
        why: 'You added the whole premium for the new debt-to-equity on top of the FIRST cost of equity, which already contains a premium. The cost of equity always starts from the WACC.',
        fix: 'Use WACC + (WACC − borrowing rate) × the new debt-to-equity.' },
      ...both('re-minus', (de) => `=${wacc}-${sp}*${de}`,
        'Your premium for debt came out negative: either you subtracted it from the WACC, or you turned the gap around (borrowing rate minus WACC). Debt makes the shares riskier, so shareholders want MORE than the WACC: the gap is the WACC minus the borrowing rate, and it is added.',
        'Use WACC + (WACC − borrowing rate) × debt-to-equity.'),
      ...both('re-gap-plus', (de) => `=${wacc}+(${wacc}+${rd})*${de}`,
        'You added the borrowing rate inside the bracket. The premium uses the GAP between the WACC and the borrowing rate, so the borrowing rate is subtracted.',
        'Use WACC + (WACC − borrowing rate) × debt-to-equity.'),
      ...both('re-times-equity-share', (de, w) => `=(${wacc}+${sp}*${de})*(1-${w})`,
        'You multiplied the cost of equity by the equity share. That weighting belongs only in the WACC formula; the cost of equity itself is a full rate that shareholders require.',
        'Stop at WACC + (WACC − borrowing rate) × debt-to-equity.', true),
      { id: 're-de-twice', step: 'D4', wrong: `=${wacc}+${sp}*D2*D2`,
        why: 'You multiplied the gap by debt-to-equity two times. It is multiplied once.',
        fix: 'Use WACC + (WACC − borrowing rate) × the new debt-to-equity.' },
      ...both('re-plus-borrowing-rate', (de) => `=${wacc}+${sp}*${de}+${rd}`,
        'You added the borrowing rate on top. The borrowing rate is already inside the gap (WACC minus borrowing rate); the cost of equity is only the WACC plus that gap times debt-to-equity.',
        'Use WACC + (WACC − borrowing rate) × debt-to-equity.'),
      ...both('re-brackets-gap', (de) => `=${wacc}+${wacc}*${de}-${rd}`,
        'The bracket around the gap is missing: only the WACC was multiplied by debt-to-equity, and the borrowing rate was taken off just once. The whole gap (WACC minus borrowing rate) must be multiplied.',
        'Put a bracket around the gap: WACC + (WACC − borrowing rate) × debt-to-equity.'),
      ...both('re-brackets-base', (de) => `=(${wacc}+${wacc}-${rd})*${de}`,
        'The bracket is in the wrong place: the WACC at the front was multiplied by debt-to-equity too. Only the gap (WACC minus borrowing rate) is multiplied; the WACC in front is added as it is.',
        'Use WACC + (WACC − borrowing rate) × debt-to-equity.'),
      // D5: WACC with more debt
      { id: 'wacc-old-re', step: 'D5', wrong: `=(1-${wLater})*D3+${wLater}*${rd}`,
        why: 'You used today\'s cost of equity in the new WACC. With more debt the shareholders want more, so the new WACC must use the cost of equity with more debt.',
        fix: 'Use (1 − new debt share) × new cost of equity + new debt share × borrowing rate.' },
      { id: 'wacc-no-debt-part', step: 'D5', wrong: `=(1-${wLater})*D4`,
        why: 'You left out the debt part of the WACC. The WACC is the average cost of ALL financing, so the debt share times the borrowing rate must be added.',
        fix: 'Add the new debt share × borrowing rate.' },
      { id: 'wacc-weights-swapped', step: 'D5', wrong: `=${wLater}*D4+(1-${wLater})*${rd}`,
        why: 'You swapped the weights: the cost of equity got the debt share and the borrowing rate got the equity share. Each cost goes with its own share.',
        fix: 'Use (1 − new debt share) × new cost of equity + new debt share × borrowing rate.' },
      { id: 'wacc-old-weights', step: 'D5', wrong: `=(1-${wNow})*D4+${wNow}*${rd}`,
        why: 'You used today\'s debt share as the weight. The new WACC is for the firm with more debt, so it uses the new debt share and new equity share.',
        fix: 'Use (1 − new debt share) × new cost of equity + new debt share × borrowing rate.' },
      { id: 'wacc-debt-wacc-rate', step: 'D5', wrong: `=(1-${wLater})*D4+${wLater}*${wacc}`,
        why: 'You used the old WACC as the cost of debt. Debt costs the borrowing rate, so the debt share is multiplied by the borrowing rate.',
        fix: 'Use (1 − new debt share) × new cost of equity + new debt share × borrowing rate.' },
      { id: 'wacc-debt-share-as-rate', step: 'D5', wrong: `=(1-${wLater})*D4+${wLater}*${wNow}`,
        why: 'In the debt part you multiplied the new debt share by today\'s debt share. The debt share must be multiplied by the cost of debt, the borrowing rate.',
        fix: 'Use (1 − new debt share) × new cost of equity + new debt share × borrowing rate.' },
      // last: it gives the same number as the cost of equity with more debt, so other WACC slips are tried first
      { id: 'wacc-is-re', step: 'D5', wrong: '=D4',
        why: 'You gave the cost of equity as the WACC. The WACC mixes the cost of equity and the borrowing rate, each weighted by its share of the financing.',
        fix: 'Use (1 − new debt share) × new cost of equity + new debt share × borrowing rate.' },
    ].filter(Boolean);
  },
  // END mm2-no-tax
  // BEGIN break-even-ebit
  'break-even-ebit': function lib(ex, d, ref) {
    const N = d.at(/Shares outstanding/), P = d.at(/Share price/), Debt = d.at(/New debt/), rd = d.at(/Interest rate/), E = d.at(/Expected EBIT/);
    const FIX_EPS = 'EPS with the debt plan = (expected EBIT − yearly interest) / shares left after the buyback.';
    const FIX_BE = 'Break-even EBIT = yearly interest × shares outstanding / shares bought back.';
    return [
      // D1: EPS with no debt
      { id: 'eps0-minus-interest', step: 'D1', wrong: `=(${E}-${rd}*${Debt})/${N}`,
        why: 'You took the interest off in the plan WITHOUT debt. With no debt there is no interest to pay, so all of the EBIT belongs to the shareholders.',
        fix: 'EPS with no debt = expected EBIT / shares outstanding.' },
      { id: 'eps0-times-rate', step: 'D1', wrong: `=${E}/${N}*(1+${rd})`,
        why: 'You multiplied the EPS by (1 + interest rate). The interest rate has nothing to do with the plan without debt.',
        fix: 'EPS with no debt = expected EBIT / shares outstanding.' },
      { id: 'eps0-by-price', step: 'D1', wrong: `=${E}/${P}`,
        why: 'You divided the EBIT by the share price. Earnings PER SHARE means dividing by the NUMBER of shares.',
        fix: 'EPS with no debt = expected EBIT / shares outstanding.' },
      // D2: shares bought back
      { id: 'buyback-times-price', step: 'D2', wrong: `=${Debt}*${P}`,
        why: 'You multiplied the borrowed money by the share price. To find how many shares the money buys, divide the money by the price of one share.',
        fix: 'Shares bought back = new debt / share price.' },
      { id: 'buyback-by-price-twice', step: 'D2', wrong: `=${Debt}/${P}/${P}`,
        why: 'You divided by the share price twice. One division of the borrowed money by the share price already gives the number of shares bought back.',
        fix: 'Shares bought back = new debt / share price (divide once).' },
      { id: 'buyback-is-debt', step: 'D2', wrong: `=${Debt}`,
        why: 'You used the borrowed amount (money) as a number of shares. The money buys shares at the share price, so it must be divided by that price.',
        fix: 'Shares bought back = new debt / share price.' },
      // D3: shares left
      { id: 'shares-left-minus-debt', step: 'D3', wrong: `=${N}-${Debt}`,
        why: 'You subtracted the borrowed money from the number of shares. Money and shares are different units: first turn the money into shares (debt / share price), then subtract those shares.',
        fix: 'Shares left = shares outstanding − (new debt / share price).' },
      { id: 'shares-left-plus', step: 'D3', wrong: `=${N}+D2`,
        why: 'You added the bought-back shares. A buyback takes shares OFF the market, so there are fewer shares left, not more.',
        fix: 'Shares left = shares outstanding − shares bought back.' },
      // D4: interest (most students write it inside the EPS formula, so these are matched on the EPS with debt)
      { id: 'interest-percent-whole', step: 'D5', over: { D4: `=${rd}*100*${Debt}`, D5: `=(${E}-D4)/D3` }, wrong: `=(${E}-${rd}*100*${Debt})/D3`,
        why: 'You typed the interest rate as a whole number (for example 6 instead of 6%), so the interest is a hundred times too big and the EPS with debt is hugely negative.',
        fix: 'Use the interest-rate cell as it is (a percent): interest = interest rate × new debt.' },
      { id: 'interest-on-shares', step: 'D5', over: { D4: `=D2*${rd}`, D5: `=(${E}-D4)/D3` }, wrong: `=(${E}-D2*${rd})/D3`,
        why: 'You charged the interest on the number of shares bought back. Interest is paid on the borrowed MONEY: interest rate × new debt.',
        fix: 'Yearly interest = interest rate × new debt; then EPS = (expected EBIT − interest) / shares left.' },
      // D5: EPS with the debt plan
      { id: 'eps1-all-shares', step: 'D5', wrong: `=(${E}-D4)/${N}`,
        why: 'You divided by all the shares from before the buyback. The borrowed money is used to buy back shares, so fewer shares are left to share the profit.',
        fix: FIX_EPS },
      { id: 'eps1-no-interest', step: 'D5', wrong: '=' + E + '/D3',
        why: 'You forgot to take off the interest. With the debt plan the firm must pay interest before anything is left for the shareholders.',
        fix: FIX_EPS },
      // the same slip on a sheet whose shares bought back are also wrong (multiplied by the price)
      { id: 'eps1-no-interest-buyback-times', step: 'D5', over: { D2: `=${Debt}*${P}`, D5: '=' + E + '/D3' }, wrong: `=${E}/(${N}-${Debt}*${P})`,
        why: 'You forgot to take off the interest. With the debt plan the firm must pay interest before anything is left for the shareholders.',
        fix: FIX_EPS },
      { id: 'eps1-plus-interest', step: 'D5', wrong: `=(${E}+D4)/D3`,
        why: 'You added the interest to the EBIT. Interest is a cost the firm pays to the lenders, so it must be SUBTRACTED.',
        fix: FIX_EPS },
      { id: 'eps1-interest-twice', step: 'D5', wrong: `=(${E}-2*D4)/D3`,
        why: 'You took the interest off twice. The firm pays one year of interest on the debt each year.',
        fix: FIX_EPS },
      { id: 'eps1-minus-debt', step: 'D5', wrong: `=(${E}-${Debt})/D3`,
        why: 'You subtracted the whole borrowed amount from the EBIT. Each year the firm only pays the INTEREST on the debt (interest rate × debt), not the debt itself.',
        fix: FIX_EPS },
      { id: 'eps1-brackets', step: 'D5', wrong: `=(${E}-${Debt})*${rd}/D3`,
        why: 'The brackets are in the wrong place: you subtracted the debt from the EBIT and then took the interest rate of the result. The interest rate must multiply only the debt, and that interest is then taken off the EBIT.',
        fix: 'Write (expected EBIT − interest rate × new debt) / shares left.' },
      { id: 'eps1-order', step: 'D5', wrong: `=${E}/D3-D4`,
        why: 'You divided the EBIT by the shares first and then took off the WHOLE interest. The interest must come off the EBIT before dividing, so that it is also shared over the shares.',
        fix: 'Put brackets: (expected EBIT − yearly interest) / shares left.' },
      { id: 'eps1-from-eps0', step: 'D5', wrong: '=D1-D4/D3',
        why: 'You started from the EPS with no debt, but that EPS divides by ALL the old shares. With the debt plan the EBIT is shared by fewer shares, so start again from the EBIT.',
        fix: FIX_EPS },
      { id: 'eps1-minus-eps0', step: 'D5', wrong: '=(' + E + '-D4)/D3-D1',
        why: 'You took the EPS with no debt off at the end. The question asks for the EPS of the debt plan itself, not for the difference between the plans.',
        fix: FIX_EPS },
      { id: 'eps1-shares-plus', step: 'D5', wrong: `=(${E}-D4)/(${N}+D2)`,
        why: 'You added the bought-back shares in the bottom. A buyback takes shares OFF the market, so you must divide by fewer shares, not more.',
        fix: FIX_EPS },
      // D6: break-even EBIT
      { id: 'be-is-expected', step: 'D6', wrong: `=${E}`,
        why: 'You gave the expected EBIT. The break-even EBIT is a different number: the EBIT at which the two plans give the same EPS.',
        fix: FIX_BE + ' (It comes from setting EBIT / shares outstanding equal to (EBIT − interest) / shares left.)' },
      { id: 'be-is-interest', step: 'D6', wrong: '=D4',
        why: 'At an EBIT equal to the interest the debt plan earns nothing per share, but the plan without debt still does. The plans are equal at a higher EBIT, because the debt plan also has fewer shares.',
        fix: FIX_BE },
      { id: 'be-by-price', step: 'D6', wrong: `=D4*${N}/${P}`,
        why: 'You divided by the share price. The bottom of the break-even formula is the number of shares bought back (new debt / share price).',
        fix: FIX_BE },
      { id: 'be-shares-left-on-top', step: 'D6', wrong: '=D4*D3/D2',
        why: 'You used the shares left in the top of the formula. The top needs the shares outstanding in the plan without debt.',
        fix: FIX_BE },
      { id: 'be-by-eps', step: 'D6', wrong: `=D4*${N}/D1`,
        why: 'You divided by the EPS with no debt. The bottom of the break-even formula is a number of shares: the shares bought back.',
        fix: FIX_BE },
      { id: 'be-minus-debt', step: 'D6', wrong: `=D4*${N}/(${N}-${Debt})`,
        why: 'You subtracted the borrowed money from the shares. The bottom needs the shares bought back, which is the debt divided by the share price.',
        fix: FIX_BE },
      { id: 'be-ebit-after-interest', step: 'D6', wrong: `=(${E}-D4)*${N}/D2`,
        why: 'You used the expected EBIT minus interest in the top. The break-even EBIT does not depend on the expected EBIT at all: only the interest and the share counts set it.',
        fix: FIX_BE },
      { id: 'be-ebit-for-interest', step: 'D6', wrong: `=${E}*${N}/D2`,
        why: 'You put the expected EBIT where the yearly interest belongs. The break-even point comes from the interest the debt plan must pay, not from the expected EBIT.',
        fix: FIX_BE },
    ];
  },
  // END break-even-ebit
  // BEGIN mm2-tax
  'mm2-tax': function lib(ex, d, ref) {
    const de = d.at(/^Debt-equity ratio$/), W = d.at(/^WACC$/), rd = d.at(/^Pre-tax cost of debt$/), t = d.at(/^Tax rate$/), de2 = d.at(/^New debt-equity ratio$/);
    const deIs1 = Math.abs(parseFloat(d.raw[de]) - 1) < 1e-12; // then E/D = D/E and E/V = D/V: those slips change nothing
    const FIX_RE = 'Cost of equity = (WACC − D/V × cost of debt × (1 − tax)) / (E/V).';
    const FIX_RU = 'Ru = (cost of equity + cost of debt × D/E × (1 − tax)) / (1 + D/E × (1 − tax)).';
    const FIX_RL = 'New cost of equity = Ru + (Ru − cost of debt) × new D/E × (1 − tax).';
    return [
      // D1 / D2: weights
      !deIs1 && { id: 'weights-swapped', step: 'D4', over: { D1: `=${de}/(1+${de})`, D2: `=1/(1+${de})`, D4: `=(${W}-D2*D3)/D1` }, wrong: `=(${W}-D1*D3)/D2`,
        why: 'You swapped the two weights: the equity share and the debt share. The debt share D/V is (D/E) / (1 + D/E), and the equity share E/V is 1 / (1 + D/E); the debt part of the WACC uses D/V and you divide by E/V.',
        fix: 'Use D/V = D/E / (1 + D/E) for the debt and E/V = 1 / (1 + D/E) for the equity: ' + FIX_RE },
      { id: 'dv-is-de', step: 'D2', wrong: `=${de}`,
        why: 'You used the debt-equity ratio as the debt share. D/E compares debt with EQUITY; the WACC needs debt as a share of the WHOLE firm (debt + equity).',
        fix: 'Debt share D/V = D/E / (1 + D/E).' },
      { id: 'weights-new-ratio', step: 'D4', over: { D1: `=1/(1+${de2})`, D2: `=${de2}/(1+${de2})`, D4: `=(${W}-D2*D3)/D1` }, wrong: `=(${W}-${de2}/(1+${de2})*D3)*(1+${de2})`,
        why: 'You built the weights from the NEW debt-equity ratio. The WACC you are given belongs to the firm as it is today, so the weights must come from today\'s ratio.',
        fix: 'Use today\'s debt-equity ratio for the weights, and the new ratio only in the last step.' },
      // D3: after-tax cost of debt
      { id: 'kd-no-tax', step: 'D4', over: { D3: `=${rd}`, D4: `=(${W}-D2*D3)/D1` }, wrong: `=(${W}-D2*${rd})/D1`,
        why: 'In the WACC the cost of debt must be AFTER tax, because interest lowers the tax bill. You used the pre-tax cost of debt.',
        fix: 'Use cost of debt × (1 − tax) in the WACC: ' + FIX_RE },
      { id: 'kd-percent-whole', step: 'D4', over: { D3: `=${rd}*100*(1-${t})`, D4: `=(${W}-D2*D3)/D1` }, wrong: `=(${W}-D2*${rd}*100*(1-${t}))/D1`,
        why: 'You typed the cost of debt as a whole number (for example 5 instead of 5%), so the debt part is a hundred times too big.',
        fix: 'Use the cost-of-debt cell as it is (a percent).' },
      // D4: cost of equity now
      // (a no-debt cost Ru worked out with (1 − tax) only in the top of the formula is ALWAYS exactly the WACC, and the
      // matcher tries this step first, so the text covers that case too)
      { id: 're-is-wacc', step: 'D4', wrong: `=${W}`,
        why: 'Your cost of equity is just the WACC. The WACC is the AVERAGE of the cost of equity and the cheaper after-tax cost of debt, so the cost of equity is higher (and with tax, the no-debt cost Ru is higher than the WACC too). If you got this number for Ru from a formula: you put the (1 − tax) only in the top; it belongs in the bottom too, 1 + D/E × (1 − tax).',
        fix: 'Today\'s cost of equity = (WACC − D/V × after-tax cost of debt) / (E/V); then ' + FIX_RU },
      { id: 're-wacc-minus-kd', step: 'D4', wrong: `=${W}-D3`,
        why: 'You simply subtracted the after-tax cost of debt from the WACC. The WACC is a weighted average, so each cost must be multiplied by its weight first and the rest divided by the equity share.',
        fix: FIX_RE },
      { id: 're-no-brackets', step: 'D4', wrong: `=${W}-D2*D3/D1`,
        why: 'Your number is the whole WACC minus the debt-equity ratio times the after-tax cost of debt. The WACC is an average over ALL the money in the firm, so the WACC itself must also be divided by the equity share. That needs brackets: first take the debt part off the WACC, then divide everything that is left by the equity share.',
        fix: 'Put brackets: (WACC − D/V × after-tax cost of debt) / (E/V).' },
      { id: 're-kd-for-wacc', step: 'D4', wrong: `=(${rd}-D2*D3)/D1`,
        why: 'You started from the cost of debt instead of the WACC. The formula starts from the WACC and takes the debt part out of it.',
        fix: FIX_RE },
      // D6: cost of equity with no debt (Ru)
      { id: 'ru-no-tax', step: 'D6', wrong: `=(D4+${rd}*${de})/(1+${de})`,
        why: 'You took the debt out with the M&M formula WITHOUT tax. With corporate tax the debt part is multiplied by (1 − tax), both in the top and in the bottom.',
        fix: FIX_RU },
      { id: 'ru-dv-for-de', step: 'D6', wrong: `=(D4+${rd}*D2*(1-${t}))/(1+D2*(1-${t}))`,
        why: 'You used the debt share D/V where M&M II needs the debt-equity ratio D/E. D/V is debt over the whole firm, D/E is debt over equity only.',
        fix: 'Use D/E (the ratio given in the question): ' + FIX_RU },
      !deIs1 && { id: 'ru-ed-for-de', step: 'D6', wrong: `=(D4+${rd}*(1-${t})/${de})/(1+(1-${t})/${de})`,
        why: 'You turned the ratio upside down: you used equity over debt (E/D). M&M II needs debt over equity (D/E), the ratio given in the question.',
        fix: FIX_RU },
      !deIs1 && { id: 'ru-ed-no-tax', step: 'D6', wrong: `=(D4+${rd}/${de})/(1+1/${de})`,
        why: 'Two slips: you used equity over debt (E/D) instead of debt over equity (D/E), and you left out the (1 − tax).',
        fix: FIX_RU },
      { id: 'ru-new-ratio', step: 'D6', wrong: `=(D4+${rd}*${de2}*(1-${t}))/(1+${de2}*(1-${t}))`,
        why: 'You took the debt out with the NEW debt-equity ratio. Today\'s cost of equity belongs to today\'s ratio, so that is the one you must take out.',
        fix: 'Use today\'s D/E here and the new D/E only in the last step: ' + FIX_RU },
      // (relevering Ru with TODAY's ratio gives exactly today's cost of equity again, so the text covers that case too)
      { id: 'ru-is-re', step: 'D6', wrong: '=D4',
        why: 'This number is today\'s cost of equity again. For the cost with no debt (Ru) you must take the debt out, which makes it lower. For the cost at the new ratio: you added the premium with TODAY\'s debt-equity ratio, which just brings you back to today\'s cost; use the NEW ratio there.',
        fix: FIX_RU + ' Then ' + FIX_RL },
      { id: 'ru-wacc-in-top', step: 'D6', wrong: `=(${W}+${rd}*D5)/(1+D5)`,
        why: 'You put the WACC in the top of the formula. Taking the debt out starts from today\'s COST OF EQUITY (your first answer).',
        fix: FIX_RU },
      { id: 'ru-times-1-t', step: 'D6', wrong: `=(D4+${rd}*D5)/(1+D5)*(1-${t})`,
        why: 'You multiplied the result by (1 − tax) once more. The tax is already inside the formula; Ru itself is not an after-tax number.',
        fix: FIX_RU },
      { id: 'ru-minus-kd', step: 'D6', wrong: `=(D4+${rd}*D5-${rd})/(1+D5)`,
        why: 'You subtracted the cost of debt once more in the top. The top is just cost of equity + cost of debt × D/E × (1 − tax).',
        fix: FIX_RU },
      { id: 'ru-no-brackets', step: 'D6', wrong: `=(D4+${rd}*D5)/1+D5`,
        why: 'The brackets around the bottom are missing, so the spreadsheet divides by 1 and then adds D/E × (1 − tax). The whole 1 + D/E × (1 − tax) must be the bottom.',
        fix: 'Put brackets around the bottom: (… ) / (1 + D/E × (1 − tax)).' },
      // D7: cost of equity at the new ratio
      { id: 'rl-sign', step: 'D7', wrong: `=D6+(${rd}-D6)*${de2}*(1-${t})`,
        why: 'You turned the gap around: (cost of debt − Ru). Shareholders take MORE risk with debt, so the premium is (Ru − cost of debt) and it is added.',
        fix: FIX_RL },
      { id: 'rl-no-tax', step: 'D7', wrong: `=D6+(D6-${rd})*${de2}`,
        why: 'You left out the (1 − tax). With corporate tax the premium for debt is smaller, because part of the interest is paid back through lower taxes.',
        fix: FIX_RL },
      { id: 'rl-tax-twice', step: 'D7', wrong: `=D6+(D6-${rd})*${de2}*(1-${t})^2`,
        why: 'You multiplied by (1 − tax) twice. The formula has it only once.',
        fix: FIX_RL },
      { id: 'rl-kd-after-tax', step: 'D7', wrong: `=D6+(D6-D3)*${de2}*(1-${t})`,
        why: 'Inside the gap you used the after-tax cost of debt. The gap is Ru minus the PRE-tax cost of debt; the tax comes in only once, through the (1 − tax) at the end.',
        fix: FIX_RL },
      { id: 'rl-not-relevered', step: 'D7', wrong: '=D6',
        why: 'You kept Ru, the cost of equity with no debt. At the new ratio there is still some debt, so a premium must be added.',
        fix: FIX_RL },
      { id: 'rl-from-re', step: 'D7', wrong: `=D4+(D4-${rd})*${de2}*(1-${t})`,
        why: 'You started from today\'s cost of equity, which already contains a premium for today\'s debt. Start from Ru (no debt) and add only the premium for the new ratio.',
        fix: FIX_RL },
      { id: 'rl-dv', step: 'D7', wrong: `=D6+(D6-${rd})*D2*(1-${t})`,
        why: 'You used today\'s debt share D/V. The formula needs the NEW debt-equity ratio (debt over equity).',
        fix: FIX_RL },
      { id: 'rl-wacc-gap', step: 'D7', wrong: `=D6+(D6-${W})*${de2}*(1-${t})`,
        why: 'Inside the gap you used the WACC. The gap is Ru minus the cost of DEBT.',
        fix: FIX_RL },
      { id: 'rl-multiplied', step: 'D7', wrong: `=D6*(1+${de2}*(1-${t}))`,
        why: 'You multiplied Ru by (1 + D/E × (1 − tax)). That scales up the whole Ru; only the GAP between Ru and the cost of debt is multiplied by D/E × (1 − tax) and then added.',
        fix: FIX_RL },
    ].filter(Boolean);
  },
  // END mm2-tax
  // BEGIN beta
  'beta': function lib(ex, d, ref) {
    const be = d.at(/Equity beta/), deOld = d.at(/Old debt/), deNew = d.at(/New debt/), t = d.at(/Tax rate/),
      rf = d.at(/Risk-free/), mrp = d.at(/Market risk premium/), rd = d.at(/Borrowing rate/);
    return [
      // D1: asset beta
      { id: 'no-unlever', step: 'D1', wrong: `=${be}`,
        why: 'You used the measured equity beta as the asset beta. That beta was measured with the old debt in the firm, so it includes the extra risk of that debt.',
        fix: 'Take the old debt out: divide the equity beta by (1 + (1 − tax rate) × old debt-equity ratio).' },
      { id: 'unlever-new-de', step: 'D1', wrong: `=${be}/(1+(1-${t})*${deNew})`,
        why: 'You took the debt out with the new debt-equity ratio. The measured beta belongs to the old debt level, so the old ratio must be removed.',
        fix: 'Use the old debt-equity ratio when you unlever; use the new one only when you relever.' },
      { id: 'unlever-no-tax', step: 'D1', wrong: `=${be}/(1+${deOld})`,
        why: 'You left out the tax part when you unlevered. With corporate tax the debt adds less risk, so the debt-equity ratio is multiplied by (1 − tax rate).',
        fix: 'Divide by (1 + (1 − tax rate) × old debt-equity ratio).' },
      { id: 'unlever-dv', step: 'D1', wrong: `=${be}/(1+(1-${t})*${deOld}/(1+${deOld}))`,
        why: 'You used debt over firm value (D/V) in the unlevering formula. The formula needs debt over equity (D/E), which is the ratio the question already gives.',
        fix: 'Put the old debt-equity ratio itself into the formula, without dividing it by (1 + ratio).' },
      { id: 'unlever-brackets', step: 'D1', wrong: `=${be}/1+(1-${t})*${deOld}`,
        why: 'Without brackets around the bottom, the beta is only divided by 1 and the tax term is then added on top.',
        fix: 'Put the whole bottom in brackets: beta / (1 + (1 − tax rate) × old debt-equity ratio).' },
      { id: 'unlever-multiply', step: 'D1', wrong: `=${be}*(1+(1-${t})*${deOld})`,
        why: 'You multiplied by the debt factor, which adds even more debt risk. To take the debt out, you must divide by it.',
        fix: 'Divide the equity beta by (1 + (1 − tax rate) × old debt-equity ratio).' },
      { id: 'rounded-asset-beta', step: 'D1', wrong: `=ROUND(${be}/(1+(1-${t})*${deOld}),2)`,
        why: 'You rounded the asset beta to two decimals and used the rounded number further on, so every later answer is a little off.',
        fix: 'Keep the full asset beta: point to the cell instead of rounding or typing it.' },
      // D2: new equity beta
      { id: 'relever-no-tax', step: 'D2', wrong: '=D1*(1+' + deNew + ')',
        why: 'You left out the tax part when you put the new debt in. With corporate tax the debt-equity ratio is multiplied by (1 − tax rate).',
        fix: 'Multiply the asset beta by (1 + (1 − tax rate) × new debt-equity ratio).' },
      { id: 'relever-dv', step: 'D2', wrong: `=D1*(1+(1-${t})*${deNew}/(1+${deNew}))`,
        why: 'You used debt over firm value (D/V) when relevering. The formula needs debt over equity (D/E), so your new beta is too low.',
        fix: 'Use the new debt-equity ratio itself in the formula.' },
      { id: 'relever-old-beta', step: 'D2', wrong: `=${be}*(1+(1-${t})*${deNew})`,
        why: 'You put the new debt on top of the measured equity beta, which still holds the old debt. Only the asset beta (no debt) should be relevered.',
        fix: 'Start from the asset beta you worked out in the first step.' },
      { id: 'relever-old-de', step: 'D2', wrong: `=D1*(1+(1-${t})*${deOld})`,
        why: 'You relevered with the old debt-equity ratio, which just gives back the old beta. The question asks for the beta at the new debt level.',
        fix: 'Use the new debt-equity ratio when you relever.' },
      { id: 'relever-divide', step: 'D2', wrong: `=D1/(1+(1-${t})*${deNew})`,
        why: 'You divided by the debt factor. Adding debt makes the shares riskier, so relevering multiplies the asset beta by the factor.',
        fix: 'Multiply the asset beta by (1 + (1 − tax rate) × new debt-equity ratio).' },
      // D3: cost of equity (CAPM)
      { id: 'capm-no-rf', step: 'D3', wrong: '=D2*' + mrp,
        why: 'You left out the risk-free rate. CAPM says the cost of equity is the risk-free rate plus beta times the market risk premium.',
        fix: 'Add the risk-free rate in front: risk-free rate + new beta × market risk premium.' },
      { id: 'capm-rf-twice', step: 'D3', wrong: `=${rf}+D2*${mrp}+${rf}`,
        why: 'You added the risk-free rate twice. It belongs in the CAPM only once.',
        fix: 'Use risk-free rate + new beta × market risk premium.' },
      { id: 'capm-market-return', step: 'D3', wrong: `=${rf}+D2*(${rf}+${mrp})`,
        why: 'You multiplied beta by the market return (risk-free rate plus premium). The market risk premium is already the extra return over the risk-free rate, so beta multiplies only the premium.',
        fix: 'Multiply the new beta by the market risk premium alone.' },
      { id: 'capm-mrp-only', step: 'D3', wrong: '=' + mrp,
        why: 'You used the market risk premium as the cost of equity. The premium is only one input of the CAPM.',
        fix: 'Use risk-free rate + new beta × market risk premium.' },
      { id: 'capm-old-beta', step: 'D3', wrong: `=${rf}+${be}*${mrp}`,
        why: 'You used the old measured beta in the CAPM. The cost of equity at the new debt level needs the new equity beta.',
        fix: 'Use the new equity beta from the relevering step.' },
      { id: 'capm-asset-beta', step: 'D3', wrong: `=${rf}+D1*${mrp}`,
        why: 'You used the asset beta (no debt) in the CAPM. The shareholders carry the debt risk too, so the new equity beta is needed.',
        fix: 'Use the new equity beta, not the asset beta.' },
      { id: 'capm-cost-of-debt', step: 'D3', wrong: '=' + rd,
        why: 'You used the borrowing rate as the cost of equity. That is what lenders get; shareholders take more risk and need the CAPM return.',
        fix: 'Use risk-free rate + new beta × market risk premium.' },
      { id: 'capm-minus', step: 'D3', wrong: `=${rf}-D2*${mrp}`,
        why: 'You subtracted the risk part. More risk means a higher required return, so beta times the premium is added.',
        fix: 'Use risk-free rate PLUS new beta × market risk premium.' },
      { id: 'capm-taxed', step: 'D3', wrong: `=${rf}+D2*${mrp}*(1-${t})`,
        why: 'You took tax off the risk premium. The tax saving only applies to interest on debt, not to the return of shareholders.',
        fix: 'Leave out the (1 − tax rate) in the cost of equity.' },
      // D4-D6: weights and WACC
      { id: 'weights-old-de', step: 'D6', wrong: `=D3/(1+${deOld})+${deOld}/(1+${deOld})*${rd}*(1-${t})`,
        why: 'You built the WACC weights from the old debt-equity ratio. The new WACC belongs to the new debt level.',
        fix: 'Use the new debt-equity ratio in both weights.' },
      { id: 'debt-weight-is-de', step: 'D5', wrong: '=' + deNew,
        why: 'You used the debt-equity ratio as the debt weight. The weight is debt over the whole firm (D/V), which is D/E divided by (1 + D/E).',
        fix: 'Debt weight = new debt-equity ratio / (1 + new debt-equity ratio).' },
      { id: 'wacc-rf-debt', step: 'D6', wrong: `=D4*D3+D5*${rf}*(1-${t})`,
        why: 'You used the risk-free rate as the cost of debt. The firm borrows at its own borrowing rate, which is what its debt costs.',
        fix: 'Use the borrowing rate in the debt part of the WACC.' },
      { id: 'wacc-no-tax', step: 'D6', wrong: `=D4*D3+D5*${rd}`,
        why: 'You left out the tax saving on debt. Interest is paid before tax, so the debt really costs the borrowing rate times (1 − tax rate).',
        fix: 'Multiply the borrowing rate by (1 − tax rate) in the debt part.' },
      { id: 'wacc-swapped', step: 'D6', wrong: `=D5*D3+D4*${rd}*(1-${t})`,
        why: 'You swapped the weights: the cost of equity got the debt weight and the debt cost got the equity weight.',
        fix: 'Cost of equity × equity weight (1/(1+D/E)), plus after-tax debt cost × debt weight (D/E/(1+D/E)).' },
      { id: 'wacc-equity-weight-twice', step: 'D6', wrong: `=D4*D3+D4*${rd}*(1-${t})`,
        why: 'You gave the debt the equity weight (divided by 1 + D/E). The debt weight is the debt-equity ratio divided by (1 + D/E), so the two weights add up to one.',
        fix: 'Multiply the after-tax debt cost by new D/E / (1 + new D/E).' },
      { id: 'wacc-no-weights', step: 'D6', wrong: `=D3+${rd}*(1-${t})`,
        why: 'You added the two costs without weighting them. WACC is an average, so each cost is multiplied by its share of the firm.',
        fix: 'Multiply the cost of equity by the equity weight and the debt cost by the debt weight, then add.' },
      { id: 'wacc-tax-equity', step: 'D6', wrong: `=D4*D3*(1-${t})+D5*${rd}*(1-${t})`,
        why: 'You took tax off the cost of equity too. Only interest on debt saves tax; dividends to shareholders do not.',
        fix: 'Use (1 − tax rate) only in the debt part.' },
      { id: 'wacc-tax-twice', step: 'D6', wrong: `=D4*D3+D5*${rd}*(1-${t})^2`,
        why: 'You took the tax off the borrowing rate twice. The tax saving is counted once: borrowing rate × (1 − tax rate).',
        fix: 'Use (1 − tax rate) only once in the debt part.' },
      { id: 'wacc-is-ke', step: 'D6', wrong: '=D3',
        why: 'You gave the cost of equity as the WACC and left out the debt. After the change the firm is financed partly by debt.',
        fix: 'Add the debt part: equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).' },
      { id: 'wacc-debt-only', step: 'D6', wrong: `=${rd}*(1-${t})`,
        why: 'You used only the after-tax cost of debt as the WACC and left out the equity part.',
        fix: 'Add the equity part: equity weight × cost of equity.' },
      { id: 'wacc-beta-not-ke', step: 'D6', wrong: `=D4*D2+D5*${rd}*(1-${t})`,
        why: 'You put the new beta into the WACC instead of the cost of equity. Beta is a risk measure, not a return; the WACC needs the cost of equity from the CAPM.',
        fix: 'Use the cost of equity in the equity part of the WACC.' },
    ];
  },
  // END beta
  // BEGIN unlevered-value
  'unlevered-value': function lib(ex, d, ref) {
    if (d.has(/^EBIT/)) {
      const ebit = d.at(/^EBIT/), t = d.at(/Tax rate/), ru = d.at(/Required return/);
      return [
        // D1: net income
        { id: 'no-tax', step: 'D1', wrong: '=' + ebit,
          why: 'You used EBIT as the net income. EBIT is the profit before tax; the firm must still pay corporate tax.',
          fix: 'Multiply EBIT by (1 − tax rate).' },
        { id: 'tax-paid', step: 'D1', wrong: `=${ebit}*${t}`,
          why: 'You worked out the tax the firm pays, not what is left after tax. Net income is EBIT minus the tax.',
          fix: 'Use EBIT × (1 − tax rate).' },
        { id: 'tax-with-return', step: 'D1', wrong: `=${ebit}*(1-${ru})`,
          why: 'You took the required return off EBIT instead of the tax rate. Net income only has the tax taken off.',
          fix: 'Use EBIT × (1 − tax rate).' },
        { id: 'tax-twice', step: 'D1', wrong: `=${ebit}*(1-${t})*(1-${t})`,
          why: 'You took the tax off twice. The firm pays corporate tax once on its EBIT.',
          fix: 'Use (1 − tax rate) only once.' },
        { id: 'tax-whole-number', step: 'D1', wrong: `=${ebit}*(1-${t}*100)`,
          why: 'You typed the tax rate as a whole number instead of a percentage, so the profit became negative.',
          fix: 'Point to the tax rate cell (or type it with a % sign).' },
        { id: 'no-brackets', step: 'D1', wrong: `=${ebit}*1-${t}`,
          why: 'You took the tax RATE off the EBIT, as if it were an amount of money. The rate only says how big the share of the tax is. The tax in money is that share of the whole EBIT.',
          fix: 'Put the bracket in: EBIT × (1 − tax rate).' },
        // D2: firm value
        { id: 'annuity-30', step: 'D2', wrong: `=PV(${ru},30,-D1)`,
          why: 'You valued the profit as a 30-year annuity. The profit comes every year for ever, so it is a perpetuity, and its value is the yearly amount divided by the return.',
          fix: 'Use net income / required return.' },
        { id: 'annuity-10', step: 'D2', wrong: `=PV(${ru},10,-D1)`,
          why: 'You valued the profit as a 10-year annuity. The question says the profit comes for ever, so it is a perpetuity.',
          fix: 'Use net income / required return.' },
        { id: 'npv-5', step: 'D2', wrong: `=NPV(${ru},D1,D1,D1,D1,D1)`,
          why: 'You added up only five years of profit. The profit comes for ever, so the value is a perpetuity: the yearly profit divided by the return.',
          fix: 'Use net income / required return.' },
        { id: 'one-year-discount', step: 'D2', wrong: `=D1/(1+${ru})`,
          why: 'You discounted only one year of profit. The firm earns this profit every year for ever, so you divide by the return itself, not by (1 + return).',
          fix: 'Use net income / required return.' },
        { id: 'gross-up-tax', step: 'D2', wrong: `=${ebit}/(${ru}*(1-${t}))`,
          why: 'You divided EBIT by (return × (1 − tax rate)), which makes the value bigger instead of taking the tax off. The tax must reduce the profit.',
          fix: 'Use net income (EBIT × (1 − tax rate)) divided by the required return.' },
        { id: 'ebit-multiple', step: 'D2', wrong: `=${ebit}*6`,
          why: 'You used a rule of thumb (a multiple of EBIT) instead of working out the value. A profit that comes every year for ever is worth the after-tax profit divided by the required return.',
          fix: 'Use net income / required return.' },
        { id: 'times-one-plus', step: 'D2', wrong: `=D1*(1+${ru})`,
          why: 'You multiplied the net income by (1 + return). The value of a profit that comes for ever is the profit divided by the return.',
          fix: 'Use net income / required return.' },
        { id: 'value-is-ni', step: 'D2', wrong: '=D1',
          why: 'You gave one year\'s net income as the firm value. The firm earns it every year for ever, so the value is the net income divided by the return.',
          fix: 'Divide the net income by the required return.' },
        { id: 'ebit-over-r~', step: 'D2', wrong: `=${ebit}/${ru}`,
          why: 'You divided the EBIT by the return. The shareholders only get the profit after tax, so the value uses the net income.',
          fix: 'Divide the net income, not EBIT, by the required return.' },
        { id: 'divide-by-tax', step: 'D2', wrong: '=D1/' + t,
          why: 'You divided by the tax rate instead of the required return. The value is the yearly profit divided by the return the shareholders want.',
          fix: 'Divide the net income by the required return.' },
        { id: 'taxed-again', step: 'D2', wrong: `=D1*(1-${t})/${ru}`,
          why: 'You took the tax off again. The net income already has the tax taken off.',
          fix: 'Divide the net income directly by the required return.' },
        { id: 'grown-year', step: 'D2', wrong: `=D1*(1+${ru})/${ru}`,
          why: 'You grew the profit by one year before dividing. The profit stays the same every year, and the first one comes in a year, so the value is just profit / return.',
          fix: 'Use net income / required return without the (1 + return).' },
        { id: 'discount-again', step: 'D2', wrong: `=D1/${ru}/(1+${ru})`,
          why: 'You discounted the perpetuity value one more year. Profit / return already gives today\'s value when the first profit comes in a year.',
          fix: 'Leave out the extra division by (1 + return).' },
        { id: 'divide-twice', step: 'D2', wrong: `=D1/${ru}/${ru}`,
          why: 'You divided by the return twice. The perpetuity formula divides once.',
          fix: 'Use net income / required return.' },
        { id: 'plus-ebit', step: 'D2', wrong: `=D1/${ru}+${ebit}`,
          why: 'You added this year\'s EBIT on top of the value. The perpetuity value already counts all future profits.',
          fix: 'Use net income / required return only.' },
        { id: 'r-plus-t', step: 'D2', wrong: `=D1/(${ru}+${t})`,
          why: 'You added the tax rate to the return in the bottom. The tax is already taken off in the net income; the bottom is only the required return.',
          fix: 'Divide the net income by the required return alone.' },
        { id: 'times-r', step: 'D2', wrong: `=D1*${ru}`,
          why: 'You multiplied by the return. The value of a profit for ever is the profit divided by the return.',
          fix: 'Divide the net income by the required return.' },
        { id: 'rounded-ni', step: 'D2', wrong: `=ROUND(D1,0)/${ru}`,
          why: 'You rounded the net income before dividing, so the value is off. Use the exact net income.',
          fix: 'Point to the net income cell without rounding it.' },
        { id: 'negative-value', step: 'D2', wrong: `=-D1/${ru}`,
          why: 'You put a minus sign in front, so the value is negative. The firm is worth a positive amount.',
          fix: 'Take out the minus sign.' },
        { id: 'return-whole-number', step: 'D2', wrong: `=D1/(${ru}*100)`,
          why: 'You typed the required return as a whole number instead of a percentage, so the value is a hundred times too small.',
          fix: 'Point to the required return cell (or type it with a % sign).' },
      ];
    }
    const E = d.at(/Equity value/), ru = d.at(/^WACC/), t = d.at(/Tax rate/);
    return [
      { id: 'value-over-wacc', step: 'D1', wrong: `=${E}/${ru}`,
        why: 'You divided the value by the WACC. Value = EBIT / WACC for a profit for ever, so to get EBIT back you multiply the value by the WACC.',
        fix: 'Use value × WACC.' },
      { id: 'value-grown', step: 'D1', wrong: `=${E}*(1+${ru})`,
        why: 'You grew the value by one year. The yearly profit of a perpetuity is just the value times the WACC.',
        fix: 'Use value × WACC.' },
      { id: 'times-one-minus-t', step: 'D2', wrong: `=D1*(1-${t})`,
        why: 'You took the tax off the EBIT. Here the after-tax profit must stay the same, so the EBIT before tax has to be bigger: divide by (1 − tax rate).',
        fix: 'Use EBIT without tax / (1 − tax rate).' },
      { id: 'times-one-plus-t', step: 'D2', wrong: `=D1*(1+${t})`,
        why: 'You added the tax rate on top. To keep the after-tax profit, EBIT × (1 − tax) must equal the no-tax EBIT, so you divide by (1 − tax rate).',
        fix: 'Use EBIT without tax / (1 − tax rate).' },
      { id: 'divide-by-t', step: 'D2', wrong: '=D1/' + t,
        why: 'You divided by the tax rate. The share kept after tax is (1 − tax rate), so that is what you divide by.',
        fix: 'Use EBIT without tax / (1 − tax rate).' },
      { id: 'same-ebit', step: 'D2', wrong: '=D1',
        why: 'You gave the same EBIT with tax. Tax takes part of EBIT, so a bigger EBIT is needed for the same after-tax profit.',
        fix: 'Divide the no-tax EBIT by (1 − tax rate).' },
    ];
  },
  // END unlevered-value
  // BEGIN recapitalisation
  'recapitalisation': function lib(ex, d, ref) {
    const ebit = d.at(/EBIT/), t = d.at(/Tax rate/), ru = d.at(/Required return/), debt = d.at(/New debt/), rd = d.at(/Interest rate on debt/);
    return [
      // D1-D2: value with no debt
      { id: 'no-tax-value', step: 'D2', wrong: `=${ebit}/${ru}`,
        why: 'You divided EBIT by the required return, so the tax was never taken off. The owners only get the profit after corporate tax: EBIT × (1 − tax rate).',
        fix: 'Value with no debt = EBIT × (1 − tax rate) / required return.' },
      { id: 'tax-twice-value', step: 'D2', wrong: `=${ebit}*(1-${t})*(1-${t})/${ru}`,
        why: 'You took the tax off twice. Corporate tax is paid once on EBIT.',
        fix: 'Use (1 − tax rate) only once: EBIT × (1 − tax rate) / required return.' },
      { id: 'vu-not-divided', step: 'D2', wrong: '=D1',
        why: 'You used one year\'s profit as the firm value. The profit comes every year for ever, so the value is the profit divided by the required return.',
        fix: 'Divide the after-tax profit by the required return with no debt.' },
      { id: 'vu-debt-rate', step: 'D2', wrong: '=D1/' + rd,
        why: 'You divided by the interest rate on debt. A firm with no debt is valued with the return its shareholders require.',
        fix: 'Divide by the required return with no debt.' },
      { id: 'vu-brackets', step: 'D2', wrong: `=${ebit}*1-${t}/${ru}`,
        why: 'Without brackets only the tax rate is divided by the return and EBIT is barely reduced.',
        fix: 'Write EBIT × (1 − tax rate) / required return, with the bracket around 1 − tax rate.' },
      // D3: value with debt
      { id: 'no-tax-shield', step: 'D3', wrong: '=D2',
        why: 'You used the no-tax Modigliani–Miller result. With corporate tax, interest saves tax every year, and that saving adds tax rate × debt to the value.',
        fix: 'Value with debt = value with no debt + tax rate × debt.' },
      { id: 'shield-one-year', step: 'D3', wrong: `=D2+${t}*${debt}*${rd}`,
        why: 'You added only one year of tax saving (tax × interest). The debt is kept for ever, so the saving comes every year; its value is tax rate × debt.',
        fix: 'Add tax rate × debt.' },
      { id: 'shield-over-rd', step: 'D3', wrong: `=D2+${t}*${debt}/${rd}`,
        why: 'You divided tax × debt by the interest rate. The yearly saving is tax × rate × debt; dividing that by the rate gives just tax × debt.',
        fix: 'Add tax rate × debt.' },
      { id: 'shield-twice', step: 'D3', wrong: `=D2+2*${t}*${debt}`,
        why: 'You added the tax saving twice. It is counted once: tax rate × debt.',
        fix: 'Add tax rate × debt only once.' },
      // D4: equity
      { id: 'equity-no-debt-off', step: 'D4', wrong: '=D3',
        why: 'You gave the whole firm value to the shareholders. Part of the firm now belongs to the lenders, so equity is firm value minus debt.',
        fix: 'Take the debt off the value with debt.' },
      { id: 'equity-plus-debt', step: 'D4', wrong: `=D3+${debt}`,
        why: 'You added the debt to the firm value. The debt belongs to lenders, so it is taken away to find the equity.',
        fix: 'Use value with debt − debt.' },
      { id: 'equity-from-vu', step: 'D4', wrong: `=D2-${debt}`,
        why: 'You took the debt off the value with no debt. After the borrowing the firm is worth the value with debt (it includes the tax saving).',
        fix: 'Use value with debt − debt.' },
      { id: 'equity-taxed', step: 'D4', wrong: `=(D3-${debt})*(1-${t})`,
        why: 'You took tax off the equity value. Tax is already in the values; equity is just firm value minus debt.',
        fix: 'Use value with debt − debt, with no tax term.' },
      // D5: cost of equity (M&M II)
      { id: 'ke-not-adjusted', step: 'D5', wrong: '=' + ru,
        why: 'You kept the old required return. With debt the shares are riskier, so shareholders want more: add (return − interest rate) × debt/equity × (1 − tax).',
        fix: 'Use required return + (required return − interest rate) × (debt / equity) × (1 − tax rate).' },
      { id: 'ke-minus-rd', step: 'D5', wrong: `=${ru}-${rd}*(1-${t})`,
        why: 'You took the after-tax interest off the required return. That is not the M&M rule; the cost of equity goes up with debt.',
        fix: 'Use required return + (required return − interest rate) × (debt / equity) × (1 − tax rate).' },
      { id: 'ke-start-rd', step: 'D5', wrong: `=${rd}+(${ru}-${rd})*(${debt}/D4)*(1-${t})`,
        why: 'You started from the interest rate. The cost of equity starts from the required return with no debt and adds a premium for the debt risk.',
        fix: 'Start from the required return with no debt.' },
      { id: 'ke-sign', step: 'D5', wrong: `=${ru}+(${rd}-${ru})*(${debt}/D4)*(1-${t})`,
        why: 'You took the gap the wrong way round (interest rate minus return), so the cost of equity falls. Debt makes shares riskier, so it must rise.',
        fix: 'Use (required return − interest rate) in the premium.' },
      { id: 'ke-no-tax', step: 'D5', wrong: `=${ru}+(${ru}-${rd})*(${debt}/D4)`,
        why: 'You left out (1 − tax rate). With corporate tax the premium for debt is smaller because interest saves tax.',
        fix: 'Multiply the premium by (1 − tax rate).' },
      { id: 'ke-tax-twice', step: 'D5', wrong: `=${ru}+(${ru}-${rd})*(${debt}/D4)*(1-${t})^2`,
        why: 'You multiplied by (1 − tax rate) twice. It is used once in the premium.',
        fix: 'Use (1 − tax rate) only once.' },
      { id: 'ke-times-t', step: 'D5', wrong: `=${ru}+(${ru}-${rd})*(${debt}/D4)*${t}`,
        why: 'You multiplied by the tax rate instead of (1 − tax rate). The premium keeps the part not saved by tax.',
        fix: 'Multiply the premium by (1 − tax rate).' },
      { id: 'ke-debt-over-v', step: 'D5', wrong: `=${ru}+(${ru}-${rd})*(${debt}/D3)*(1-${t})`,
        why: 'You used debt over the firm value. The formula needs debt over equity.',
        fix: 'Divide the debt by the equity after the buy-back.' },
      { id: 'ke-debt-over-ebit', step: 'D5', wrong: `=${ru}+(${ru}-${rd})*(${debt}/${ebit})*(1-${t})`,
        why: 'You divided the debt by EBIT. The ratio in the formula is debt over the equity value.',
        fix: 'Divide the debt by the equity after the buy-back.' },
      { id: 'ke-rate-whole-number', step: 'D5', wrong: `=${ru}+(${ru}-${rd}*100)*(${debt}/D4)*(1-${t})`,
        why: 'You typed the interest rate as a whole number instead of a percentage, so the premium is hugely negative.',
        fix: 'Point to the interest rate cell (or type it with a % sign).' },
      // D6-D8: weights and WACC
      { id: 'debt-weight-over-e', step: 'D8', wrong: `=D6*D5+${debt}/D4*${rd}*(1-${t})`,
        why: 'You divided the debt by the equity for the debt weight. The debt weight is debt over the whole firm value, so the two weights add up to one.',
        fix: 'Debt weight = debt / value with debt.' },
      { id: 'wacc-is-ke', step: 'D8', wrong: '=D5',
        why: 'You gave the cost of equity as the WACC. The firm now also has debt, which must get its own weight in the average.',
        fix: 'Add debt weight × interest rate × (1 − tax rate).' },
      { id: 'wacc-no-tax', step: 'D8', wrong: '=D6*D5+D7*' + rd,
        why: 'You used the interest rate before tax. Interest saves tax, so debt really costs the interest rate × (1 − tax rate).',
        fix: 'Multiply the interest rate by (1 − tax rate).' },
      { id: 'wacc-tax-equity', step: 'D8', wrong: `=D6*D5*(1-${t})+D7*${rd}*(1-${t})`,
        why: 'You took tax off the cost of equity too. Only interest on debt saves tax.',
        fix: 'Use (1 − tax rate) only in the debt part.' },
      { id: 'wacc-swapped', step: 'D8', wrong: `=D7*D5+D6*${rd}*(1-${t})`,
        why: 'You swapped the weights: the cost of equity got the debt share and the debt cost got the equity share.',
        fix: 'Cost of equity × equity / value, plus after-tax interest × debt / value.' },
      { id: 'wacc-old-ke', step: 'D8', wrong: `=D6*${ru}+D7*${rd}*(1-${t})`,
        why: 'You used the old required return (no debt) as the cost of equity. After borrowing, the shareholders want the new, higher cost of equity.',
        fix: 'Use the new cost of equity in the WACC.' },
      { id: 'wacc-old-ke-no-tax', step: 'D8', wrong: `=D6*${ru}+D7*${rd}`,
        why: 'Two slips in the WACC: you used the old required return (no debt) instead of the new cost of equity, and the interest rate before tax.',
        fix: 'Use the new cost of equity, and multiply the interest rate by (1 − tax rate).' },
      { id: 'wacc-ke-taxed', step: 'D8', wrong: `=D5*(1-${t})`,
        why: 'You took tax off the cost of equity and left out the debt. Only the debt part gets (1 − tax rate), and each part needs its weight.',
        fix: 'Use equity weight × cost of equity + debt weight × interest rate × (1 − tax rate).' },
    ];
  },
  // END recapitalisation
  // BEGIN tax-shield
  'tax-shield': function lib(ex, d, ref) {
    const ebit = d.at(/EBIT/), t = d.at(/Tax rate/), D = d.at(/Debt/), rd = d.at(/Interest rate/);
    const whole = (c) => parseFloat(String(d.raw[c] ?? '').replace(/[%,]/g, ''));
    const L = [
      { id: 'rate-as-whole', step: 'D2', wrong: `=${t}*${D}*${whole(rd)}`,
        why: 'You typed a percentage as a whole number without the % sign, so the result is a hundred times too big.',
        fix: 'Click the cells with the rates, or type them with a % sign.' },
      { id: 'tax-as-whole', step: 'D2', wrong: `=${whole(t)}*${D}*${rd}`,
        why: 'You typed the tax rate as a whole number without the % sign, so Excel multiplies by a hundred times too much.',
        fix: 'Click the tax rate cell instead of typing the number.' },
      { id: 'saving-no-tax', step: 'D2', wrong: '=D1',
        why: 'You took the whole interest as the tax saving. Interest lowers taxable profit, so the tax saved is only the tax rate times the interest.',
        fix: 'Yearly tax saving = interest × tax rate.' },
      { id: 'saving-on-debt', step: 'D2', wrong: `=${D}*${t}`, ...(Math.abs(nr(d, /^Debt/) * nr(d, /^Tax rate/) - nr(d, /^EBIT/)) < 1e-9 ? { raw: `=${D}*${d.at(/^Interest rate/)}*${t}` } : {}),
        why: 'You took the tax rate times the whole debt. The debt itself is not a cost; only the INTEREST paid on it is taken off profit before tax.',
        fix: 'Yearly tax saving = debt × interest rate × tax rate.' },
      { id: 'saving-after-tax-int', step: 'D2', wrong: `=D1*(1-${t})`,
        why: 'You worked out the interest after tax. The question asks how much tax the interest SAVES, which is the tax rate times the interest, not the part left after tax.',
        fix: 'Yearly tax saving = interest × tax rate.' },
      { id: 'saving-tax-twice', step: 'D2', wrong: `=D1*${t}*${t}`,
        why: 'You multiplied by the tax rate twice. The saving is the tax rate times the interest, only once.',
        fix: 'Yearly tax saving = interest × tax rate.' },
      { id: 'saving-times-after-tax', step: 'D2', wrong: `=D1*${t}*(1-${t})`,
        why: 'You took tax off the tax saving itself. The tax saved is simply the tax rate times the interest; it is not taxed again.',
        fix: 'Yearly tax saving = interest × tax rate.' },
      { id: 'saving-on-ebit', step: 'D2', wrong: `=${ebit}*${t}`,
        why: 'You took the tax on the whole EBIT. The saving comes only from the interest: it is the tax that is no longer paid because interest is taken off profit.',
        fix: 'Yearly tax saving = interest × tax rate.' },
      { id: 'saving-ebit-rate', step: 'D2', wrong: `=${ebit}*${t}*${rd}`,
        why: 'You used the EBIT where the debt belongs. The interest is the debt times the interest rate, and the tax saving is the tax rate times that interest.',
        fix: 'Yearly tax saving = debt × interest rate × tax rate.' },
      { id: 'pv-no-disc', step: 'D3', wrong: '=D2',
        why: 'You wrote the yearly saving as the value today. The saving comes every year for ever, so its value today is a perpetuity: the yearly saving divided by the interest rate.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'pv-one-year', step: 'D3', wrong: `=D2/(1+${rd})`,
        why: 'You discounted only one year of saving. The debt is kept for ever, so the saving comes every year; its value today is the yearly saving divided by the interest rate.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'pv-annuity-50', step: 'D3', wrong: `=PV(${rd},50,-D2)`,
        why: 'You treated the saving as lasting only 50 years. The firm keeps the debt for ever, so the saving is a perpetuity, not an annuity with an end.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'pv-annuity-10', step: 'D3', wrong: `=PV(${rd},10,-D2)`,
        why: 'You treated the saving as lasting only 10 years. The firm keeps the debt for ever, so the saving is a perpetuity, not an annuity with an end.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'pv-times-rate', step: 'D3', wrong: `=D2*${rd}`,
        why: 'You multiplied by the interest rate. The value today of a saving that comes for ever is the yearly amount DIVIDED by the rate.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'pv-by-tax', step: 'D3', wrong: `=D2/${t}`,
        why: 'You divided by the tax rate. The perpetuity is discounted at the interest rate of the debt (the rate at which the saving is earned), not at the tax rate.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'pv-plus-year', step: 'D3', wrong: `=D2/${rd}+D2`,
        why: 'You counted one extra saving, as if the first one came today. The first saving comes after one year, and dividing by the interest rate already counts it.',
        fix: 'Divide the yearly tax saving by the interest rate, nothing more.' },
      { id: 'pv-rate-whole', step: 'D3', wrong: `=D2/(${rd}*100)`,
        why: 'You turned the interest rate into a whole number (times 100), so the value is divided by a number a hundred times too big.',
        fix: 'Divide by the interest rate cell as it is.' },
      { id: 'pv-ebit-tax', step: 'D3', wrong: `=${ebit}*${t}/${rd}`,
        why: 'You divided the tax on EBIT by the interest rate. The tax shield is only the tax saved by the interest, so use the yearly tax saving.',
        fix: 'PV of the tax shield = yearly tax saving / interest rate.' },
      { id: 'cash-no-int', step: 'D5', wrong: '=D4',
        why: 'You gave only the shareholders\' net income. The lenders also get cash: the interest. The question asks for both together.',
        fix: 'Cash to shareholders and lenders = net income + interest.' },
      { id: 'cash-minus-int', step: 'D5', wrong: '=D4-D1',
        why: 'You subtracted the interest again. The interest was already taken off to get net income; it is the lenders\' cash, so it must be ADDED back.',
        fix: 'Cash to shareholders and lenders = net income + interest.' },
      { id: 'cash-no-tax', step: 'D5', wrong: `=(${ebit}-D1)+D1`,
        why: 'You did not take the tax off. Shareholders only get the profit after tax: (EBIT − interest) × (1 − tax rate).',
        fix: 'Cash to shareholders and lenders = (EBIT − interest) × (1 − tax rate) + interest.' },
      { id: 'cash-unlevered', step: 'D5', wrong: `=${ebit}*(1-${t})`,
        why: 'Your total equals EBIT after tax, as if the firm had no debt (the same number comes out if you also take tax off the lenders\' interest). The firm pays the full interest to lenders, and because interest is taken off before tax, less tax is paid.',
        fix: 'Cash to shareholders and lenders = (EBIT − interest) × (1 − tax rate) + interest.' },
      { id: 'cash-plus-pv', step: 'D5', wrong: '=D4+D1+D3',
        why: 'You added the value today of all tax savings to a yearly cash amount. The tax saving is already inside the yearly cash (less tax is paid), and a value today cannot be added to one year\'s cash.',
        fix: 'Cash to shareholders and lenders = net income + interest.' },
      { id: 'cash-pv-not-int', step: 'D5', wrong: '=D4+D3',
        why: 'You added the value today of all tax savings instead of the yearly interest. The lenders get the interest each year; a value today cannot be added to one year\'s cash.',
        fix: 'Cash to shareholders and lenders = net income + interest.' },
      { id: 'cash-no-int-deduct', step: 'D5', wrong: `=${ebit}*(1-${t})+D1`,
        why: 'You taxed the whole EBIT and then added the interest. Interest is paid before tax, so take it off EBIT first, then tax what is left, then add the interest back.',
        fix: 'Cash to shareholders and lenders = (EBIT − interest) × (1 − tax rate) + interest.' },
      { id: 'cash-plus-saving', step: 'D5', wrong: '=D4+D1+D2',
        why: 'You added the yearly tax saving once more. The saving is already in the net income (the firm paid less tax), so it is counted twice.',
        fix: 'Cash to shareholders and lenders = net income + interest.' },
      { id: 'cash-int-after-tax', step: 'D5', wrong: `=D4+D1*(1-${t})`,
        why: 'You took tax off the lenders\' interest too. The firm pays the full interest to the lenders; the tax is paid by the firm on its profit only.',
        fix: 'Cash to shareholders and lenders = net income + the full interest.' },
      { id: 'cash-tax-twice', step: 'D5', wrong: `=(${ebit}-D1)*(1-${t})^2+D1`,
        why: 'You took the tax off twice. Net income is (EBIT − interest) × (1 − tax rate), only once.',
        fix: 'Cash to shareholders and lenders = (EBIT − interest) × (1 − tax rate) + interest.' },
      { id: 'cash-bracket-tax-int', step: 'D5', wrong: `=(${ebit}-D1*(1-${t}))+D1`,
        why: 'Your total is the EBIT plus the tax saving. The tax the firm still pays on its profit is not taken off.',
        fix: 'Use (EBIT − interest) × (1 − tax rate) + interest.' },
      { id: 'cash-debt-not-int', step: 'D5', wrong: `=D4+${D}`,
        why: 'You added the whole debt as the lenders\' cash. Each year the lenders get only the interest, not the debt itself.',
        fix: 'Cash to shareholders and lenders = net income + interest.' },
      { id: 'cash-tax-no-bracket', step: 'D5', wrong: `=(${ebit}-D1)*1-${t}+D1`,
        why: 'The brackets around (1 − tax rate) are missing, so Excel takes the tax rate itself off the profit instead of multiplying by what is left after tax.',
        fix: 'Write (EBIT − interest) × (1 − tax rate) + interest, with the brackets.' },
    ];
    return L.filter((e) => ref.cells[e.step] !== undefined);
  },
  // END tax-shield
};

// ---- more mistakes and other layouts (see slots.js) ----
const e1 = (id, step, wrong, why, fix) => ({ id, step, wrong, why, fix });
const more = {
  'beta': (ex, d) => {
    const be = d.at(/Equity beta/), dO = d.at(/Old debt/), dN = d.at(/New debt/), t = d.at(/Tax rate/), rf = d.at(/Risk-free/), mrp = d.at(/Market risk premium/), rd = d.at(/Borrowing rate/);
    const taxes = (which) => [`1-${t}`,
      ['tax-itself', t, 'You multiplied the debt-equity ratio by the tax rate itself. The debt counts after tax, so it is multiplied by 1 minus the tax rate.', 'Use (1 minus the tax rate).'],
      ['no-tax', '1', `You left the tax out when you ${which}. Interest lowers the tax bill, so the debt-equity ratio is multiplied by 1 minus the tax rate.`, 'Multiply the debt-equity ratio by (1 minus the tax rate).'],
      ['tax-plus', `1+${t}`, 'You used 1 plus the tax rate. The tax makes the debt count for less, so it is 1 minus the tax rate.', 'Use (1 minus the tax rate).'],
      ['tax-wrong-cell', `1-${rf}`, 'You used the risk-free rate where the tax rate belongs.', 'Use the tax rate in (1 minus the tax rate).']];
    const one = ['1', ['one-forgotten', '0', 'You forgot the 1 in the bracket. The 1 stands for the equity, and the debt part is added to it.', 'Write 1 + (1 minus the tax rate) times the debt-equity ratio.']];
    const W = [['D4', 'D5'],
      ['w-de-as-share', [`(1-${dN})`, dN], 'You used the debt-equity ratio as if it was the share of debt in the whole firm, and 1 minus it as the share of equity. Debt divided by equity is not the same as debt divided by the whole firm.', 'Debt share = ratio / (1 + ratio), equity share = 1 / (1 + ratio).'],
      ['w-one-over-de', [`(1/${dN})`, `(1-1/${dN})`], 'For the equity weight you divided 1 by the debt-equity ratio and forgot to add 1 below the line. The whole firm is equity plus debt: 1 plus the ratio.', 'Equity weight = 1 / (1 + new debt-equity ratio), debt weight = 1 minus that.'],
      ['w-half', ['0.5', '0.5'], 'You gave equity and debt the same weight of one half. The weights must come from the new debt-equity ratio.', 'Equity weight = 1 / (1 + ratio), debt weight = ratio / (1 + ratio).'],
      ['w-debt-is-de', ['D4', dN], 'You used the debt-equity ratio as the weight of the debt. The weight is the part of the whole firm that is debt.', 'Divide the ratio by (1 + ratio).'],
      ['w-equity-one', ['1', 'D5'], 'You counted the cost of equity in full, without its weight. The equity is only a part of the firm.', 'Multiply the cost of equity by 1 / (1 + ratio).'],
      ['w-debt-one', ['D4', '1'], 'You counted the cost of debt in full, without its weight. The debt is only a part of the firm.', 'Multiply the after-tax cost of debt by ratio / (1 + ratio).'],
      ['w-old', [`(1/(1+${dO}))`, `(${dO}/(1+${dO}))`], 'You worked out the weights with the old debt-equity ratio. The new WACC needs the new ratio.', 'Use the new debt-equity ratio in both weights.'],
      ['w-swapped', ['D5', 'D4'], 'You swapped the weights: the cost of equity got the debt weight and the cost of debt got the equity weight.', 'Multiply the cost of equity by the equity weight and the cost of debt by the debt weight.']];
    const kd = [`${rd}*(1-${t})`,
      ['kd-no-tax', rd, 'You used the borrowing rate before tax. The firm saves tax on its interest, so the debt costs only the rate times (1 minus the tax rate).', 'Multiply the borrowing rate by (1 minus the tax rate).'],
      ['kd-times-tax', `${rd}*${t}`, 'You multiplied the borrowing rate by the tax rate. That is the tax saved, not the cost that is left.', 'Multiply the borrowing rate by (1 minus the tax rate).'],
      ['kd-plus-tax', `${rd}*(1+${t})`, 'You made the borrowing rate bigger with 1 plus the tax rate. The tax saving makes debt cheaper.', 'Multiply the borrowing rate by (1 minus the tax rate).'],
      ['kd-divided', `${rd}/(1-${t})`, 'You divided the borrowing rate by (1 minus the tax rate), which makes debt more expensive. The tax saving makes it cheaper, so you multiply.', 'Multiply the borrowing rate by (1 minus the tax rate).'],
      ['kd-risk-free', `${rf}*(1-${t})`, 'You used the risk-free rate as the cost of debt. The firm pays its own borrowing rate.', 'Use the borrowing rate, times (1 minus the tax rate).'],
      ['no-debt-part', '0', 'You only counted the equity part. The debt is also paid for, so its part must be added.', 'Add debt weight times borrowing rate times (1 minus the tax rate).']];
    const wacc = slots('wx', 'D6', (v) => `=${v.w[0]}*${v.ke}+${v.w[1]}*${v.kd}${v.x}`, { w: W, kd, ke: ['D3',
      ['ke-old', `(${rf}+${be}*${mrp})`, 'You used the cost of equity from before the change (with the old equity beta). With more debt the shareholders want more.', 'Use the new cost of equity.'],
      ['ke-asset', `(${rf}+D1*${mrp})`, 'You used the return for a firm without debt (with the asset beta) as the cost of equity. The shareholders of this firm also carry the risk of the debt.', 'Use the new cost of equity, which is built on the new equity beta.']], x: [''] });
    const lever = [
      ...slots('ux', 'D1', (v) => `=${be}/(${v.one}+(${v.t})*${v.r})`, { one, t: taxes('took the debt out of the beta'), r: [dO,
        ['new-de', dN, 'You took the debt out with the new debt-equity ratio. The beta was measured with the old debt, so the old ratio must be used here.', 'Use the old debt-equity ratio.'],
        ['dv', `(${dO}/(1+${dO}))`, 'You used debt as a part of the whole firm. This formula needs debt divided by equity, exactly as it is given.', 'Use the old debt-equity ratio as it is.'],
        ['both-de', `(${dN}-${dO})`, 'You used the change in the debt-equity ratio. To take all debt out, the full old ratio is needed.', 'Use the old debt-equity ratio.']] }),
      ...slots('rx', 'D2', (v) => `=${v.b}*(${v.one}+(${v.t})*${v.r})`, { one, t: taxes('put the new debt in'), b: ['D1',
        ['old-beta', be, 'You started from the given equity beta. It still has the old debt in it, so the old debt is counted too.', 'Start from the asset beta.']], r: [dN,
        ['old-de', dO, 'You put the old debt back in. The question asks for the beta with the new debt.', 'Use the new debt-equity ratio.'],
        ['change-de', `(${dN}-${dO})`, 'You used only the change in the debt-equity ratio. The asset beta has no debt at all, so the full new ratio must be put in.', 'Use the full new debt-equity ratio.'],
        ['sum-de', `(${dN}+${dO})`, 'You added the old and the new debt-equity ratio. The new ratio already is the full debt after the change.', 'Use only the new debt-equity ratio.'],
        ['dv', `(${dN}/(1+${dN}))`, 'You used debt as a part of the whole firm. This formula needs debt divided by equity, exactly as it is given.', 'Use the new debt-equity ratio as it is.']] }),
      e1('beta-scaled', 'D2', `=${be}*${dN}/${dO}`, 'You made the equity beta bigger in the same proportion as the debt-equity ratio. A part of the beta comes from the business itself and does not grow with debt.', 'First take the old debt out (asset beta), then put the new debt in.'),
      e1('asset-scaled', 'D2', `=D1*${dN}/${dO}`, 'You multiplied the asset beta by new ratio divided by old ratio. The beta does not grow in proportion to the debt.', 'Multiply the asset beta by 1 + (1 minus the tax rate) times the new ratio.'),
      e1('unlever-subtract', 'D1', `=${be}-(1-${t})*${dO}`, 'You subtracted the debt part from the beta. The debt multiplies the beta, so it is taken out by dividing.', 'Divide the equity beta by 1 + (1 minus the tax rate) times the old ratio.'),
      e1('unlever-weight-tax', 'D1', `=${be}*(1-${t})/(1+${dO})`, 'You multiplied the beta by (1 minus the tax rate). The tax only belongs to the debt-equity ratio inside the bracket.', 'Divide the equity beta by 1 + (1 minus the tax rate) times the old ratio.')];
    const capm = slots('cx', 'D3', (v) => `=${v.rf}+${v.b}*${v.m}`, { rf: [rf,
      ['borrowing', rd, 'You started from the borrowing rate. The CAPM starts from the risk-free rate.', 'Use the risk-free rate as the first part.'],
      ['no-rf', '0', 'You left out the risk-free rate. The CAPM gives the risk-free rate plus the extra return for the risk.', 'Add the risk-free rate.']], b: ['D2',
      ['asset-beta', 'D1', 'You used the asset beta. It leaves out the risk that the debt brings to the shareholders.', 'Use the new equity beta.'],
      ['given-beta', be, 'You used the old equity beta. The question asks for the cost of equity with the new debt.', 'Use the new equity beta.']], m: [mrp,
      ['premium-minus-rf', `(${mrp}-${rf})`, 'You took the risk-free rate off the market risk premium. The premium already is the market return minus the risk-free rate, so nothing more is taken off.', 'Multiply the beta by the market risk premium as it is given.'],
      ['premium-plus-rf', `(${mrp}+${rf})`, 'You added the risk-free rate to the market risk premium. The beta is multiplied by the premium only.', 'Multiply the beta by the market risk premium as it is given.']] });
    return [...lever, ...capm, ...wacc,
      e1('capm-bracket', 'D3', `=(${rf}+D2)*${mrp}`, 'You added the risk-free rate and the beta before multiplying. The beta is multiplied by the premium first, and then the risk-free rate is added.', 'Risk-free rate + beta times market risk premium.'),
      e1('wacc-average', 'D6', `=(D3+${rd})/2`, 'You took a plain average of the cost of equity and the borrowing rate. The WACC needs the weights of equity and debt, and the debt after tax.', 'Equity weight times cost of equity + debt weight times borrowing rate times (1 minus the tax rate).'),
      { alt: { E1: `=1+(1-${t})*${dO}`, D1: `=${be}/E1`, E2: `=1+(1-${t})*${dN}`, D2: '=D1*E2', E3: `=${rd}*(1-${t})`, E4: '=D4*D3', E5: '=D5*E3', D6: '=E4+E5' },
        names: { E1: 'Leverage factor for the old debt: 1 plus (1 minus the tax rate) times the old debt-equity ratio', E2: 'Leverage factor for the new debt: 1 plus (1 minus the tax rate) times the new debt-equity ratio', E3: 'After-tax cost of debt: the borrowing rate times (1 minus the tax rate)', E4: 'Equity part of the WACC: equity weight times cost of equity', E5: 'Debt part of the WACC: debt weight times after-tax cost of debt' },
        lib: [
          ...slots('f1', 'E1', (v) => `=${v.one}+(${v.t})*${v.r}`, { one, t: taxes('took the debt out of the beta'), r: [dO, ['new', dN, 'You used the new debt-equity ratio in the factor that takes the old debt out.', 'Use the old debt-equity ratio here.']] }),
          ...slots('f2', 'E2', (v) => `=${v.one}+(${v.t})*${v.r}`, { one, t: taxes('put the new debt in'), r: [dN, ['old', dO, 'You used the old debt-equity ratio in the factor that puts the new debt in.', 'Use the new debt-equity ratio here.'], ['change', `(${dN}-${dO})`, 'You used only the change in the debt-equity ratio. The asset beta has no debt, so the full new ratio is needed.', 'Use the full new debt-equity ratio.']] }),
          ...kd.slice(1, 6).map(([n, v, why, fix]) => e1('k-' + n, 'E3', `=${v}`, why, fix)),
          e1('eq-debt-weight', 'E4', '=D5*D3', 'You multiplied the cost of equity by the debt weight.', 'Use the equity weight: 1 / (1 + new debt-equity ratio).'),
          e1('debt-eq-weight', 'E5', '=D4*E3', 'You multiplied the cost of debt by the equity weight.', 'Use the debt weight: ratio / (1 + ratio).'),
          e1('eq-w-inverse', 'D4', `=1/${dN}`, 'You divided 1 by the debt-equity ratio and forgot to add 1. The whole firm is equity plus debt: 1 plus the ratio.', 'Equity weight = 1 / (1 + new debt-equity ratio).')] },
      e1('eq-w-one-minus', 'D4', `=1-${dN}`, 'You took the debt-equity ratio off 1, as if the ratio was the share of debt. Debt divided by equity is not the same as debt divided by the whole firm.', 'Equity weight = 1 / (1 + new debt-equity ratio).'),
      e1('eq-w-old', 'D4', `=1/(1+${dO})`, 'You worked out the equity weight with the old debt-equity ratio.', 'Use the new debt-equity ratio.'),
      e1('debt-w-old', 'D5', `=${dO}/(1+${dO})`, 'You worked out the debt weight with the old debt-equity ratio.', 'Use the new debt-equity ratio.'),
      e1('eq-w-inv', 'D4', `=1/${dN}`, 'You divided 1 by the debt-equity ratio and forgot to add 1. The whole firm is equity plus debt: 1 plus the ratio.', 'Equity weight = 1 / (1 + new debt-equity ratio).'),
      { id: 'debt-w-from-inv', step: 'D5', wrong: `=1-1/${dN}`, why: 'You took 1 divided by the debt-equity ratio off 1. The equity share is 1 divided by (1 plus the ratio), so the debt share comes out wrong.', fix: 'Debt weight = ratio / (1 + ratio).' },
    ];
  },
  'break-even-ebit': (ex, d) => {
    const N = d.at(/Shares outstanding/), P = d.at(/Share price/), B = d.at(/New debt/), rd = d.at(/Interest rate/), E = d.at(/Expected EBIT/);
    const shares = ['D3',
      ['all-shares', N, 'You divided by all the shares from before. The firm bought some of them back, so fewer shares are left.', 'Divide by the shares outstanding minus the shares bought back.'],
      ['bought', 'D2', 'You divided by the shares that were bought back. The profit is shared by the shares that are left.', 'Divide by the shares outstanding minus the shares bought back.'],
      ['plus', `(${N}+D2)`, 'You added the bought-back shares. A buyback takes shares away, so fewer are left.', 'Subtract the shares bought back from the shares outstanding.']];
    const int = ['D4',
      ['no-interest', '0', 'You left out the interest. The lenders are paid first, and only the rest belongs to the shareholders.', 'Take the interest off the EBIT.'],
      ['interest-added', '(-D4)', 'You added the interest to the EBIT. Interest is a cost, so it must be taken off.', 'Subtract the interest from the EBIT.'],
      ['minus-debt', B, 'You took off the whole loan. Each year only the interest on the loan is paid out of the profit.', 'Subtract interest rate times new debt.'],
      ['interest-on-ebit', `${rd}*${E}`, 'You worked out the interest as a part of the EBIT. Interest is paid on the borrowed money.', 'Interest = interest rate times new debt.'],
      ['interest-half', 'D4/2', 'You took only half of the interest off. A full year of EBIT carries a full year of interest.', 'Subtract interest rate times new debt.']];
    return [
      ...slots('ex', 'D5', (v) => `=(${E}-${v.i})/${v.s}`, { i: int, s: shares }),
      e1('buy-debt-after-interest', 'D2', `=(${B}-D4)/${P}`, 'You took a year of interest off the borrowed money before buying shares. The interest is paid later out of the profit, so all the borrowed money buys shares today.', 'Divide the full new debt by the share price.'),
      e1('buy-debt-plus-interest', 'D2', `=(${B}+D4)/${P}`, 'You added a year of interest to the borrowed money before buying shares. Only the borrowed money itself is used for the buyback.', 'Divide the new debt by the share price.'),
      e1('buy-by-eps', 'D2', `=${B}/D1`, 'You divided the new debt by the earnings per share. Shares are bought at the share price.', 'Divide the new debt by the share price.'),
      e1('left-is-bought', 'D3', '=D2', 'You used the shares that were bought back as the shares that are left.', 'Shares left = shares outstanding minus shares bought back.'),
      e1('left-minus-price', 'D3', `=${N}-${P}`, 'You took the share price off the number of shares. First work out how many shares the borrowed money buys.', 'Shares left = shares outstanding minus (new debt / share price).'),
      e1('int-of-ebit', 'D4', `=${rd}*${E}`, 'You worked out the interest as a part of the EBIT. Interest is paid on the borrowed money.', 'Interest = interest rate times new debt.'),
      e1('int-per-share', 'D4', `=${rd}*${N}`, 'You multiplied the interest rate by the number of shares. Interest is paid on the borrowed money.', 'Interest = interest rate times new debt.'),
      e1('debt-with-interest', 'D4', `=${B}*(1+${rd})`, 'You took the loan plus its interest. Out of the yearly profit only the interest is paid.', 'Interest = interest rate times new debt.'),
      e1('eps0-shares-left', 'D1', `=${E}/D3`, 'You used the shares that are left after the buyback. With no debt there is no buyback, so all shares count.', 'Divide the EBIT by all shares outstanding.'),
      // break-even
      e1('be-fixed-eps', 'D6', '=D1*D3+D4', 'You looked for the EBIT that gives the debt plan the no-debt EPS you found before. But that EPS is only right for the expected EBIT. When the EBIT changes, the EPS with no debt changes too.', 'Set the two EPS formulas equal: EBIT / all shares = (EBIT minus interest) / shares left, and solve for the EBIT.'),
      e1('be-debt-eps-all-shares', 'D6', `=D5*${N}`, 'You looked for the EBIT that gives the no-debt plan the debt plan EPS you found before. But that EPS is only right for the expected EBIT. It changes too when the EBIT changes.', 'Set the two EPS formulas equal and solve for the EBIT.'),
      e1('be-is-eps', 'D6', '=D4/D2', 'You found the earnings per share at the break-even point, not the EBIT.', 'Multiply this EPS by all the shares outstanding to get the EBIT.'),
      e1('be-over-left', 'D6', `=D4*${N}/D3`, 'You divided by the shares that are left. When you solve for the EBIT, you divide by the difference between the two numbers of shares, which is the shares bought back.', 'Divide interest times all shares by the shares bought back.'),
      e1('be-over-all', 'D6', '=D4*D3/' + N, 'You multiplied the interest by the share of stock that is left. This is not the point where the two EPS are equal.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      e1('be-over-sum', 'D6', `=D4*${N}/(${N}+D3)`, 'You added the two plans together at the bottom. Break-even means that the two plans are equal, so the bottom is the DIFFERENCE between them: the shares that are bought back.', 'Divide by (shares outstanding minus shares left).'),
      e1('be-debt-top', 'D6', `=${B}*${N}/D2`, 'You used the whole loan instead of the yearly interest.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      e1('be-average', 'D6', '=(D1+D5)/2', 'You took the average of the two EPS. The question asks for an EBIT, the profit at which both plans give the same EPS.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      e1('be-expected-minus', 'D6', `=${E}-D4`, 'You took the interest off the expected EBIT. That is the profit left for the shareholders, not the EBIT where both plans give the same EPS.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      e1('be-expected-plus', 'D6', `=${E}+D4`, 'You added the interest to the expected EBIT. That does not make the two EPS equal, because the number of shares differs too.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      e1('be-eps-gap', 'D6', '=D5-D1', 'You worked out how much the two EPS differ. The question asks for the EBIT at which they do not differ.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      e1('be-value', 'D6', `=${rd}*${N}*${P}+D4`, 'You added the interest once more. The interest rate times the value of all the shares already is the break-even EBIT.', 'Break-even EBIT = interest times all shares, divided by the shares bought back.'),
      { alt: { E1: `=${E}-D4`, D5: '=E1/D3', E2: '=D4/D2', D6: `=E2*${N}` }, names: { E1: 'Profit after interest: expected EBIT minus the yearly interest', E2: 'EPS at the break-even point: yearly interest divided by the shares bought back' },
        lib: [e1('p-plus', 'E1', `=${E}+D4`, 'You added the interest to the EBIT. Interest is a cost, so it must be taken off.', 'Profit after interest = EBIT minus interest.'),
          e1('p-debt', 'E1', `=${E}-${B}`, 'You took off the whole loan. Each year only the interest is paid out of the profit.', 'Profit after interest = EBIT minus interest.'),
          e1('be-left', 'D6', '=E2*D3', 'You multiplied the break-even EPS by the shares that are left. That is the profit after interest, not the EBIT.', 'Multiply by all the shares outstanding.')] },
      { alt: { E1: `=D3/${N}`, E2: '=1-E1', D6: '=D4/E2' }, names: { E1: 'Part of the shares that is left: shares left divided by shares outstanding', E2: 'Part of the shares that is bought back: 1 minus the part that is left' },
        lib: [e1('be-by-left-part', 'D6', '=D4/E1', 'You divided the interest by the part of the shares that is left. It must be the part that was bought back.', 'Divide the interest by (1 minus the part of the shares that is left).')] },
    ];
  },
  'homemade': (ex, d) => {
    const V = d.at(/Value of unlevered/), E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), r = d.at(/Interest rate/), eb = d.at(/EBIT/), X = d.at(/Investor's holding/);
    return [
      ...slots('hx', 'D2', (v) => `=(${eb}-${v.i})*${v.s}`, { i: [`${r}*${D}`,
        ['no-interest', '0', 'You used the whole EBIT. The levered firm first pays interest, and only the rest goes to the shareholders.', 'Take interest rate times debt off the EBIT.'],
        ['interest-equity', `${r}*${E}`, 'You charged the interest on the equity. Interest is paid on the debt.', 'Use interest rate times debt.'],
        ['interest-value', `${r}*${V}`, 'You charged the interest on the value of the firm without debt. Interest is paid only on the debt.', 'Use interest rate times debt.'],
        ['minus-debt', D, 'You took off the whole debt. Each year only the interest on it is paid.', 'Use interest rate times debt.'],
        ['interest-added', `(-${r}*${D})`, 'You added the interest to the EBIT. Interest is a cost, so it is taken off.', 'Subtract interest rate times debt.']], s: [`${X}/${E}`,
        ['by-value', `${X}/${V}`, 'You divided the holding by the value of the firm without debt. The investor owns a part of the shares of the levered firm.', 'Divide the holding by the equity of the levered firm.'],
        ['by-debt', `${X}/${D}`, 'You divided the holding by the debt. The investor owns a part of the shares, not of the debt.', 'Divide the holding by the equity of the levered firm.'],
        ['whole', '1', 'You gave the investor all the profit of the firm. The investor owns only a small part of the shares.', 'Multiply by the holding divided by the equity.']] }),
      e1('cash-is-interest', 'D2', `=${X}*${r}`, 'You multiplied the holding by the interest rate. The investor owns shares, so the cash is a part of the profit, not interest.', 'Net income times the holding divided by the equity.'),
      e1('ret-ebit-equity', 'D3', `=${eb}/${E}`, 'You divided the EBIT by the equity. The interest must be taken off before the profit belongs to the shareholders.', 'Divide the investor\'s yearly cash by the holding.'),
      e1('ret-over-equity', 'D3', `=D2/${E}`, 'You divided the investor\'s cash by the equity of the whole firm. The cash belongs to the holding of the investor only.', 'Divide the investor\'s yearly cash by the holding.'),
      e1('ret-own-plus-loan', 'D3', '=D2/D5', 'You divided the cash by the holding plus the private loan. In part (a) the investor has not borrowed anything.', 'Divide the investor\'s yearly cash by the holding.'),
      e1('ret-minus-interest', 'D3', `=D2/${X}-${r}`, 'You took the interest rate off the return. The firm already paid its interest before the investor got the cash.', 'Divide the investor\'s yearly cash by the holding, nothing more.'),
      e1('ret-times-100', 'D3', `=D2/${X}*100`, 'You multiplied the return by 100. In a sheet the return is the plain number, which can be shown as a percentage.', 'Divide the yearly cash by the holding and leave out the times 100.'),
      e1('loan-equity-value', 'D4', `=${X}*${E}/${V}`, 'You multiplied the holding by the equity share of the firm. The loan must copy the debt for each unit of equity.', 'Holding times debt divided by equity.'),
      e1('loan-is-total', 'D4', '=D5', 'You gave all the money that goes into the unlevered firm. A part of it is the investor\'s own money.', 'Take off the holding: the loan is the holding times debt divided by equity.'),
      e1('loan-ratio-only', 'D4', `=${D}/${E}`, 'You stopped at the debt-equity ratio. It says how much debt there is for each unit of equity, not an amount of money.', 'Multiply the ratio by the holding.'),
      e1('loan-gap-over-rate', 'D4', `=(D2-${X}*${eb}/${V})/${r}`, 'You divided the missing cash by the interest rate. Borrowed money put into the shares earns the return of the unlevered firm and costs the interest rate, so only the difference between the two is gained.', 'Borrow the holding times debt divided by equity.'),
      e1('loan-gap', 'D4', `=D2-${X}*${eb}/${V}`, 'You gave the yearly cash that is missing, not the loan that is needed to earn it.', 'Borrow the holding times debt divided by equity.'),
      e1('loan-minus-holding', 'D4', `=${X}*${D}/${E}-${X}`, 'You took the holding off the loan. The loan comes on top of the holding, it does not replace it.', 'Borrow the holding times debt divided by equity.'),
      e1('loan-discounted', 'D4', `=${X}*${D}/${E}/(1+${r})`, 'You discounted the loan by one year. The money is borrowed today, so nothing is discounted.', 'Borrow the holding times debt divided by equity.'),
      e1('coe-equity-part', 'D9', `=D3*${E}/${V}`, 'You only counted the equity part of the average cost and left out the debt part.', 'Easiest: divide the EBIT by the value of the unlevered firm.'),
      e1('coe-weights-swapped', 'D9', `=D3*${D}/${V}+${r}*${E}/${V}`, 'You swapped the weights: the return on the shares got the debt share and the interest rate got the equity share.', 'Easiest: divide the EBIT by the value of the unlevered firm.'),
      e1('coe-minus-rate', 'D9', `=D3-${r}`, 'You took the interest rate off the return of the levered shares. That is not how the risk of debt is taken out.', 'Divide the EBIT by the value of the unlevered firm.'),
      e1('coe-over-debt', 'D9', `=${eb}/${D}`, 'You divided the EBIT by the debt of the levered firm. The unlevered firm has no debt.', 'Divide the EBIT by the value of the unlevered firm.'),
      e1('coe-over-all', 'D9', `=${eb}/(${V}+${D})`, 'You added debt to the value of the unlevered firm. That firm has no debt.', 'Divide the EBIT by the value of the unlevered firm.'),
      e1('coe-times-value', 'D9', `=${V}/${eb}`, 'You divided the wrong way round. A return is the yearly profit divided by the value.', 'Divide the EBIT by the value of the unlevered firm.'),
      { alt: { E1: `=${X}/${E}`, D2: '=D1*E1', E2: `=${D}/${E}`, D4: `=${X}*E2` }, names: { E1: 'Part of the shares the investor owns: the holding divided by the equity of the levered firm', E2: 'Debt-equity ratio of the levered firm: its debt divided by its equity' },
        lib: [e1('part-value', 'E1', `=${X}/${V}`, 'You divided the holding by the value of the firm without debt. The investor owns a part of the shares of the levered firm.', 'Divide the holding by the equity of the levered firm.'),
          e1('part-all', 'E1', `=${X}/${D}`, 'You divided the holding by the debt. The investor owns a part of the shares.', 'Divide the holding by the equity of the levered firm.'),
          e1('ratio-dv', 'E2', `=${D}/${V}`, 'You divided the debt by the value of the whole firm. To copy the firm, the investor needs the debt for each unit of equity.', 'Divide the debt by the equity of the levered firm.'),
          e1('ratio-ed', 'E2', `=${E}/${D}`, 'You turned the ratio upside down: equity divided by debt.', 'Divide the debt by the equity.')] },
    ];
  },
  'mm2-no-tax': (ex, d) => {
    const w = d.at(/WACC/), rd = d.at(/Borrowing/), a = d.at(/Debt share now/), b = d.at(/Debt share later/);
    const re = (id, step, DE, sh, oth, othName) => slots(id, step, (v) => `=${v.base}+${v.gap}*${v.r}`, { base: [w,
      ['base-rd', rd, 'You started from the borrowing rate. The formula starts from the WACC, which here is the return for a firm without debt.', 'Start from the WACC.'],
      ['no-base', '0', 'You gave only the extra return for the debt. The WACC must be added to it.', 'Add the WACC.']], gap: [`(${w}-${rd})`,
      ['gap-turned', `(${rd}-${w})`, 'You took the WACC off the borrowing rate, so the extra return is negative. Debt makes shares riskier, so the return must go up.', 'Use the WACC minus the borrowing rate.'],
      ['no-gap-rd', w, 'You multiplied the ratio by the whole WACC. The lenders must be paid out of it, so only the gap between the WACC and the borrowing rate counts.', 'Use the WACC minus the borrowing rate.'],
      ['gap-is-rd', rd, 'You multiplied the ratio by the borrowing rate. It must be the gap between the WACC and the borrowing rate.', 'Use the WACC minus the borrowing rate.'],
      ['gap-sum', `(${w}+${rd})`, 'You added the WACC and the borrowing rate. The formula uses the difference between them.', 'Use the WACC minus the borrowing rate.']], r: [DE,
      ['share', sh, 'You used the share of debt in the whole firm. The formula needs debt divided by equity.', 'Divide the debt share by (1 minus the debt share).'],
      ['ed', `((1-${sh})/${sh})`, 'You turned the ratio upside down: equity divided by debt.', 'Divide the debt share by the equity share.'],
      ['one-over', `(1/(1-${sh}))`, 'You divided 1 by the equity share. The formula needs the debt share divided by the equity share.', 'Divide the debt share by (1 minus the debt share).'],
      ['equity-share', `(1-${sh})`, 'You multiplied by the equity share. The formula needs debt divided by equity.', 'Divide the debt share by (1 minus the debt share).'],
      ['no-ratio', '1', 'You forgot to multiply the gap by debt divided by equity.', 'Multiply the gap by the debt share divided by the equity share.'],
      ['other', oth, `You used the debt-equity ratio of ${othName}.`, 'Use the debt share that belongs to this question.']] });
    const W = [[`(1-${b})`, b],
      ['w-old', [`(1-${a})`, a], 'You used the shares of equity and debt of today. The question is about the later mix.', 'Use the later debt share, and 1 minus it for the equity.'],
      ['w-swapped', [b, `(1-${b})`], 'You swapped the weights: the cost of equity got the debt share.', 'Cost of equity times equity share + borrowing rate times debt share.'],
      ['w-half', ['0.5', '0.5'], 'You took a plain average. The later debt share decides the weights.', 'Cost of equity times equity share + borrowing rate times debt share.'],
      ['w-none', ['1', '1'], 'You added the two costs without weights. Each cost counts only for its share of the firm.', 'Cost of equity times equity share + borrowing rate times debt share.'],
      ['w-debt-de', [`(1-${b})`, 'D2'], 'You used debt divided by equity as the weight of the debt. The weight is the debt share of the whole firm.', 'Multiply the borrowing rate by the later debt share.'],
      ['w-eq-one', ['1', b], 'You counted the cost of equity in full. It only counts for the equity share.', 'Multiply the cost of equity by (1 minus the later debt share).']];
    return [
      ...re('nx', 'D3', 'D1', a, 'D2', 'the later mix'), ...re('lx', 'D4', 'D2', b, 'D1', 'today'),
      ...slots('wx', 'D5', (v) => `=${v.w[0]}*${v.ke}+${v.w[1]}*${v.kd}`, { w: W, ke: ['D4',
        ['ke-old', 'D3', 'You used the cost of equity of today. With more debt the shareholders want more.', 'Use the cost of equity with more debt.'],
        ['ke-wacc', w, 'You used the old WACC as the cost of equity.', 'Use the cost of equity with more debt.']], kd: [rd,
        ['kd-none', '0', 'You left out the debt part. The lenders must be paid too.', 'Add the debt share times the borrowing rate.'],
        ['kd-ke', 'D3', 'You multiplied the debt share by the old cost of equity. Debt costs the borrowing rate.', 'Multiply the debt share by the borrowing rate.']] }).map((e) => (e.id === 'wx-w-debt-de' ? { ...e, solo: true } : e)),
      e1('drag-later', 'D4', `=${rd}+(${rd}-${a})*D2`, 'You copied the formula one row down without $ signs, so every cell moved one down: the borrowing rate stands where the WACC belongs, and the debt share of today where the borrowing rate belongs.', 'Point to the WACC and the borrowing rate again, or lock them with $ signs.'),
      e1('from-re-now', 'D4', `=D3+(D3-${rd})*D2`, 'You started from the cost of equity with the debt of today. It already has some debt risk in it, so that debt is counted twice.', 'Start from the WACC, which here is the return for a firm without debt.'),
      e1('from-re-now-change', 'D4', `=D3+(D3-${rd})*(D2-D1)`, 'You started from the cost of equity of today and used the gap from there. The gap in the formula is the WACC minus the borrowing rate.', 'WACC + (WACC minus borrowing rate) times the later debt-equity ratio.'),
      e1('scaled-share', 'D4', `=D3*${b}/${a}`, 'You made the cost of equity grow in the same proportion as the debt share. Only the extra part for the debt grows, not the whole return.', 'WACC + (WACC minus borrowing rate) times the later debt-equity ratio.'),
      e1('scaled-de', 'D4', '=D3*D2/D1', 'You made the cost of equity grow in the same proportion as the debt-equity ratio. Only the extra part for the debt grows, not the whole return.', 'WACC + (WACC minus borrowing rate) times the later debt-equity ratio.'),
      e1('extra-share', 'D4', `=D3+(${b}-${a})*(${w}-${rd})`, 'You added the gap times the change in the debt share. The formula needs debt divided by equity, not the debt share.', 'WACC + (WACC minus borrowing rate) times the later debt-equity ratio.'),
      e1('wacc-scaled', 'D5', `=${w}*${b}/${a}`, 'You made the WACC grow with the debt share. Without taxes the mix of debt and equity does not change the WACC at all.', 'Equity share times cost of equity + debt share times borrowing rate.'),
      e1('wacc-minus', 'D5', `=(1-${b})*D4-${b}*${rd}`, 'You subtracted the debt part. The WACC adds the cost of equity and the cost of debt, each with its share.', 'Equity share times cost of equity + debt share times borrowing rate.'),
      e1('wacc-from-wacc', 'D5', `=(1-${b})*${w}+${b}*${rd}`, 'You used the old WACC as the cost of equity. With more debt the shareholders want more.', 'Equity share times the new cost of equity + debt share times borrowing rate.'),
      e1('solve-no-divide', 'D3', `=${w}-${a}*${rd}`, 'You took the debt part off the WACC but did not divide by the equity share.', 'Divide the result by (1 minus the debt share).'),
      { alt: { E1: `=1-${a}`, D1: `=${a}/E1`, E2: `=1-${b}`, D2: `=${b}/E2`, E3: `=${w}-${rd}`, D3: `=${w}+E3*D1`, D4: `=${w}+E3*D2`, E4: '=E2*D4', E5: `=${b}*${rd}`, D5: '=E4+E5' },
        names: { E1: 'Equity share today: 1 minus the debt share', E2: 'Equity share later: 1 minus the later debt share', E3: 'Gap between the WACC and the borrowing rate', E4: 'Equity part of the WACC: later equity share times cost of equity with more debt', E5: 'Debt part of the WACC: later debt share times borrowing rate' },
        lib: [e1('gap-turned', 'E3', `=${rd}-${w}`, 'You took the WACC off the borrowing rate, so the gap is negative. Debt makes shares riskier, so the return must go up.', 'Use the WACC minus the borrowing rate.'),
          e1('eqpart-old-ke', 'E4', '=E2*D3', 'You used the cost of equity of today. With more debt the shareholders want more.', 'Multiply by the cost of equity with more debt.'),
          e1('eqpart-old-w', 'E4', '=E1*D4', 'You used the equity share of today. The question is about the later mix.', 'Use 1 minus the later debt share.'),
          e1('eqpart-debt-w', 'E4', `=${b}*D4`, 'You multiplied the cost of equity by the debt share.', 'Use 1 minus the later debt share.'),
          e1('debtpart-old', 'E5', `=${a}*${rd}`, 'You used the debt share of today. The question is about the later mix.', 'Use the later debt share.'),
          e1('debtpart-eq', 'E5', `=E2*${rd}`, 'You multiplied the borrowing rate by the equity share.', 'Use the later debt share.')] },
      { alt: { E1: `=${a}*${rd}`, E2: `=${w}-E1`, D3: `=E2/(1-${a})`, E3: `=${b}*${rd}`, E4: `=${w}-E3`, D4: `=E4/(1-${b})` },
        names: { E1: 'Debt part of the WACC today: debt share times borrowing rate', E2: 'Equity part of the WACC today: WACC minus the debt part', E3: 'Debt part of the WACC later: later debt share times borrowing rate', E4: 'Equity part of the WACC later: WACC minus the debt part' },
        lib: [e1('s-debt', 'D3', `=E2/${a}`, 'You divided by the debt share. What is left of the WACC belongs to the equity, so divide by the equity share.', 'Divide by (1 minus the debt share).'),
          e1('s-debt-l', 'D4', `=E4/${b}`, 'You divided by the debt share. What is left of the WACC belongs to the equity, so divide by the equity share.', 'Divide by (1 minus the later debt share).'),
          e1('s-old-l', 'D4', `=E4/(1-${a})`, 'You divided by the equity share of today.', 'Divide by (1 minus the later debt share).'),
          e1('s-not-div-l', 'D4', '=E4', 'You took the debt part off the WACC but did not divide by the equity share.', 'Divide by (1 minus the later debt share).')] },
    ];
  },
  'mm2-tax': (ex, d) => {
    const de = d.at(/^Debt-equity ratio$/), W = d.at(/^WACC$/), rd = d.at(/^Pre-tax cost of debt$/), t = d.at(/^Tax rate$/), d2 = d.at(/^New debt-equity ratio$/);
    return [
      ...slots('ex', 'D4', (v) => `=(${W}${v.s}${v.dv}*${v.kd})/${v.ev}`, { s: ['-', ['plus', '+', 'You added the debt part to the WACC. To see what is left for the equity, the debt part must be taken off.', 'Subtract the debt part from the WACC.']],
        dv: ['D2', ['debt-one', '1', 'You took off the whole cost of debt. The debt is only a part of the firm.', 'Multiply the after-tax cost of debt by the debt share.'],
          ['debt-de', de, 'You multiplied the cost of debt by the debt-equity ratio. The WACC uses the share of debt in the whole firm.', 'Use ratio / (1 + ratio) as the debt share.']],
        kd: ['D3', ['pre-tax', rd, 'You used the cost of debt before tax. In the WACC the debt counts after tax, because interest lowers the tax bill.', 'Multiply the cost of debt by (1 minus the tax rate).'],
          ['times-tax', `${rd}*${t}`, 'You multiplied the cost of debt by the tax rate. That is the tax saved, not the cost that is left.', 'Multiply the cost of debt by (1 minus the tax rate).'],
          ['plus-tax', `${rd}*(1+${t})`, 'You used 1 plus the tax rate. The tax saving makes debt cheaper.', 'Multiply the cost of debt by (1 minus the tax rate).'],
          ['gross', `${rd}/(1-${t})`, 'You divided the cost of debt by (1 minus the tax rate). The tax saving makes debt cheaper, so you multiply.', 'Multiply the cost of debt by (1 minus the tax rate).']],
        ev: ['D1', ['not-divided', '1', 'You did not divide by the equity share. What is left of the WACC is only the equity part, not yet the return on the equity.', 'Divide by 1 / (1 + ratio).'],
          ['by-new', `(1/(1+${d2}))`, 'You used the equity share of the new debt-equity ratio. Part (a) is about today.', 'Use the ratio of today.'],
          ['by-debt', 'D2', 'You divided by the debt share. What is left of the WACC belongs to the equity.', 'Divide by the equity share, 1 / (1 + ratio).']] }),
      ...slots('ux', 'D6', (v) => `=(${v.re}+${v.kd}*${v.r1})/(1+${v.r2})`, { re: ['D4', ['re-wacc', W, 'You used the WACC where the cost of equity belongs.', 'Use the cost of equity from part (a).'], ['re-none', '0', 'You left out the cost of equity.', 'Add the cost of equity from part (a).']],
        kd: [rd, ['kd-tax', 'D3', 'You used the cost of debt after tax, although the ratio is already multiplied by (1 minus the tax rate). The tax is counted twice.', 'Use the cost of debt before tax here.'], ['kd-none', '0', 'You left out the part for the debt on top of the line.', 'Add cost of debt times ratio times (1 minus the tax rate).'], ['kd-wacc', W, 'You used the WACC where the cost of debt belongs.', 'Use the cost of debt.']],
        r1: ['D5', ['top-no-tax', de, 'On top of the line you left out (1 minus the tax rate).', 'Multiply the ratio by (1 minus the tax rate) on top too.']],
        r2: ['D5', ['below-none', '0', 'You did not divide by 1 plus the debt-equity ratio after tax.', 'Divide by 1 + ratio times (1 minus the tax rate).']] }),
      e1('ru-taken-off', 'D6', `=D4-(D4-${rd})*D5`, 'You took the debt effect off with the gap between the cost of equity and the cost of debt. In the formula the gap is measured from the cost of equity with no debt, which you do not know yet, so it must be solved for.', '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      e1('ru-added', 'D6', `=D4+(D4-${rd})*D5`, 'You added the debt effect once more. Without debt the shares are safer, so the return must be lower than the cost of equity now.', '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      e1('ru-wacc-weights', 'D6', '=D1*D4+D2*D3', 'Your number is the same as the WACC. Without taxes the WACC would be the cost of equity with no debt. With taxes the WACC is lower, because the debt saves tax.', '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      e1('ru-equity-part', 'D6', '=D4*D1', 'You multiplied the cost of equity by the equity share only. The debt part is missing.', '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      e1('ru-re-taxed', 'D6', `=D4*(1-${t})`, 'You multiplied the cost of equity by (1 minus the tax rate). Tax is not what makes the cost of equity higher, the debt is.', 'Take the debt out: (cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      e1('ru-wacc-untaxed', 'D6', `=${W}/(1-${t})`, 'You divided the WACC by (1 minus the tax rate). The tax saving only counts for the debt share of the firm.', 'Divide the WACC by 1 minus tax rate times debt share.'),
      e1('ru-wacc-de', 'D6', `=${W}/(1-${t}*${de})`, 'You used the debt-equity ratio where the share of debt in the whole firm belongs.', 'Divide the WACC by 1 minus tax rate times debt share, with debt share = ratio / (1 + ratio).'),
      e1('ru-wacc-times', 'D6', `=${W}*(1-${t}*D2)`, 'You multiplied the WACC by (1 minus tax rate times debt share). The WACC already has the tax saving in it, so to take it out you divide.', 'Divide the WACC by (1 minus tax rate times debt share).'),
      e1('ru-kd-minus', 'D6', `=(D4-${rd}*D5)/(1+D5)`, 'You subtracted the part for the debt on top of the line. It must be added.', '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      e1('ru-average', 'D6', `=(D4+${rd})/2`, 'You took a plain average of the cost of equity and the cost of debt. The weights must come from the ratio after tax.', '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).'),
      ...slots('lx', 'D7', (v) => `=${v.b}+(${v.g1}-${v.kd})*${v.r}*${v.t}`, { b: ['D6', ['b-re', 'D4', 'You started from the cost of equity of today. It already has the old debt in it.', 'Start from the cost of equity with no debt.'], ['b-wacc', W, 'You started from the WACC. With taxes it is not the cost of equity with no debt.', 'Start from the cost of equity with no debt.'], ['b-none', '0', 'You gave only the extra return for the debt.', 'Add the cost of equity with no debt.'], ['b-kd', rd, 'You started from the cost of debt.', 'Start from the cost of equity with no debt.']],
        g1: ['D6', ['g-re', 'D4', 'In the gap you used the cost of equity of today.', 'The gap is the cost of equity with no debt minus the cost of debt.'], ['g-wacc', W, 'In the gap you used the WACC.', 'The gap is the cost of equity with no debt minus the cost of debt.']],
        kd: [rd, ['g-kd-tax', 'D3', 'In the gap you used the cost of debt after tax. The tax is already in the factor (1 minus the tax rate) behind it.', 'Use the cost of debt before tax in the gap.'], ['g-no-kd', '0', 'In the gap you did not take the cost of debt off.', 'The gap is the cost of equity with no debt minus the cost of debt.']],
        r: [d2, ['r-old', de, 'You used the debt-equity ratio of today.', 'Use the new debt-equity ratio.'], ['r-dv', `(${d2}/(1+${d2}))`, 'You used debt as a part of the whole firm. The formula needs debt divided by equity.', 'Use the new debt-equity ratio as it is given.'], ['r-change', `(${d2}-${de})`, 'You used only the change in the ratio. The start is a firm without debt, so the full new ratio counts.', 'Use the full new debt-equity ratio.'], ['r-none', '1', 'You forgot to multiply by the new debt-equity ratio.', 'Multiply by the new debt-equity ratio.']],
        t: [`(1-${t})`, ['t-none', '1', 'You left out (1 minus the tax rate).', 'Multiply the last part by (1 minus the tax rate).'], ['t-itself', t, 'You multiplied by the tax rate itself.', 'Multiply by (1 minus the tax rate).'], ['t-plus', `(1+${t})`, 'You used 1 plus the tax rate.', 'Multiply by (1 minus the tax rate).']] }),
      e1('same-wacc', 'D7', `=(${W}-${d2}/(1+${d2})*D3)*(1+${d2})`, 'You kept the WACC the same and solved it for the cost of equity with the new weights. With taxes the WACC falls when the firm has more debt, because more tax is saved.', 'Use the cost of equity with no debt: it plus (it minus cost of debt) times the new ratio times (1 minus the tax rate).'),
      e1('same-wacc-no-tax', 'D7', `=(${W}-${d2}/(1+${d2})*${rd})*(1+${d2})`, 'You kept the WACC the same and solved it for the cost of equity with the new weights, with the cost of debt before tax. With taxes the WACC falls when the firm has more debt.', 'Use the cost of equity with no debt: it plus (it minus cost of debt) times the new ratio times (1 minus the tax rate).'),
      e1('scaled', 'D7', `=D4*${d2}/${de}`, 'You made the cost of equity grow in the same proportion as the debt. Only the extra part for the debt grows.', 'Cost of equity with no debt plus (it minus cost of debt) times the new ratio times (1 minus the tax rate).'),
      e1('from-re-change', 'D7', `=D4+(D4-${rd})*(${d2}-${de})*(1-${t})`, 'You started from the cost of equity of today and measured the gap from it. The gap must be the cost of equity with no debt minus the cost of debt.', 'Cost of equity with no debt plus (it minus cost of debt) times the new ratio times (1 minus the tax rate).'),
      { alt: { E1: '=D2*D3', E2: `=${W}-E1`, D4: '=E2/D1', E3: `=${rd}*D5`, E4: '=D4+E3', E5: '=1+D5', D6: '=E4/E5', E6: `=D6-${rd}`, E7: `=${d2}*(1-${t})`, E8: '=E6*E7', D7: '=D6+E8' },
        names: { E1: 'Debt part of the WACC: debt share times after-tax cost of debt', E2: 'Equity part of the WACC: the WACC minus the debt part', E3: 'Cost of debt times the debt-equity ratio after tax', E4: 'Top of the fraction: cost of equity plus cost of debt times the ratio after tax', E5: 'Bottom of the fraction: 1 plus the debt-equity ratio after tax', E6: 'Gap: cost of equity with no debt minus cost of debt', E7: 'New debt-equity ratio after tax: new ratio times (1 minus the tax rate)', E8: 'Extra return for the debt: gap times the new ratio after tax' },
        lib: [e1('dp-no-tax', 'E1', `=D2*${rd}`, 'You used the cost of debt before tax. In the WACC the debt counts after tax, because interest lowers the tax bill.', 'Multiply the cost of debt by (1 minus the tax rate).'),
          e1('dp-de', 'E1', `=${de}*D3`, 'You multiplied by the debt-equity ratio. The WACC uses the share of debt in the whole firm.', 'Use ratio / (1 + ratio).'),
          e1('gap-re', 'E6', `=D4-${rd}`, 'You used the cost of equity of today in the gap.', 'Use the cost of equity with no debt.'), e1('gap-turned', 'E6', `=${rd}-D6`, 'You turned the gap round, so it is negative. More debt makes the shares riskier, so the return must go up.', 'Cost of equity with no debt minus cost of debt.'),
          e1('gap-after-tax', 'E6', '=D6-D3', 'You used the cost of debt after tax in the gap. The tax is already counted in the ratio after tax.', 'Use the cost of debt before tax.'),
          e1('new-no-tax', 'E7', `=${d2}`, 'You left out (1 minus the tax rate).', 'Multiply the new ratio by (1 minus the tax rate).')] },
      { alt: { E1: `=${W}/(1-${t}*D2)`, E3: `=1/(1+${d2})`, E4: `=${d2}/(1+${d2})`, E2: `=E1*(1-${t}*E4)`, D7: '=(E2-E4*D3)/E3' },
        names: { E1: 'Cost of equity with no debt: the WACC divided by (1 minus tax rate times debt share)', E3: 'New equity share: 1 divided by (1 + new ratio)', E4: 'New debt share: new ratio divided by (1 + new ratio)', E2: 'New WACC: cost of equity with no debt times (1 minus tax rate times the new debt share)' },
        lib: [e1('wacc-kept', 'E2', `=${W}`, 'You kept the WACC the same for the new debt-equity ratio. That is only true without taxes. With taxes the WACC falls when the firm has more debt, because more tax is saved.', 'First work out the new WACC, or use the cost of equity with no debt and add the extra return for the new debt.')] },
      { alt: { E1: `=1-${t}*D2`, D6: `=${W}/E1` }, names: { E1: 'What is left of the return after the tax saving: 1 minus tax rate times debt share' }, lib: [] },
      e1('d5-tax-itself', 'D5', `=${de}*${t}`, 'You multiplied the debt-equity ratio by the tax rate. It must be 1 minus the tax rate.', 'Ratio times (1 minus the tax rate).'),
      e1('d5-dv', 'D5', `=D2*(1-${t})`, 'You used the share of debt in the whole firm. This formula needs debt divided by equity.', 'Debt-equity ratio times (1 minus the tax rate).'),
    ];
  },
  'recapitalisation': (ex, d) => {
    const eb = d.at(/EBIT/), t = d.at(/Tax rate/), ru = d.at(/Required return/), B = d.at(/New debt/), rd = d.at(/Interest rate on debt/);
    const FV = 'Value with debt = value with no debt + tax rate times debt.', FK = 'Old return + (old return minus interest rate) times debt / equity times (1 minus the tax rate).';
    return [
      e1('vu-interest-off', 'D2', `=(${eb}-${rd}*${B})*(1-${t})/${ru}`, 'You took the interest off the profit. Before the change the firm has no debt, so it pays no interest.', 'EBIT times (1 minus the tax rate), divided by the required return.'),
      e1('vu-tax-itself', 'D2', `=${eb}*${t}/${ru}`, 'You used the tax the firm pays. The owners get what is left after tax.', 'Multiply the EBIT by (1 minus the tax rate).'),
      e1('vu-times', 'D2', `=D1*${ru}`, 'You multiplied by the required return. The value of a profit that comes every year for ever is the profit divided by the return.', 'Divide the profit after tax by the required return.'),
      e1('vu-one-year', 'D2', `=D1/(1+${ru})`, 'You discounted only one year of profit. The profit comes every year for ever.', 'Divide the profit after tax by the required return.'),
      e1('vu-minus-debt', 'D2', `=D1/${ru}-${B}`, 'You took the debt off the value before the change. At that time the firm has no debt.', 'Divide the profit after tax by the required return, nothing more.'),
      e1('vl-ni-over-ru', 'D3', `=(${eb}-${rd}*${B})*(1-${t})/${ru}`, 'You took the profit after interest and divided it by the old required return. That makes debt lower the value. But the lenders also get their interest, and debt saves tax, so the value goes up.', FV),
      e1('vl-shield-ru', 'D3', `=D2+${t}*${rd}*${B}/${ru}`, 'You divided the yearly tax saving by the return of the shareholders. The saving is as safe as the interest on the debt, so it is divided by the interest rate.', FV),
      e1('vl-shield-discounted', 'D3', `=D2+${t}*${rd}*${B}/(1+${rd})`, 'You counted the tax saving of one year only, discounted by one year. The debt is kept for ever, so the saving comes every year.', FV),
      e1('vl-plus-debt', 'D3', `=D2+${B}`, 'You added the whole debt to the value. The borrowed money is paid out for the shares. Only the tax saving stays.', FV),
      e1('vl-minus-debt', 'D3', `=D2-${B}`, 'You took the debt off the value of the firm. The lenders own that part, but it still belongs to the firm value.', FV),
      e1('vl-after-tax-debt', 'D3', `=D2+(1-${t})*${B}`, 'You added the debt times (1 minus the tax rate). The gain is the tax saved, so it is the tax rate itself times the debt.', FV),
      e1('vl-minus-shield', 'D3', `=D2-${t}*${B}`, 'You subtracted the tax saving. Saving tax makes the firm worth more.', FV),
      e1('vl-shield-taxed', 'D3', `=D2+${t}*(1-${t})*${B}`, 'You took tax off the tax saving. The saving already is after tax money.', FV),
      e1('vl-interest', 'D3', `=D2+${rd}*${B}`, 'You added the interest. What the firm gains is the tax saved on all future interest.', FV),
      e1('eq-minus-interest', 'D4', `=D3-${B}-${rd}*${B}`, 'You also took a year of interest off. The value of the debt is the amount borrowed.', 'Equity = value with debt minus the new debt.'),
      e1('eq-minus-debt-at', 'D4', `=D3-${B}*(1-${t})`, 'You took off only the debt after tax. The lenders must be paid the whole debt, and the tax saving is already in the firm value.', 'Equity = value with debt minus the full new debt.'),
      ...slots('kx', 'D5', (v) => `=${v.b}+(${v.g}-${v.k})*${v.r}*${v.t}`, { b: [ru, ['b-none', '0', 'You gave only the extra return for the debt.', 'Add the old required return.'], ['b-rd', rd, 'You started from the interest rate.', 'Start from the old required return.']], g: [ru],
        k: [rd, ['k-tax', `${rd}*(1-${t})`, 'In the gap you used the interest rate after tax. The tax is already in the factor (1 minus the tax rate) behind it.', 'Use the interest rate as it is given in the gap.'], ['k-none', '0', 'You did not take the interest off. The lenders are paid first, so the shareholders do not get everything.', 'Take the interest rate off the old return in the gap.']],
        r: [`${B}/D4`, ['r-old', `${B}/D2`, 'You divided the debt by the value of the firm before the change. The ratio needs the equity that is left after the buy-back.', 'Divide the debt by the equity after the buy-back.'], ['r-vl', `${B}/D3`, 'You divided the debt by the whole firm value. The formula needs debt divided by equity.', 'Divide the debt by the equity after the buy-back.'], ['r-no-shield', `${B}/(D2-${B})`, 'You divided by an equity that leaves out the tax saving.', 'Divide the debt by the equity after the buy-back.'], ['r-turned', `D4/${B}`, 'You turned the ratio upside down: equity divided by debt.', 'Divide the debt by the equity.'], ['r-none', '1', 'You forgot to multiply by debt divided by equity.', 'Multiply the gap by debt / equity.']],
        t: [`(1-${t})`, ['t-none', '1', 'You left out (1 minus the tax rate).', 'Multiply the last part by (1 minus the tax rate).'], ['t-itself', t, 'You multiplied by the tax rate itself.', 'Multiply by (1 minus the tax rate).'], ['t-plus', `(1+${t})`, 'You used 1 plus the tax rate.', 'Multiply by (1 minus the tax rate).']] }),
      e1('ke-all-taxed', 'D5', `=(${ru}+(${ru}-${rd})*${B}/D4)*(1-${t})`, 'You multiplied the whole return by (1 minus the tax rate). Only the extra part for the debt gets this factor.', FK),
      e1('ke-ni-debt', 'D5', '=D1/D4', 'You divided the profit before interest by the equity. The shareholders only get what is left after the interest.', 'Take the interest off the EBIT first, then the tax, and divide by the equity.'),
      e1('ke-ni-value', 'D5', `=(${eb}-${rd}*${B})*(1-${t})/D3`, 'You divided the profit of the shareholders by the whole firm value. It belongs to the equity only.', 'Divide by the equity after the buy-back.'),
      e1('wacc-unchanged', 'D8', `=${ru}`, 'Your number is the old required return, as if the WACC did not change. That is only true without taxes. With taxes the debt saves tax, so the WACC falls.', 'Equity weight times cost of equity + debt weight times interest rate after tax.'),
      ...slots('wx', 'D8', (v) => `=${v.w[0]}*${v.ke}+${v.w[1]}*${v.kd}`, { w: [['D6', 'D7'],
        ['w-swapped', ['D7', 'D6'], 'You swapped the weights of equity and debt.', 'Equity weight goes with the cost of equity, debt weight with the interest rate.'],
        ['w-vu', [`(D2-${B})/D2`, `${B}/D2`], 'You worked out the weights with the firm value from before the change.', 'Use the equity and the debt divided by the value with debt.'],
        ['w-e-vu', ['D4/D2', `${B}/D2`], 'You divided the equity and the debt by the firm value from before the change.', 'Divide both by the value with debt.'],
        ['w-half', ['0.5', '0.5'], 'You took a plain average. Equity and debt do not have the same size.', 'Use equity / firm value and debt / firm value.'],
        ['w-none', ['1', '1'], 'You added the two costs without weights.', 'Use equity / firm value and debt / firm value.'],
        ['w-eq-one', ['1', 'D7'], 'You counted the cost of equity in full, without its weight.', 'Multiply it by equity / firm value.'],
        ['w-debt-e', ['D6', `${B}/D4`], 'You divided the debt by the equity for the debt weight. The weight is the debt as a part of the whole firm.', 'Divide the debt by the firm value.']],
        ke: ['D5', ['ke-old', ru, 'You used the old required return as the cost of equity. With debt the shareholders want more.', 'Use the new cost of equity.'], ['ke-taxed', `D5*(1-${t})`, 'You took tax off the cost of equity. Only interest lowers the tax bill.', 'Use the full new cost of equity.']],
        kd: [`${rd}*(1-${t})`, ['kd-pre', rd, 'You used the interest rate before tax. The firm saves tax on its interest.', 'Multiply the interest rate by (1 minus the tax rate).'], ['kd-t', `${rd}*${t}`, 'You multiplied the interest rate by the tax rate. That is the tax saved, not the cost that is left.', 'Multiply the interest rate by (1 minus the tax rate).'], ['kd-none', '0', 'You left out what the lenders get. The WACC counts both the shareholders and the lenders.', 'Add debt weight times interest rate times (1 minus the tax rate).']] }),
      e1('wacc-ebit', 'D8', `=${eb}/D3`, 'You divided the EBIT before tax by the firm value. The WACC goes with the profit after tax.', 'Divide EBIT times (1 minus the tax rate) by the firm value, or use the weights.'),
      { alt: { E1: `=${B}*${rd}`, E2: `=E1*${t}`, E3: `=E2/${rd}`, D3: '=D2+E3', E4: `=${B}/D4`, D5: `=${ru}+(${ru}-${rd})*E4*(1-${t})`, E5: `=${rd}*(1-${t})`, E6: '=D6*D5', E7: '=D7*E5', D8: '=E6+E7' },
        names: { E1: 'Interest per year: new debt times interest rate', E2: 'Tax saved per year: interest times tax rate', E3: 'Value today of all tax savings: yearly saving divided by the interest rate', E4: 'New debt-equity ratio: new debt divided by the equity after the buy-back', E5: 'Interest rate after tax: interest rate times (1 minus the tax rate)', E6: 'Equity part of the WACC: equity weight times cost of equity', E7: 'Debt part of the WACC: debt weight times interest rate after tax' },
        lib: [e1('s-year', 'E3', '=E2', 'You used the tax saving of one year only. The debt is kept for ever, so the saving comes every year.', 'Divide the yearly saving by the interest rate.'),
          e1('s-ru', 'E3', `=E2/${ru}`, 'You divided the yearly tax saving by the return of the shareholders. The saving is as safe as the interest, so it is divided by the interest rate.', 'Divide the yearly saving by the interest rate on the debt.'),
          e1('s-wrong-tax', 'E2', `=E1*(1-${t})`, 'You multiplied the interest by (1 minus the tax rate). That is what the interest costs after tax, not the tax saved.', 'Multiply the interest by the tax rate.'),
          e1('s-int-ru', 'E1', `=${B}*${ru}`, 'You used the return of the shareholders to work out the interest.', 'Multiply the debt by the interest rate on the debt.'),
          e1('de-v', 'E4', `=${B}/D3`, 'You divided the debt by the whole firm value.', 'Divide the debt by the equity after the buy-back.'), e1('de-vu', 'E4', `=${B}/D2`, 'You divided the debt by the value of the firm before the change.', 'Divide the debt by the equity after the buy-back.'),
          e1('kd-t', 'E5', `=${rd}*${t}`, 'You multiplied the interest rate by the tax rate. That is the tax saved, not the cost that is left.', 'Multiply by (1 minus the tax rate).')] },
      { alt: { E1: `=${B}*${rd}`, E2: `=${eb}-E1`, E3: `=E2*(1-${t})`, D5: '=E3/D4', D8: '=D1/D3' }, names: { E1: 'Interest per year: new debt times interest rate', E2: 'Profit before tax: EBIT minus the interest', E3: 'Net income: profit before tax times (1 minus the tax rate)' },
        lib: [e1('ni-v', 'D5', '=E3/D3', 'You divided the net income by the whole firm value. It belongs to the equity only.', 'Divide by the equity after the buy-back.'), e1('ni-pre', 'D5', '=E2/D4', 'You used the profit before tax. The shareholders get what is left after tax.', 'Use the net income.'),
          e1('w-ni', 'D8', '=E3/D3', 'You used the net income after interest. The WACC goes with the profit for all owners and lenders, before the interest is taken off.', 'Divide EBIT times (1 minus the tax rate) by the firm value.'), e1('w-vu', 'D8', '=D1/D2', 'You divided by the firm value from before the change, which just gives the old return back.', 'Divide by the value with debt.')] },
    ];
  },
  'tax-shield': (ex, d) => {
    const eb = d.at(/EBIT/), t = d.at(/Tax rate/), D = d.at(/Debt/), rd = d.at(/Interest rate/);
    const FC = 'Cash = (EBIT minus interest) times (1 minus the tax rate), plus the interest.';
    return [
      ...[3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 75, 99, 100].map((n) => e1('pv-years-' + n, 'D3', `=PV(${rd},${n},-D2)`, 'You counted the tax saving for a fixed number of years that the question does not give. The debt is kept for ever, so the saving never stops.', 'Divide the yearly tax saving by the interest rate.')),
      ...[5, 10, 20, 30].map((n) => e1('pv-times-years-' + n, 'D3', `=D2*${n}`, 'You multiplied the yearly saving by a number of years that the question does not give. The saving goes on for ever, and later savings are worth less today.', 'Divide the yearly tax saving by the interest rate.')),
      e1('pv-after-tax-rate', 'D3', `=D2/(${rd}*(1-${t}))`, 'You made an interest rate after tax and divided the saving by it. The tax saving is as safe as the interest, so it is divided by the full interest rate.', 'Divide the yearly tax saving by the interest rate as it is given.'),
      e1('pv-taxed', 'D3', `=D2*(1-${t})/${rd}`, 'You took tax off the tax saving. The saving already is money after tax.', 'Divide the yearly tax saving by the interest rate.'),
      e1('pv-less-year', 'D3', `=D2/${rd}/(1+${rd})`, 'You discounted one more year at the end. Dividing by the interest rate already gives the value today.', 'Divide the yearly tax saving by the interest rate, nothing more.'),
      e1('pv-due', 'D3', `=D2/${rd}*(1+${rd})`, 'You multiplied by 1 plus the interest rate, as if the first saving came today. It comes after one year.', 'Divide the yearly tax saving by the interest rate, nothing more.'),
      e1('pv-debt', 'D3', `=D1/${rd}`, 'You used the whole interest. Only the tax saved on the interest is a gain.', 'Divide the yearly tax saving by the interest rate.'),
      e1('pv-debt-left', 'D3', `=${D}*(1-${t})`, 'You took the debt after tax. The value of the tax savings is the tax rate itself times the debt.', 'Divide the yearly tax saving by the interest rate.'),
      e1('pv-one-plus-tax', 'D3', `=D2/(1+${t})`, 'You divided by 1 plus the tax rate. Money that comes later is brought back with the interest rate.', 'Divide the yearly tax saving by the interest rate.'),
      ...slots('sx', 'D2', (v) => `=${v.a}*${v.r}*${v.t}`, { a: [D, ['on-ebit', eb, 'You started from the EBIT. The debt saves tax on its interest, so the saving starts from the debt.', 'Use debt times interest rate times tax rate.'], ['debt-minus-ebit', `(${D}-${eb})`, 'You took the EBIT off the debt. Interest is paid on the whole debt.', 'Use debt times interest rate times tax rate.']],
        r: [rd, ['plus-one', `(1+${rd})`, 'You used 1 plus the interest rate, which is the debt with its interest. Only the interest saves tax.', 'Use debt times interest rate times tax rate.'], ['r-month', `${rd}/12`, 'You divided the interest rate by 12. The question asks for a whole year.', 'Use the full yearly interest rate.']],
        t: [t, ['t-left', `(1-${t})`, 'You multiplied by (1 minus the tax rate). That is what the interest costs after tax, not the tax saved.', 'Multiply the interest by the tax rate.'], ['t-plus', `(1+${t})`, 'You multiplied by 1 plus the tax rate.', 'Multiply the interest by the tax rate.']] }),
      e1('saving-tax-paid', 'D2', `=(${eb}-D1)*${t}`, 'You worked out the tax the firm still pays with the debt. The saving is how much less tax this is than without debt.', 'Tax saving = interest times tax rate.'),
      e1('saving-ni', 'D2', `=(${eb}-D1)*(1-${t})`, 'You worked out the profit after tax. The question asks how much tax the debt saves.', 'Tax saving = interest times tax rate.'),
      ...slots('cx', 'D5', (v) => `=(${eb}-${v.i})*${v.t}+${v.b}`, { i: ['D1', ['i-none', '0', 'You did not take the interest off before the tax. Interest lowers the tax bill.', FC], ['i-debt', D, 'You took off the whole debt. Each year only the interest is paid.', FC], ['i-saving', 'D2', 'You took the tax saving off the EBIT. It is the interest that is taken off before tax.', FC], ['i-added', '(-D1)', 'You added the interest to the EBIT before tax. Interest is a cost, so it is taken off.', FC]],
        t: [`(1-${t})`, ['tax-itself', t, 'You multiplied by the tax rate. That is the tax, not what is left for the owners.', FC], ['tax-plus', `(1+${t})`, 'You multiplied by 1 plus the tax rate. Tax takes money away.', FC], ['tax-none', '1', 'You forgot the tax.', FC]],
        b: ['D1', ['b-saving', 'D2', 'You added the tax saving back instead of the interest. The lenders get the whole interest.', FC], ['b-none', '0', 'You left out the lenders. They get the interest, and the question asks for shareholders and lenders together.', FC], ['b-debt', D, 'You added the whole debt. Each year the lenders get only the interest.', FC], ['b-at', `D1*(1-${t})`, 'You added the interest after tax. The lenders get the whole interest.', FC], ['b-twice', '2*D1', 'You added the interest twice.', FC]] }),
      e1('cash-minus-saving', 'D5', `=${eb}*(1-${t})-D2`, 'You subtracted the tax saving. Saving tax means more cash for the owners and lenders.', 'Add the tax saving to EBIT times (1 minus the tax rate).'),
      e1('cash-ebit-saving', 'D5', `=${eb}+D2`, 'You added the tax saving to the EBIT, but the firm still pays tax.', FC),
      e1('cash-all-taxed', 'D5', '=D1+D2', 'You added the interest and the tax saving. The profit of the shareholders is missing.', FC),
      e1('cash-ebit', 'D5', `=${eb}`, 'You gave the EBIT itself. The firm must first pay tax.', FC),
      e1('cash-ebit-minus-int', 'D5', `=${eb}-D1`, 'You stopped at the profit before tax. Tax must be taken off, and the interest goes to the lenders.', FC),
      { alt: { E1: `=${eb}*${t}`, E2: `=${eb}-D1`, E3: `=E2*${t}`, D2: '=E1-E3', D4: '=E2-E3', D5: '=D4+D1' }, names: { E1: 'Tax without debt: EBIT times the tax rate', E2: 'Profit before tax: EBIT minus the interest', E3: 'Tax with debt: profit before tax times the tax rate' },
        lib: [e1('turned', 'D2', '=E3-E1', 'Your saving has a minus sign. Interest makes the profit smaller, so the firm pays LESS tax with the debt. The saving is the tax without debt minus the tax with debt.', 'Tax without debt minus tax with debt.'), e1('only-one', 'D2', '=E3', 'You gave the tax the firm pays with the debt. The saving is the difference from the tax without debt.', 'Tax without debt minus tax with debt.')] },
      { alt: { E1: `=${eb}*(1-${t})`, D5: '=E1+D2' }, names: { E1: 'Profit after tax without debt: EBIT times (1 minus the tax rate)', D5: 'Cash to shareholders and lenders: the EBIT after tax plus the tax the interest saves. This gives the same as net income plus interest' },
        lib: [e1('add-pv', 'D5', '=E1+D3', 'You added the value today of all tax savings. The question asks for the cash of one year.', 'Add the tax saving of one year.')] },
    ];
  },
  'tax-vs-no-tax': (ex, d) => {
    const V = d.at(/Firm value/), ru = d.at(/Cost of equity today/), D = d.at(/New debt/), rd = d.at(/Cost of debt/), t = d.at(/Tax rate/);
    const FV = 'Firm value with taxes = firm value + tax rate times new debt.';
    const gap = (nm) => [`(${ru}-${rd})`, ['gap-turned', `(${rd}-${ru})`, 'You took the cost of equity off the cost of debt, so the extra return is negative. Debt makes shares riskier, so the return must go up.', 'Use the old cost of equity minus the cost of debt.'],
      ['gap-ru', ru, 'You multiplied by the whole cost of equity. The formula uses the gap between the cost of equity and the cost of debt.', 'Use the old cost of equity minus the cost of debt.'], ['gap-rd', rd, 'You multiplied by the cost of debt. The formula uses the gap between the cost of equity and the cost of debt.', 'Use the old cost of equity minus the cost of debt.'], ['gap-sum', `(${ru}+${rd})`, 'You added the two rates. The formula uses the difference.', 'Use the old cost of equity minus the cost of debt.']];
    const base = [ru, ['b-none', '0', 'You gave only the extra return for the debt.', 'Add the old cost of equity.'], ['b-rd', rd, 'You started from the cost of debt.', 'Start from the old cost of equity.']];
    const none = ['r-none', '1', 'You forgot to multiply the gap by debt divided by equity.', 'Multiply the gap by debt / equity.'];
    return [
      e1('a-shield', 'D1', `=${V}+${t}*${D}`, 'You added a tax saving. Part (a) is a world with no taxes, so there is no tax to save.', 'With no taxes the firm value stays the same.'),
      e1('a-taxed', 'D1', `=${V}*(1-${t})`, 'You took tax off the firm value. Part (a) is a world with no taxes.', 'With no taxes the firm value stays the same.'),
      e1('a-minus-interest', 'D1', `=${V}-${rd}*${D}`, 'You took a year of interest off the firm value. The interest goes to the lenders, who also own a part of the firm.', 'With no taxes the firm value stays the same.'),
      e1('a-eq-plus', 'D2', `=${V}+${D}`, 'You added the debt to get the equity. The lenders own a part of the firm, so the equity is what is left.', 'Equity = firm value minus the new debt.'),
      e1('a-eq-twice', 'D2', `=${V}-2*${D}`, 'You took the debt off twice.', 'Equity = firm value minus the new debt, once.'),
      e1('a-eq-shield', 'D2', `=${V}-${D}+${t}*${D}`, 'You added a tax saving. Part (a) is a world with no taxes.', 'Equity = firm value minus the new debt.'),
      ...slots('ax', 'D3', (v) => `=${v.b}+${v.g}*${v.r}`, { b: base, g: gap(), r: [`${D}/D2`, ['r-v', `${D}/${V}`, 'You divided the debt by the firm value. The formula needs debt divided by equity.', 'Divide the debt by the equity after the buy-back.'], ['r-turned', `D2/${D}`, 'You turned the ratio upside down: equity divided by debt.', 'Divide the debt by the equity.'], ['r-equity-share', `D2/${V}`, 'You used the equity as a part of the firm. The formula needs debt divided by equity.', 'Divide the debt by the equity after the buy-back.'], ['r-b-equity', `${D}/D5`, 'You used the equity of part (b), which has the tax saving in it.', 'Divide the debt by the equity of part (a).'], none] }),
      e1('a-scaled', 'D3', `=${ru}*${V}/D2`, 'You divided the old profit by the smaller equity, but forgot the interest that the lenders get first.', 'Old cost of equity + (old cost of equity minus cost of debt) times debt / equity.'),
      e1('b-plus-debt', 'D4', `=${V}+${D}`, 'You added the whole debt. The borrowed money is paid out for the shares. Only the tax saving stays.', FV),
      e1('b-minus-shield', 'D4', `=${V}-${t}*${D}`, 'You subtracted the tax saving. Saving tax makes the firm worth more.', FV),
      e1('b-debt-after-tax', 'D4', `=${V}+(1-${t})*${D}`, 'You added the debt times (1 minus the tax rate). The gain is the tax saved, so it is the tax rate itself times the debt.', FV),
      e1('b-taxed-plus', 'D4', `=${V}*(1-${t})+${t}*${D}`, 'You took tax off the firm value first. The value given is already what the firm is worth, so only the tax saving is added.', FV),
      e1('b-taxed-plus-debt', 'D4', `=(${V}+${D})*(1-${t})`, 'You added the debt and took tax off the total. The value given is already what the firm is worth, and only the tax saving is added.', FV),
      e1('b-interest', 'D4', `=${V}+${rd}*${D}`, 'You added a year of interest. What the firm gains is the tax saved on all future interest.', FV),
      e1('b-minus-debt', 'D4', `=${V}+${t}*${D}-${D}`, 'You already took the debt off. That gives the equity, not the value of the firm.', FV),
      e1('b-on-equity', 'D4', `=${V}+${t}*D2`, 'You worked out the tax saving on the equity. Only the debt saves tax.', FV),
      e1('b-shield-disc', 'D4', `=${V}+${t}*${rd}*${D}/(1+${rd})`, 'You counted the tax saving of one year only, discounted by one year. The saving comes every year for ever.', FV),
      e1('b-eq-after-tax-debt', 'D5', `=D4-${D}*(1-${t})`, 'You took off only the debt after tax. The lenders own the whole debt, and the tax saving is already in the firm value.', 'Equity = firm value with taxes minus the full new debt.'),
      e1('b-eq-taxed', 'D5', `=D2*(1-${t})`, 'You multiplied the equity of part (a) by (1 minus the tax rate). Debt saves tax, so the equity in (b) is higher than in (a).', 'Equity = firm value with taxes minus the new debt.'),
      e1('b-eq-all-taxed', 'D5', `=(D4-${D})*(1-${t})`, 'You took tax off the equity. The values are already after tax.', 'Equity = firm value with taxes minus the new debt.'),
      e1('b-eq-plus', 'D5', `=D4+${D}`, 'You added the debt. The equity is what is left when the lenders have their part.', 'Equity = firm value with taxes minus the new debt.'),
      e1('b-eq-interest', 'D5', `=D4-${D}-${rd}*${D}`, 'You also took a year of interest off. The value of the debt is the amount borrowed.', 'Equity = firm value with taxes minus the new debt.'),
      ...slots('bx', 'D6', (v) => `=${v.b}+${v.g}*${v.r}*${v.t}`, { b: base, g: gap(), r: [`${D}/D5`, ['r-a', `${D}/D2`, 'You used the equity of part (a), the world without taxes. With taxes the equity is higher, because the tax saving belongs to the shareholders.', 'Divide the debt by the equity of part (b).'], ['r-v', `${D}/D4`, 'You divided the debt by the firm value. The formula needs debt divided by equity.', 'Divide the debt by the equity of part (b).'], ['r-v0', `${D}/${V}`, 'You divided the debt by the old firm value. The formula needs debt divided by the new equity.', 'Divide the debt by the equity of part (b).'], ['r-turned', `D5/${D}`, 'You turned the ratio upside down: equity divided by debt.', 'Divide the debt by the equity.'], none],
        t: [`(1-${t})`, ['t-none', '1', 'You left out (1 minus the tax rate). With taxes the extra return for the debt is smaller.', 'Multiply the last part by (1 minus the tax rate).'], ['t-itself', t, 'You multiplied by the tax rate itself.', 'Multiply by (1 minus the tax rate).'], ['t-plus', `(1+${t})`, 'You used 1 plus the tax rate.', 'Multiply by (1 minus the tax rate).']] }),
      e1('b-wacc', 'D6', `=${ru}*D5/D4+${rd}*(1-${t})*${D}/D4`, 'You worked out an average cost of equity and debt. The question asks for the return the shareholders want.', 'Old cost of equity + gap times debt / equity times (1 minus the tax rate).'),
      { alt: { E1: `=${D}/D2`, E2: `=${ru}-${rd}`, D3: `=${ru}+E2*E1`, E3: `=${t}*${D}`, D4: `=${V}+E3`, E4: `=${D}/D5`, E5: `=E4*(1-${t})`, D6: `=${ru}+E2*E5` },
        names: { E1: 'Debt-equity ratio in (a): new debt divided by the equity of part (a)', E2: 'Gap: old cost of equity minus cost of debt', E3: 'Value today of the tax saving: tax rate times new debt', E4: 'Debt-equity ratio in (b): new debt divided by the equity of part (b)', E5: 'Debt-equity ratio in (b) after tax: the ratio times (1 minus the tax rate)' },
        lib: [e1('ra-v', 'E1', `=${D}/${V}`, 'You divided the debt by the firm value. The formula needs debt divided by equity.', 'Divide the debt by the equity of part (a).'), e1('rb-v', 'E4', `=${D}/D4`, 'You divided the debt by the firm value. The formula needs debt divided by equity.', 'Divide the debt by the equity of part (b).'),
          e1('g-turned', 'E2', `=${rd}-${ru}`, 'You turned the gap round, so it is negative. Debt makes shares riskier, so the return must go up.', 'Old cost of equity minus cost of debt.'), e1('g-tax', 'E2', `=${ru}-${rd}*(1-${t})`, 'You used the cost of debt after tax in the gap.', 'Use the cost of debt as it is given.'),
          e1('sh-year', 'E3', `=${t}*${rd}*${D}`, 'You counted the tax saving of one year only. The debt stays, so the saving comes every year.', 'Tax rate times new debt.'), e1('sh-left', 'E3', `=(1-${t})*${D}`, 'You multiplied the debt by (1 minus the tax rate). The gain is the tax saved.', 'Tax rate times new debt.'),
          e1('at-tax', 'E5', `=E4*${t}`, 'You multiplied by the tax rate itself.', 'Multiply by (1 minus the tax rate).')] },
      { alt: { E1: `=${V}*${ru}`, E2: `=${rd}*${D}`, E3: '=E1-E2', D3: '=E3/D2' }, names: { E1: 'Yearly profit of the firm: firm value times the cost of equity with no debt', E2: 'Yearly interest: new debt times cost of debt', E3: 'Profit left for the shareholders: yearly profit minus the interest' },
        lib: [e1('p-v', 'D3', `=E3/${V}`, 'You divided the profit of the shareholders by the whole firm value.', 'Divide by the equity after the buy-back.'), e1('p-int', 'D3', '=E1/D2', 'You did not take the interest off the profit.', 'Take the interest off first, then divide by the equity.')] },
    ];
  },
  'unlevered-value': (ex, d) => {
    if (d.has(/^EBIT/)) {
      const eb = d.at(/^EBIT/), t = d.at(/Tax rate/), ru = d.at(/Required return/);
      const FV = 'Divide the net income by the required return.';
      return [
        e1('tax-plus', 'D1', `=${eb}*(1+${t})`, 'You added the tax on top of the EBIT. Tax takes money away from the owners.', 'EBIT times (1 minus the tax rate).'),
        e1('tax-divided', 'D1', `=${eb}/(1-${t})`, 'You divided by (1 minus the tax rate), which makes the profit bigger. Tax takes a part of the EBIT away, so you multiply.', 'EBIT times (1 minus the tax rate).'),
        e1('tax-divided-plus', 'D1', `=${eb}/(1+${t})`, 'You divided by 1 plus the tax rate. The tax is a part of the EBIT itself.', 'EBIT times (1 minus the tax rate).'),
        e1('minus-rate', 'D1', `=${eb}-${t}`, 'You subtracted the tax rate itself. The tax in money is the tax rate times the EBIT.', 'EBIT times (1 minus the tax rate).'),
        e1('discounted-ni', 'D1', `=${eb}*(1-${t})/(1+${ru})`, 'You discounted the net income by one year. The question asks for the profit of the year itself.', 'EBIT times (1 minus the tax rate).'),
        e1('return-taxed', 'D2', `=D1/(${ru}*(1-${t}))`, 'You took tax off the required return. Shareholders ask for this return on money after tax, so it stays as it is.', FV),
        e1('return-minus-tax', 'D2', `=D1/(1-${ru})`, 'You divided by 1 minus the required return. A profit that comes every year for ever is divided by the return itself.', FV),
        e1('tax-over', 'D2', `=${eb}*${t}/${ru}`, 'You used the tax the firm pays. The owners get what is left after tax.', FV),
        ...[5, 15, 20, 25, 40, 50, 100].map((n) => e1('years-' + n, 'D2', `=PV(${ru},${n},-D1)`, 'You valued the profit for a fixed number of years that the question does not give. The profit goes on for ever.', FV)),
        { alt: { E1: `=${eb}*${t}`, D1: `=${eb}-E1` }, names: { E1: 'Tax: EBIT times the tax rate' }, lib: [e1('add-tax', 'D1', `=${eb}+E1`, 'You added the tax to the EBIT. Tax takes money away.', 'Subtract the tax from the EBIT.')] },
      ];
    }
    const E = d.at(/Equity value/), ru = d.at(/^WACC/), t = d.at(/Tax rate/);
    const F1 = 'Equity value times WACC.', F2 = 'Divide the EBIT without taxes by (1 minus the tax rate).';
    return [
      e1('disc-year', 'D1', `=${E}*${ru}/(1+${ru})`, 'You divided the yearly profit by 1 plus the WACC. That moves it one year back in time, but the question asks for the profit of a year, not its value today.', F1),
      e1('value-disc', 'D1', `=${E}/(1+${ru})`, 'You discounted the firm value by one year. The question asks which yearly profit gives this value.', F1),
      e1('value-minus', 'D1', `=${E}*(1-${ru})`, 'You took the return off the firm value. The yearly profit is the return times the value.', F1),
      e1('value-itself', 'D1', `=${E}`, 'You gave the firm value itself. The yearly profit is only a small part of it.', F1),
      e1('turned', 'D1', `=${ru}/${E}`, 'You divided the WACC by the value. The yearly profit is the value times the WACC.', F1),
      e1('wacc-whole', 'D1', `=${E}*${ru}*100`, 'You used the WACC as a whole number instead of a percentage.', F1),
      e1('taxed-a', 'D1', `=${E}*${ru}*(1-${t})`, 'You took tax off in part (a). Part (a) is a world without taxes.', F1),
      e1('grossed-a', 'D1', `=${E}*${ru}/(1-${t})`, 'You already used the tax rate in part (a). Part (a) is a world without taxes.', F1),
      e1('monthly', 'D1', `=${E}*${ru}/12`, 'You divided by 12, which gives the profit of a month. The WACC is per year, and so is the EBIT.', F1),
      e1('div-plus', 'D2', `=D1/(1+${t})`, 'You divided by 1 plus the tax rate. After tax, only (1 minus the tax rate) of the EBIT is left, so divide by that.', F2),
      e1('tax-only', 'D2', `=D1*${t}`, 'You worked out the tax on the old EBIT. The question asks for the EBIT that leaves enough after tax.', F2),
      e1('tax-amount', 'D2', `=D1/(1-${t})-D1`, 'You gave only the extra profit needed for the tax. The question asks for the whole EBIT.', F2),
      e1('gross-twice', 'D2', `=D1/(1-${t})^2`, 'You divided by (1 minus the tax rate) twice.', 'Divide only once.'),
      e1('minus-rate', 'D2', `=D1-${t}`, 'You subtracted the tax rate itself from an amount of money.', F2),
      e1('plus-rate', 'D2', `=D1+${t}`, 'You added the tax rate itself to an amount of money.', F2),
      e1('disc-b', 'D2', `=D1/(1-${t})/(1+${ru})`, 'You also divided by 1 plus the WACC. The question asks for the profit of a year, not its value today.', F2),
      e1('wacc-off', 'D2', `=D1/(1-${ru})`, 'You used the WACC where the tax rate belongs.', F2),
      { alt: { E1: `=1-${t}`, D2: '=D1/E1' }, names: { E1: 'Part that is left after tax: 1 minus the tax rate' }, lib: [e1('left-times', 'D2', '=D1*E1', 'You multiplied by the part that is left after tax. The EBIT with tax must be higher, so you divide.', F2)] },
    ];
  },
};
// ---- round 2: words read wrongly, home-made shortcuts, methods from another chapter (these come before the ones above) ----
const f1 = (...a) => ({ ...e1(...a), first: true, solo: true });
const more2 = {
  'beta': (ex, d, ref) => {
    const be = d.at(/Equity beta/), dO = d.at(/Old debt/), dN = d.at(/New debt/), t = d.at(/Tax rate/), rf = d.at(/Risk-free/), mrp = d.at(/Market risk premium/), rd = d.at(/Borrowing rate/), n = String(d.raw[dN]).trim();
    const FU = 'Divide the equity beta by 1 + (1 minus the tax rate) times the old ratio.', FL = 'Multiply the asset beta by 1 + (1 minus the tax rate) times the new ratio.', FC = 'Risk-free rate + new equity beta times market risk premium.', FW = 'Equity weight times cost of equity + debt weight times borrowing rate times (1 minus the tax rate).';
    const w = [`1/(1+${n})`, `${n}/(1+${n})`];
    return [
      f1('h9-part-weights-swapped', 'D4', `=${dN}/(1+${dN})`, 'You worked out the weight of the DEBT here. The equity is the 1 in the ratio, so it is 1 part of (1 plus the ratio).', 'Equity weight = 1 divided by (1 plus the new debt-equity ratio).'),
      e1('h9-part-old-ratio-eq', 'D4', `=1/(1+${dO})`, 'You used the old debt-equity ratio. The WACC is for the firm with the NEW amount of debt.', 'Equity weight = 1 divided by (1 plus the new debt-equity ratio).'),
      e1('h9-part-old-ratio-debt', 'D5', `=${dO}/(1+${dO})`, 'You used the old debt-equity ratio. The WACC is for the firm with the NEW amount of debt.', 'Debt weight = the new debt-equity ratio divided by (1 plus the new ratio).'),
      // the weights worked out by hand (typed ratio), and a wrong cost in the WACC
      f1('hand-kd-rf', 'D6', `=${w[0]}*D3+${w[1]}*${rf}*(1-${t})`, 'You used the risk-free rate as the cost of debt. A debt beta of zero is only used to work out the betas. The firm really pays its borrowing rate, which is higher.', 'Use the borrowing rate, times (1 minus the tax rate).'),
      f1('hand-kd-no-tax', 'D6', `=${w[0]}*D3+${w[1]}*${rd}`, 'You used the borrowing rate before tax. The firm saves tax on its interest, so the debt costs only the rate times (1 minus the tax rate).', 'Multiply the borrowing rate by (1 minus the tax rate).'),
      f1('hand-kd-t', 'D6', `=${w[0]}*D3+${w[1]}*${rd}*${t}`, 'You multiplied the borrowing rate by the tax rate. That is the tax saved, not the cost that is left.', 'Multiply the borrowing rate by (1 minus the tax rate).'),
      f1('hand-swapped', 'D6', `=${w[1]}*D3+${w[0]}*${rd}*(1-${t})`, 'You swapped the weights: the cost of equity got the debt weight and the cost of debt got the equity weight.', FW),
      { patch: 'wx-kd-risk-free', why: 'You used the risk-free rate as the cost of debt. A debt beta of zero is only used to work out the betas. The firm really pays its borrowing rate, which is higher.' },
      e1('beta-plus-change', 'D2', `=${be}+(1-${t})*(${dN}-${dO})`, 'You added the change in the debt to the beta. Debt does not add a fixed amount to a beta, it multiplies the beta of the business.', `First take the old debt out (asset beta). ${FL}`),
      e1('beta-plus-ratio', 'D2', `=${be}+(${dN}-${dO})`, 'You added the change in the debt-equity ratio to the beta. Debt does not add a fixed amount to a beta, it multiplies the beta of the business.', `First take the old debt out (asset beta). ${FL}`),
      e1('asset-plus-debt', 'D2', `=D1+(1-${t})*${dN}`, 'You added the debt part to the asset beta. The 1 in the bracket stands for the business, and the whole bracket is multiplied by the asset beta.', FL),
      e1('beta-one-plus-only', 'D2', `=1+(1-${t})*${dN}`, 'You gave only the factor for the debt. It says how many times bigger the beta gets, so it must still be multiplied by the asset beta.', FL),
      e1('asset-by-factor-only', 'D1', `=1+(1-${t})*${dO}`, 'You gave only the factor for the old debt. The equity beta must still be divided by it.', FU),
      e1('asset-equity-share', 'D1', `=${be}*(1-(1-${t})*${dO})`, 'You took the debt part off with 1 minus the ratio. Debt was put in by multiplying with a factor, so it is taken out by dividing by the same factor.', FU),
      e1('asset-after-tax-beta', 'D1', `=${be}*(1-${t})`, 'You took the tax off the beta itself. A beta is a measure of risk, and tax is not paid on it. The tax only makes the debt count for less.', FU),
      e1('asset-over-both', 'D1', `=${be}/(1+(1-${t})*${dN})*(1+(1-${t})*${dO})`, 'You used the two debt ratios the wrong way round and in one step. The asset beta has no debt in it at all, so only the old debt is taken out.', FU),
      e1('capm-plus-one', 'D3', `=(1+${rf})*D2*${mrp}`, 'You made the premium grow with the risk-free rate. In the CAPM the risk-free rate is added, it does not multiply.', FC),
      e1('capm-beta-times-rf', 'D3', `=D2*${rf}+${mrp}`, 'You multiplied the beta by the risk-free rate. A safe investment earns the risk-free rate without any risk, so the beta belongs to the market risk premium.', FC),
      e1('capm-old-plus-kd', 'D3', `=${rf}+${be}*${mrp}+${rd}`, 'You added the borrowing rate to the old cost of equity. The extra risk of the debt is already counted when you use the new equity beta.', FC),
      e1('capm-beta-sum', 'D3', `=${rf}+(D1+D2)*${mrp}`, 'You added the asset beta and the equity beta. The equity beta already has the business risk in it.', FC),
      e1('wacc-asset-capm', 'D6', `=${rf}+D1*${mrp}`, 'You gave the return for a firm with no debt. The tax saved on interest makes the WACC of a firm with debt lower than that.', FW),
      e1('wacc-kd-capm', 'D6', `=D4*D3+D5*(${rf}+0.5*${mrp})*(1-${t})`, 'You worked out the cost of debt with a beta that is not in the question. The question gives the borrowing rate itself.', FW),
      e1('wacc-times-de', 'D6', `=D3+${dN}*${rd}*(1-${t})`, 'You added the debt-equity ratio times the cost of debt to the cost of equity. In an average, the weights must add up to 1.', FW),
      e1('wacc-change', 'D6', `=D3-(1-${t})*${rd}`, 'You took the cost of debt off the cost of equity. The WACC is an average of the two, each with its weight.', FW),
    ];
  },
  'break-even-ebit': (ex, d) => {
    const N = d.at(/Shares outstanding/), P = d.at(/Share price/), B = d.at(/New debt/), rd = d.at(/Interest rate/), E = d.at(/Expected EBIT/);
    const F0 = 'Divide the expected EBIT by the shares outstanding.', F5 = '(Expected EBIT minus interest) divided by the shares that are left.', FB = 'Break-even EBIT = interest times all shares, divided by the shares bought back.';
    return [
      e1('eps0-price', 'D1', `=${E}/(${N}*${P})`, 'You divided the profit by the value of all the shares. That gives a return in percent. Earnings per share is profit divided by the NUMBER of shares.', F0),
      e1('eps0-over-price', 'D1', `=${E}/${P}`, 'You divided the profit by the share price. Earnings per share is profit divided by the number of shares.', F0),
      e1('eps0-turned', 'D1', `=${N}/${E}`, 'You divided the wrong way round: shares by profit. Per share means that you divide by the shares.', F0),
      e1('eps1-interest-per-share', 'D5', '=D1-D4/D3', 'You took the interest for each share off the EPS of the plan without debt. That EPS is spread over all the old shares, but after the buyback the whole EBIT is spread over fewer shares.', F5),
      e1('eps1-interest-all-shares', 'D5', `=${E}/D3-D4/${N}`, 'You spread the EBIT over the shares that are left, but the interest over all the old shares. Both belong to the same plan, so use the same number of shares.', F5),
      e1('eps1-after-principal', 'D5', `=(${E}-${B}*(1+${rd}))/D3`, 'You took off the loan together with its interest. The loan stays in the firm for many years, and out of one year of profit only the interest is paid.', F5),
      e1('eps1-by-rate', 'D5', `=${E}*(1-${rd})/D3`, 'You took the interest rate off the EBIT, as if it was a tax. Interest is a percentage of the borrowed money, not of the profit.', F5),
      e1('eps1-scaled-price', 'D5', `=(${E}-D4)/D2`, 'You divided by the shares that were bought back. These shares are gone. The profit is shared by the shares that are left.', F5),
      e1('eps1-debt-invested', 'D5', `=(${E}+${rd}*${B})/D3`, 'You counted the interest as income, as if the firm lent out the money. The firm borrows it, so interest is a cost.', F5),
      e1('eps1-old-minus', 'D5', `=D1-${rd}`, 'You took the interest rate off the EPS. A percentage cannot be subtracted from an amount of money for each share.', F5),
      e1('left-by-interest', 'D3', `=${N}-D4/${P}`, 'You bought shares back with the yearly interest. The interest goes to the lenders. The shares are bought with the borrowed money.', 'Shares left = shares outstanding minus (new debt / share price).'),
      e1('left-share-of-ebit', 'D3', `=${N}*(1-${B}/${E})`, 'You compared the loan with the EBIT to see how many shares are left. The loan buys shares at their price, so compare it with the value of the shares.', 'Shares left = shares outstanding minus (new debt / share price).'),
      e1('be-half-way', 'D6', `=(${E}+D4)/2`, 'You took the middle between the expected EBIT and the interest. The two plans are not equal in the middle, but where their formulas for EPS give the same number.', FB),
      e1('be-scaled-eps', 'D6', `=${E}*D1/D5`, 'You scaled the expected EBIT with the two EPS numbers. The EPS with debt does not move in step with the EBIT, because the interest stays the same.', FB),
      e1('be-interest-plus-eps', 'D6', `=D4+D1*${N}`, 'You added the interest to the profit of the plan without debt. That keeps the profit after interest the same, but the debt plan has fewer shares, so the EPS is not the same.', FB),
      e1('be-rate-times-price', 'D6', `=${rd}*${P}`, 'You stopped at the interest saved on one share: interest rate times share price. That is the EPS at the break-even point, not the EBIT.', 'Multiply it by all the shares outstanding.'),
      e1('be-interest-over-gap', 'D6', '=D4/(D5-D1)', 'You divided the interest by the gap between the two EPS numbers. Those two EPS belong to the expected EBIT only, so they do not tell where the plans are equal.', FB),
      e1('be-debt-over-price', 'D6', `=${B}/${P}*D1`, 'You gave the profit that belongs to the bought-back shares at the expected EBIT. The break-even point must hold without knowing the expected EBIT.', FB),
      e1('be-with-expected', 'D6', `=${E}*D4/(${E}-D4)`, 'You used the expected EBIT in the break-even formula. The break-even EBIT is the unknown here. It depends only on the interest and on the numbers of shares.', FB),
    ];
  },
  'homemade': (ex, d) => {
    const V = d.at(/Value of unlevered/), E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), r = d.at(/Interest rate/), eb = d.at(/EBIT/), X = d.at(/Investor's holding/);
    const F2 = 'Net income (EBIT minus the interest of the firm) times the holding divided by the equity.', F3 = 'Divide the investor\'s yearly cash by the holding.', F4 = 'Borrow the holding times debt divided by equity.', F9 = 'Divide the EBIT by the value of the unlevered firm.';
    const loan = 'You divided by all the money, also the money that was borrowed. The return in part (a) is measured on the investor\'s own money only, which is the holding.';
    const own = 'The interest you took off is worked out from the money in the shares. Interest is paid on borrowed money: the firm pays it on its debt, and the investor has borrowed nothing in part (a).';
    return [
      f1('ret-own-and-borrowed', 'D3', '=D2/D5', loan, F3), { patch: 'net-income-over-debt-plus-equity', why: loan },
      { patch: 'interest-on-equity', why: own }, { patch: 'hx-interest-equity', why: own, fix: 'First take interest rate times the debt of the firm off the EBIT. Then take the investor\'s part of what is left.' },
      ...[1, 2, 3, 4].flatMap((k) => { const w = 'You typed the investor\'s part of the shares by hand, as a rounded number. The part is not exactly that number, so every result that uses it is a little off.', x = 'Let the sheet work out the part: the holding divided by the equity of the levered firm. Do not round it.'; return [e1(`cash-rounded-share-${k}`, 'D2', `=D1*ROUND(${X}/${E},${k})`, w, x)]; }),
      { alt: { E1: `=${X}/${E}`, F1: `=${eb}*E1`, F2: `=${r}*${D}*E1`, D2: '=F1-F2' }, names: { E1: 'Part of the shares the investor owns: the holding divided by the equity of the levered firm', F1: 'The investor\'s part of the EBIT', F2: 'The investor\'s part of the interest that the firm pays on its debt' },
        lib: [...[1, 2, 3, 4].map((k) => e1(`part-rounded-${k}`, 'E1', `=ROUND(${X}/${E},${k})`, 'You typed the investor\'s part of the shares as a rounded number. It is not exactly that number, so every result that uses it is a little off.', 'Let the sheet work out the part: the holding divided by the equity of the levered firm. Do not round it.')),
          e1('part-own-interest', 'F2', `=${r}*${X}`, 'You charged interest on the investor\'s own holding. The investor has not borrowed anything in part (a), so there is no such interest. What is missing is the interest that the firm pays on its debt: the investor carries a part of it.', 'Take off the investor\'s part of the firm\'s interest: interest rate times debt times the part of the shares.'),
          e1('part-whole-interest', 'F2', `=${r}*${D}`, 'You took off the interest of the whole firm from the investor\'s part of the EBIT. The investor carries only the same part of the interest.', 'Multiply the interest of the firm by the part of the shares too.'),
          e1('part-loan-interest', 'F2', `=${r}*${D}*${X}/${V}`, 'You took the investor\'s part of the interest with the value of the firm without debt. The investor owns shares of the levered firm.', 'Use the holding divided by the equity of the levered firm.')] },
      { drop: 'coe-homemade-position' },
      e1('cash-coe-homemade', 'D2', `=${X}*${eb}/(${E}+${D})`, 'You gave the investor a part of the EBIT for the whole firm, debt included, and left the interest out. The shares get what is left after the interest, and that belongs to the equity only.', F2),
      e1('cash-interest-saved', 'D2', `=(${eb}+${r}*${D})*${X}/${E}`, 'You added the interest to the EBIT. The interest goes to the lenders, so it makes the profit of the shareholders smaller.', F2),
      e1('cash-rate-off', 'D2', `=${eb}*(1-${r})*${X}/${E}`, 'You took the interest rate off the EBIT like a tax. Interest is a percentage of the debt, not of the profit.', F2),
      e1('cash-by-debt-share', 'D2', `=D1*${X}/(${E}+${D})`, 'You divided the holding by equity plus debt. The investor owns a part of the shares, and all the profit after interest belongs to the shares.', F2),
      e1('cash-after-loan', 'D2', `=D1*${X}/${E}-${r}*${X}*${D}/${E}`, 'You took the interest on the private loan off in part (a). That loan only exists in part (b).', F2),
      e1('ret-coe-average', 'D3', `=(${eb}/${V}+${r})/2`, 'You took the average of the firm\'s return and the interest rate. The return of the investor is the cash divided by the money in the shares.', F3),
      e1('ret-gap', 'D3', `=${eb}/${V}-${r}`, 'You took the interest rate off the return of the firm. The shareholders pay interest only on the debt, not on their own money, so the return is not found like this.', F3),
      e1('ret-over-loan', 'D3', '=D2/D4', 'You divided the cash by the private loan of part (b). The return in part (a) is measured on the money in the shares.', F3),
      e1('loan-by-ebit', 'D4', `=D2/(${eb}/${V})`, 'You found how much money in the unlevered firm earns the same cash. That is all the money, before any interest, and not the loan.', F4),
      e1('loan-part-of-gap', 'D4', `=${X}*(${V}-${E})/${V}`, 'You used the debt as a part of the whole firm. The investor needs the same debt for each unit of own money as the firm has for each unit of equity.', F4),
      e1('loan-diff-debt', 'D4', `=${D}-${E}`, 'You took the equity off the debt of the firm. The investor only copies a small part of the firm: the holding times debt divided by equity.', F4),
      e1('loan-debt-minus', 'D4', `=${D}*${X}/${V}`, 'You took the investor\'s part of the debt with the value of the firm without debt. The part must be the holding divided by the equity of the levered firm.', F4),
      e1('coe-with-rate', 'D9', `=${eb}/${V}+${r}`, 'You added the interest rate to the return. The firm without debt pays no interest, so its shareholders get exactly the EBIT.', F9),
      e1('coe-ebit-holding', 'D9', `=${eb}/${X}`, 'You divided the EBIT of the whole firm by the investor\'s holding. The whole profit must be compared with the whole value of the firm.', F9),
      e1('coe-by-levered-value', 'D9', `=(${eb}-${r}*${D})/(${E}+${D})`, 'Your number is a return after interest, measured on all the money, also the borrowed money. The firm without debt pays no interest, so all of the EBIT belongs to its shareholders.', F9),
    ];
  },
  'mm2-no-tax': (ex, d) => {
    const w = d.at(/WACC/), rd = d.at(/Borrowing/), a = d.at(/Debt share now/), b = d.at(/Debt share later/);
    const FR = 'WACC + (WACC minus borrowing rate) times debt share divided by equity share.', FW = 'Equity share times the new cost of equity + debt share times borrowing rate.';
    return [
      e1('h9-ratio-change', 'D2', `=${b}-${a}`, 'You used only the change in the debt share. The formula needs all the debt of the firm after the change, divided by the equity.', 'Divide the later debt share by (1 minus the later debt share).'),
      e1('h9-ratio-mixed-eq', 'D2', `=${b}/(1-${a})`, 'You divided the later debt share by the equity share of now. After the change the equity share is smaller too.', 'Divide the later debt share by (1 minus the later debt share).'),
      e1('h9-ratio-mixed-debt', 'D2', `=${a}/(1-${b})`, 'You divided the debt share of now by the later equity share. Both shares must be from after the change.', 'Divide the later debt share by (1 minus the later debt share).'),
      e1('h9-ratio-now-plus', 'D1', `=${a}/(1+${a})`, 'You divided by 1 PLUS the debt share. The debt share is a part of the whole firm, so the equity share is 1 MINUS the debt share.', 'Divide the debt share by (1 minus the debt share).'),
      e1('now-plain-gap', 'D3', `=${w}+${a}*${rd}`, 'You added the debt share times the borrowing rate to the WACC. That part belongs to the lenders. The shareholders get the gap between WACC and borrowing rate, for each unit of debt per unit of equity.', FR),
      e1('now-over-equity', 'D3', `=${w}/(1-${a})`, 'You divided the WACC by the equity share, as if the debt cost nothing. The lenders must be paid first.', FR),
      e1('now-twice-average', 'D3', `=2*${w}-${rd}`, 'You treated the WACC as the plain middle of the two costs. It is an average with weights: the equity share and the debt share.', FR),
      e1('now-capm', 'D3', `=${rd}+${a}*(${w}-${rd})`, 'You used the formula like the CAPM, with the debt share as a beta and the borrowing rate as the safe rate. Here the start is the WACC, and the gap is multiplied by debt divided by equity.', FR),
      e1('now-minus', 'D3', `=${w}-(${w}-${rd})*D1`, 'You took the extra return off. Debt makes the shares riskier, so the shareholders want more, not less.', FR),
      e1('later-over-equity', 'D4', `=${w}/(1-${b})`, 'You divided the WACC by the equity share, as if the debt cost nothing. The lenders must be paid first.', FR),
      e1('later-ke-plus-share', 'D4', `=D3+(${b}-${a})`, 'You added the rise in the debt share to the cost of equity. These are two different kinds of percent: a share of the money and a yearly return.', FR),
      e1('later-same', 'D4', '=D3', 'Your number still uses debt divided by equity from the debt share NOW. This part is about the firm after it has taken more debt. Then the shares are riskier, so the shareholders want a higher return.', 'First work out debt divided by equity again, with the later debt share. Then use it in the cost of equity.'),
      e1('later-same-gap', 'D4', `=D3*(1-${a})/(1-${b})`, 'You divided the old equity part by the new equity share. That leaves out that the bigger debt also takes a bigger part of the return.', FR),
      e1('later-minus', 'D4', `=${w}-(${w}-${rd})*D2`, 'You took the extra return off. Debt makes the shares riskier, so the shareholders want more, not less.', FR),
      e1('later-de-diff', 'D4', `=${w}+(${w}-${rd})*(D2-D1)`, 'You used only the change in debt divided by equity, but started from the WACC. The WACC has no debt effect in it, so the full new ratio counts.', FR),
      e1('later-share-diff', 'D4', `=${w}+(${w}-${rd})*(${b}-${a})/(1-(${b}-${a}))`, 'You made a ratio from the change in the debt share. The formula needs the full debt share after the change, divided by the equity share after the change.', FR),
      e1('later-avg-de', 'D4', `=${w}+(${w}-${rd})*(D1+D2)/2`, 'You used the average of the old and the new debt-equity ratio. After the change only the new ratio is true.', FR),
      e1('wacc-old-both', 'D5', `=(1-${a})*D3+${b}*${rd}`, 'You mixed the two situations: the equity part is from today, the debt part from later. The two shares must add up to 1.', FW),
      e1('wacc-ke-plus-kd', 'D5', `=(D4+${rd})/2`, 'You took a plain average of the two costs. Most of the money comes from one of them, so each cost needs its share as a weight.', FW),
      e1('wacc-is-ke', 'D5', '=D4', 'You gave the cost of equity. The WACC is the average of what shareholders and lenders get.', FW),
      e1('wacc-change-avg', 'D5', '=(D3+D4)/2', 'You took the average of the two costs of equity. The WACC is an average over the shareholders and the lenders, not over two points in time.', FW),
      e1('wacc-de-weights', 'D5', `=D4+D2*${rd}`, 'You weighted the borrowing rate with debt divided by equity and the cost of equity with 1. In an average the weights must add up to 1.', FW),
    ];
  },
  'mm2-tax': (ex, d) => {
    const de = d.at(/^Debt-equity ratio$/), W = d.at(/^WACC$/), rd = d.at(/^Pre-tax cost of debt$/), t = d.at(/^Tax rate$/), d2 = d.at(/^New debt-equity ratio$/);
    const FE = '(WACC minus debt share times after-tax cost of debt) divided by the equity share.', FU = '(Cost of equity + cost of debt times ratio after tax) / (1 + ratio after tax).', FN = 'Cost of equity with no debt plus (it minus cost of debt) times the new ratio times (1 minus the tax rate).';
    return [
      e1('h9-part-kd-no-tax', 'D3', `=${rd}`, 'You used the cost of debt before tax. Interest lowers the tax bill, so in the WACC the cost of debt must be after tax.', 'Multiply the cost of debt by (1 minus the tax rate).'),
      e1('h9-part-de-no-tax', 'D5', `=${de}`, 'You used the debt-equity ratio without the tax. With corporate tax a part of the debt effect is carried by the tax office, so the ratio is multiplied by what is left after tax.', 'Multiply the debt-equity ratio by (1 minus the tax rate).'),
      e1('h9-part-ev-is-de', 'D1', `=${de}`, 'You used the debt-equity ratio as the equity share. The ratio compares debt with equity. The share says how big equity is in the WHOLE firm.', 'Equity share = 1 divided by (1 plus the debt-equity ratio).'),
      e1('h9-part-ev-one-minus', 'D1', `=1-${de}`, 'You took the debt-equity ratio off 1, as if the ratio was the share of debt. The ratio compares debt with equity, not with the whole firm.', 'Equity share = 1 divided by (1 plus the debt-equity ratio).'),
      e1('re-mm-wacc', 'D4', `=${W}+(${W}-${rd})*${de}*(1-${t})`, 'You put the WACC into the formula for the cost of equity, in the place of the cost of equity with no debt. With taxes these two are not the same: the WACC is lower, because it has the tax saving in it.', FE),
      e1('re-mm-wacc-no-tax', 'D4', `=${W}+(${W}-${rd})*${de}`, 'You used the formula of a world without taxes, where the WACC does not change with debt. Here the WACC is worked out with the cost of debt after tax.', FE),
      e1('re-double', 'D4', `=2*${W}-${rd}*(1-${t})`, 'You treated the WACC as the plain middle of the two costs. That is only true when debt and equity are equally big.', FE),
      e1('re-tax-on-equity', 'D4', `=(${W}-D2*D3)/(D1*(1-${t}))`, 'You also divided by (1 minus the tax rate). Only interest lowers the tax bill. The return of the shareholders is not touched by it.', FE),
      e1('re-wacc-taxed', 'D4', `=(${W}*(1-${t})-D2*D3)/D1`, 'You took tax off the WACC. The WACC already is an after-tax number.', FE),
      e1('re-debt-minus-share', 'D4', `=${W}/D1`, 'You divided the WACC by the equity share, as if the debt cost nothing. First take off the part that goes to the lenders.', FE),
      e1('ru-simple-de', 'D6', `=D4/(1+${de})`, 'Your number is only the equity part of the WACC: the cost of equity times the equity share. That treats the debt as free money and leaves out the tax.', FU),
      e1('ru-like-beta', 'D6', '=D4/(1+D5)', 'You used the formula for taking debt out of a beta. For a return the cost of debt must be added on top first, because lenders also want a return.', FU),
      e1('ru-minus-kd', 'D6', `=D4-${rd}*${de}`, 'You subtracted the cost of debt times the ratio. The debt effect is a gap between two returns, and it must be solved for with the whole formula.', FU),
      e1('ru-pre-tax-weights', 'D6', `=D1*D4+D2*${rd}`, 'You took the average of the two costs with the cost of debt before tax. That would be right in a world without taxes. With taxes a part of the debt is paid by the tax office, so the debt weighs less.', FU),
      e1('new-from-wacc-solve', 'D7', `=(${W}-${d2}/(1+${d2})*D3)/D1`, 'You kept the old WACC and also divided by the old equity share. With taxes the WACC changes with debt, and the weights must be the new ones.', FN),
      e1('new-re-scaled-factor', 'D7', `=D4*(1+${d2}*(1-${t}))/(1+D5)`, 'You used the formula for betas on a return: out with the old debt, in with the new debt. That leaves out the cost of the debt itself.', FN),
      e1('new-times-factor', 'D7', `=D6*(1+${d2}*(1-${t}))`, 'You multiplied the return with no debt by a factor, as for a beta. The formula for a return also takes the cost of debt off in the gap.', FN),
      Math.abs(+d.raw[d2] - parseFloat(d.raw[t]) / 100) > 1e-9 && e1('new-re-plus-tax', 'D7', `=D6+(D6-${rd})*(${d2}-${t})`, 'You took the tax rate off the ratio. The ratio is multiplied by (1 minus the tax rate).', FN),
      e1('new-average', 'D7', '=(D4+D6)/2', 'You took the average of two costs of equity you already had. With more debt than now, the cost of equity must be higher than both.', FN),
      e1('new-turned-gap', 'D7', `=D6+(${rd}-D6)*${d2}*(1-${t})`, 'You turned the gap round, so more debt made the return lower. More debt makes the shares riskier, so the return goes up.', FN),
      e1('new-brackets', 'D7', `=D6+D6-${rd}*${d2}*(1-${t})`, 'The brackets round the gap are missing, so only the cost of debt is multiplied by the ratio.', 'Put the cost of equity with no debt minus the cost of debt in brackets.'),
    ];
  },
  'recapitalisation': (ex, d) => {
    const eb = d.at(/EBIT/), t = d.at(/Tax rate/), ru = d.at(/Required return/), B = d.at(/New debt/), rd = d.at(/Interest rate on debt/);
    const FU = 'EBIT times (1 minus the tax rate), divided by the required return.', FV = 'Value with debt = value with no debt + tax rate times debt.', FQ = 'Equity = value with debt minus the new debt.', FK = 'Old return + (old return minus interest rate) times debt / equity times (1 minus the tax rate).', FW = 'Equity weight times cost of equity + debt weight times interest rate after tax.';
    return [
      e1('h9-profit-not-taxed', 'D1', `=${eb}`, 'You did not take the tax off the EBIT. The owners only get the profit that is left after the corporate tax.', 'Multiply the EBIT by (1 minus the tax rate).'),
      e1('h9-part-debt-over-equity', 'D7', `=${B}/D4`, 'You divided the debt by the equity. The weight is the part of the WHOLE firm, so divide by the value of the firm with debt.', 'Debt weight = debt divided by the value with debt.'),
      e1('h9-part-equity-old-value', 'D6', `=D4/D2`, 'You divided by the value of the firm without debt. The weights belong to the firm as it is now, so divide by the value with debt.', 'Equity weight = equity divided by the value with debt.'),
      e1('h9-part-debt-old-value', 'D7', `=${B}/D2`, 'You divided by the value of the firm without debt. The weights belong to the firm as it is now, so divide by the value with debt.', 'Debt weight = debt divided by the value with debt.'),
      e1('vu-rd', 'D2', `=D1/${rd}`, 'You divided the profit by the interest rate on the debt. The profit of the firm is risky, so it is valued with the return the shareholders want.', FU),
      e1('vu-average-rate', 'D2', `=D1/((${ru}+${rd})/2)`, 'You divided by the average of the two rates. Before the change there is no debt, so only the required return of the shareholders counts.', FU),
      e1('vu-taxed-rate', 'D2', `=D1/(${ru}*(1-${t}))`, 'You took tax off the required return too. The return is asked for on money after tax, so the tax is taken off the profit only.', FU),
      e1('vu-growth', 'D2', `=D1/(${ru}-${rd})`, 'You used the formula for a growing profit, with the interest rate as the growth. The profit stays the same every year.', FU),
      e1('vu-next-year', 'D2', `=D1*(1+${ru})/${ru}`, 'You let the profit grow one year before you valued it. The first profit comes in one year, just as the formula wants it.', FU),
      e1('vl-over-lower', 'D3', `=D1/${ru}*(1+${t})`, 'You made the whole firm value bigger by the tax rate. Only the debt saves tax, so the gain is the tax rate times the debt.', FV),
      e1('vl-wacc-guess', 'D3', '=D2', 'You kept the value from before. That is only true in a world without taxes. Here the interest lowers the tax bill, and this makes the firm worth more.', FV),
      e1('vl-equity-saved', 'D3', `=D2+${t}*(D2-${B})`, 'You worked out the tax saving on the equity. Dividends do not lower the tax bill, only interest on the debt does.', FV),
      e1('vl-interest-saved', 'D3', `=D2+${t}*${eb}`, 'You added the whole tax bill of a year. Debt saves only the tax on the interest, but it does so every year.', FV),
      e1('eq-old-less', 'D4', `=D2-${B}*(1+${rd})`, 'You took the debt with a year of interest off the old value. The debt is worth the amount borrowed, and the tax saving belongs in the firm value.', FQ),
      e1('eq-only-shield', 'D4', '=D3-D2', 'You took the old value off the new value. That gives the tax saving, not the value of the shares.', FQ),
      e1('ke-over-equity-simple', 'D5', `=${ru}*D2/D4`, 'You scaled the old return with old value divided by new equity. That gives all the profit to the shareholders and forgets that the lenders get interest first.', FK),
      e1('ke-plus-rd', 'D5', `=${ru}+${rd}*${B}/D4*(1-${t})`, 'You added the interest rate times debt / equity. The debt also earns the old return for the shareholders, so the gap between the two rates counts.', FK),
      e1('ke-sum', 'D5', `=${ru}+${rd}`, 'You added the interest rate to the old return. How much more the shareholders want depends on how much debt there is for each unit of equity.', FK),
      e1('ke-minus', 'D5', `=${ru}-(${ru}-${rd})*${B}/D4*(1-${t})`, 'You took the extra return off. Debt makes the shares riskier, so the shareholders want more.', FK),
      e1('wacc-new-old', 'D8', `=(${ru}+D5)/2`, 'You took the average of the old and the new cost of equity. The WACC is the average of what the shareholders and the lenders get.', FW),
      e1('wacc-tax-all', 'D8', `=(D6*D5+D7*${rd})*(1-${t})`, 'You took tax off the whole average. Only the interest lowers the tax bill, so only the debt part gets (1 minus the tax rate).', FW),
      e1('wacc-times-share', 'D8', `=${ru}*(1-D7)`, 'You took the whole debt share off the old return, as if debt cost nothing. Debt only saves the tax on it.', FW),
    ];
  },
  'tax-shield': (ex, d) => {
    const eb = d.at(/EBIT/), t = d.at(/Tax rate/), D = d.at(/Debt/), rd = d.at(/Interest rate/);
    const FS = 'Interest (debt times interest rate) times the tax rate.', FP = 'Divide the yearly tax saving by the interest rate.', FC = 'Cash = (EBIT minus interest) times (1 minus the tax rate), plus the interest.';
    return [
      e1('h9-part-no-int-deduct', 'D4', `=${eb}*(1-${t})`, 'You taxed the whole EBIT. The interest is paid before the tax is worked out, so it must come off the EBIT first. Only what is left is taxed.', 'Take the interest off the EBIT first. Then keep (1 minus the tax rate) of the rest.'),
      e1('h9-part-no-tax', 'D4', `=${eb}-D1`, 'You did not take the tax off. The shareholders only get what is left of the profit after tax.', 'Multiply the profit after interest by (1 minus the tax rate).'),
      e1('h9-part-tax-itself', 'D4', `=(${eb}-D1)*${t}`, 'You multiplied by the tax rate. That is the tax itself, not what is left for the shareholders.', 'Multiply the profit after interest by (1 minus the tax rate).'),
      e1('h9-part-int-taxed', 'D4', `=${eb}-D1*(1-${t})`, 'You took only the interest after tax off the EBIT, and the EBIT itself is not taxed. First take the whole interest off, then tax everything that is left.', 'Multiply the profit after interest by (1 minus the tax rate).'),
      e1('h9-part-debt-off', 'D4', `=(${eb}-${D}*(${rd}*${t}))*(1-${t})`, 'You took only the tax saving off the EBIT. The firm pays the whole interest, so the whole interest comes off before tax.', 'Take the interest off the EBIT first. Then keep (1 minus the tax rate) of the rest.'),
      { patch: 'saving-on-ebit', why: 'You gave the tax on the whole EBIT. That is the tax a firm without debt pays. The saving comes only from the interest: with debt, the interest is taken off the profit before the tax is worked out.', fix: 'Yearly tax saving = interest × tax rate. (This is the same as the tax without debt minus the tax with debt.)' },
      f1('cash-plus-pv', 'D5', `=${eb}*(1-${t})+D3`, 'You added the value today of ALL future tax savings. The question asks for the cash of one year, so only the tax saving of one year belongs here.', 'Profit after tax without debt plus the yearly tax saving, or: (EBIT minus interest) times (1 minus the tax rate), plus the interest.'),
      f1('cash-plus-pv-net', 'D5', '=D4+D3', 'You added the value today of all future tax savings to the net income of one year. The question asks for the cash of one year: the shareholders get the net income, and the lenders get the interest.', FC),
      e1('cash-net-plus-saving', 'D5', '=D4+D2', 'You added the tax saving to the net income. The tax saving is already in the net income. What is missing is the interest, which goes to the lenders.', FC),
      e1('cash-taxed-interest', 'D5', `=D4+D1*(1-${t})`, 'You took tax off the interest that the lenders get. The question asks for the cash the firm pays out, and it pays the full interest.', FC),
      e1('cash-ebit-minus-saving', 'D5', `=${eb}-D2`, 'You took the tax saving off the EBIT. What goes to the tax office is the tax, not the saving. The saving stays with the owners.', FC),
      e1('cash-ebit-minus-tax0', 'D5', `=${eb}-${eb}*${t}-D1`, 'You took the interest off after the tax and did not count it as cash for the lenders. That leaves out both the tax saving and the money of the lenders.', FC),
      e1('cash-ebit-plus', 'D5', `=${eb}+D2`, 'You added the tax saving to the EBIT. The firm still pays tax on the rest of its profit.', FC),
      e1('cash-pay-debt', 'D5', `=D4+D1+${D}`, 'You also counted the debt itself as a payment. The debt stays for ever, so each year the lenders get only the interest.', FC),
      e1('saving-debt', 'D2', `=${D}*${t}`, 'You multiplied the whole debt by the tax rate. The firm can only take the yearly interest off its profit, not the debt. (Your number is the value today of all the savings.)', FS),
      e1('saving-net-diff', 'D2', `=${eb}*(1-${t})-D4`, 'You compared the net income without and with debt. That difference is the cost of the interest after tax, not the tax saved.', FS),
      e1('saving-after-tax-profit', 'D2', '=D4', 'You gave the profit after interest and tax. The question asks how much less tax the firm pays because of the interest.', FS),
      e1('saving-rate-sum', 'D2', `=${D}*(${rd}+${t})`, 'You added the interest rate and the tax rate. The tax saving is a part of a part: first the interest on the debt, then the tax on that interest.', FS),
      e1('saving-rate-gap', 'D2', `=${D}*(${t}-${rd})`, 'You took the interest rate off the tax rate. The tax saving is a part of a part: first the interest on the debt, then the tax on that interest.', FS),
      e1('saving-monthly', 'D2', '=D1*' + t + '/12', 'You divided by 12, which gives the saving of a month. The question asks for a year.', FS),
      e1('pv-after-one', 'D3', `=D2/(1+${rd})`, 'You discounted the saving of one year only. The debt is kept for ever, so the saving comes every year.', FP),
      e1('pv-ebit-share', 'D3', `=${t}*${eb}/${rd}`, 'You valued the whole tax bill of the firm. Only the tax on the interest is saved.', FP),
      e1('pv-tax-rate', 'D3', `=D2/${t}`, 'You divided the saving by the tax rate. That only gives the interest back. A yearly amount for ever is divided by the interest rate.', FP),
      e1('pv-times', 'D3', `=D2*${rd}`, 'You multiplied by the interest rate. A saving that comes every year for ever is worth much more than one year of it, so you divide.', FP),
    ];
  },
  'tax-vs-no-tax': (ex, d) => {
    const V = d.at(/Firm value/), ru = d.at(/Cost of equity today/), D = d.at(/New debt/), rd = d.at(/Cost of debt/), t = d.at(/Tax rate/);
    const FA = 'Old cost of equity + (old cost of equity minus cost of debt) times debt / equity.', FB = 'Old cost of equity + gap times debt / equity of part (b) times (1 minus the tax rate).', FV = 'Firm value with taxes = firm value + tax rate times new debt.';
    const keep = 'In your number the debt counts with its cost after tax, and the rest is not multiplied by (1 minus the tax rate). This is what comes out when the average cost of capital (WACC) stays the same as before the debt. With taxes this is not true: debt saves tax, so the average cost falls, and the shareholders get a smaller extra return.';
    return [
      f1('b-wacc-same', 'D6', `=${ru}+(${ru}-${rd}*(1-${t}))*${D}/D5`, keep, 'Use the gap with the plain cost of debt, and multiply the whole extra part by (1 minus the tax rate).'),
      { alt: { E1: '=D5/D4', E2: `=${D}/D4`, E3: `=${ru}*(1-${t}*E2)`, E4: `=${rd}*(1-${t})`, D6: '=(E3-E2*E4)/E1' }, names: { E1: 'Equity share with taxes: equity divided by firm value', E2: 'Debt share with taxes: new debt divided by firm value', E3: 'WACC with taxes: old cost of equity times (1 minus tax rate times the debt share)', E4: 'Cost of debt after tax' },
        lib: [e1('w-kept', 'E3', `=${ru}*1`, 'You kept the average cost of capital (WACC) the same as before the debt. That is only true in a world without taxes. With taxes the debt saves tax, so the WACC falls.', 'New WACC = old cost of equity times (1 minus tax rate times debt share).'),
          e1('w-kd-plain', 'E4', `=${rd}`, 'You used the cost of debt before tax. In the WACC the debt counts after tax, because interest lowers the tax bill.', 'Cost of debt times (1 minus the tax rate).')] },
      f1('a-eq-whole', 'D2', `=${V}`, 'You gave the whole firm value as the equity. After the change a part of the firm belongs to the lenders, and the shareholders own only what is left.', 'Equity = firm value minus the new debt.'),
      f1('b-eq-whole', 'D5', '=D4', 'You gave the whole firm value as the equity. A part of the firm belongs to the lenders, and the shareholders own only what is left.', 'Equity = firm value with taxes minus the new debt.'),
      f1('b-no-shield', 'D4', `=${V}`, 'You kept the firm value from before. That is right without taxes. With taxes the interest lowers the tax bill every year, and this saving makes the firm worth more.', FV),
      e1('a-ke-same', 'D3', `=${ru}`, 'You kept the old cost of equity. The firm value does not change without taxes, but the shares become riskier, because the lenders are paid first.', FA),
      e1('b-ke-same', 'D6', `=${ru}`, 'You kept the old cost of equity. The shares become riskier with debt, because the lenders are paid first.', FB),
      e1('a-ke-sum', 'D3', `=${ru}+${rd}`, 'You added the cost of debt to the cost of equity. How much more the shareholders want depends on the amount of debt for each unit of equity.', FA),
      e1('a-ke-plus-rd', 'D3', `=${ru}+${rd}*${D}/D2`, 'You added the cost of debt times debt / equity. The borrowed money also earns the old return for the shareholders, so only the gap between the two rates counts.', FA),
      e1('b-ke-plus-rd', 'D6', `=${ru}+${rd}*(1-${t})*${D}/D5`, 'You added the cost of debt times debt / equity. The borrowed money also earns the old return for the shareholders, so only the gap between the two rates counts.', FB),
      e1('a-ke-debt-profit', 'D3', `=(${ru}*${V}+${rd}*${D})/D2`, 'You added the interest to the profit of the shareholders. The interest goes to the lenders, so it is taken off.', FA),
      e1('b-shield-on-value', 'D4', `=${V}*(1+${t})`, 'You made the whole firm value bigger by the tax rate. Only the debt saves tax.', FV),
      e1('b-shield-net', 'D4', `=${V}+(${t}-${rd})*${D}`, 'You took the interest rate off the tax rate. The value of the tax saving for ever is simply the tax rate times the debt.', FV),
      e1('b-shield-ru', 'D4', `=${V}+${t}*${rd}*${D}/${ru}`, 'You divided the yearly tax saving by the return of the shareholders. The saving is as safe as the interest, so it is divided by the cost of debt, and that leaves the tax rate times the debt.', FV),
      e1('b-ke-gap-shield', 'D6', `=D3-${t}`, 'You took the tax rate off the cost of equity of part (a). The tax makes the extra return for the debt smaller, it is not a return itself.', FB),
      e1('b-ke-a-ratio', 'D6', '=D3*D2/D5', 'You scaled the cost of equity of part (a) with the two equity values. The part that has nothing to do with debt does not change, so the whole return cannot be scaled.', FB),
      e1('b-ke-old-value', 'D6', `=${ru}*${V}/D5`, 'You divided the old profit by the new equity. That forgets that the lenders are paid first, and that the firm saves tax.', FB),
    ];
  },
  'unlevered-value': (ex, d) => {
    if (d.has(/^EBIT/)) {
      const eb = d.at(/^EBIT/), t = d.at(/Tax rate/), ru = d.at(/Required return/), F1 = 'EBIT times (1 minus the tax rate).', FV = 'Divide the net income by the required return.';
      return [
        f1('value-before-tax', 'D1', `=${eb}/${ru}`, 'You already divided the EBIT by the required return. That gives a value of the firm before tax, not the profit of a year. The first question asks for the profit that is left after tax.', F1),
        e1('ni-minus-return', 'D1', `=${eb}*(1-${t}-${ru})`, 'You also took the required return off. The net income belongs to the shareholders. Their return is not a cost of the firm.', F1),
        e1('ni-return-times', 'D1', `=${eb}*${ru}`, 'You multiplied the EBIT by the required return. The return is used for the value of the firm. For the net income only the tax counts.', F1),
        e1('ni-double', 'D1', `=${eb}*(1-${t}/2)`, 'You took off only half of the tax. The tax rate is paid on the whole EBIT.', F1),
        f1('value-taxed-twice-grown', 'D2', `=D1*(1-${t})*(1+${ru})/${ru}`, 'You took the tax off a second time, and you let the profit grow for one year. The net income already is after tax, and it stays the same every year.', FV),
        f1('value-taxed-twice', 'D2', `=D1*(1-${t})/${ru}`, 'You took the tax off a second time. The net income already is what is left after tax.', FV),
        e1('value-due', 'D2', `=D1*(1+${ru})/${ru}`, 'You let the profit grow for one year before you valued it. The profit stays the same every year, and the formula counts from the first profit in one year.', FV),
        e1('value-plus-one', 'D2', `=D1/${ru}+D1`, 'You added one more year of profit. Dividing by the return already counts all the years.', FV),
        e1('value-by-gap', 'D2', `=D1/(${t}-${ru})`, 'You took the return off the tax rate below the line. The tax is already taken off the profit, so only the required return is used here.', FV),
        e1('value-ten-years', 'D2', '=D1*10', 'You multiplied the profit by a number of years. The profit goes on for ever, and money that comes later is worth less today.', FV),
        e1('value-one-disc', 'D2', `=D1/(1+${ru})`, 'You discounted the profit of one year only. The profit comes every year for ever.', FV),
      ];
    }
    const V = d.at(/Equity value/), ru = d.at(/^WACC/), t = d.at(/Tax rate/), F1 = 'Equity value times WACC.', F2 = 'Divide the EBIT without taxes by (1 minus the tax rate).';
    return [
      ...[3, 5, 7, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 99, 100].map((n) => f1('pmt-' + n, 'D1', `=PMT(${ru},${n},-${V})`, 'You spread the value over a number of years that the question does not give. PMT pays the whole value back until nothing is left. Here the profit goes on for ever, and the value stays.', F1)),
      ...[5, 10, 20, 30].map((n) => e1('per-year-' + n, 'D1', `=${V}/${n}`, 'You divided the value by a number of years that the question does not give. The profit goes on for ever, so it is the yearly return on the value.', F1)),
      e1('value-grown', 'D1', `=${V}*(1+${ru})`, 'You let the value grow for one year. The yearly profit is only the return itself, not the value with the return.', F1),
      e1('due', 'D1', `=${V}*${ru}*(1+${ru})`, 'You multiplied the profit by 1 plus the WACC. The profit of each year is the same, so nothing grows.', F1),
      e1('tax-first', 'D1', `=${V}*(${ru}-${t})`, 'You took the tax rate off the WACC. Part (a) is a world without taxes, and a tax rate is not a yearly return.', F1),
      e1('b-value-tax', 'D2', `=D1+${t}*${V}`, 'You added the tax rate times the whole value. Tax is paid on the profit of the year, not on the value of the firm.', F2),
      e1('b-add-tax-twice', 'D2', `=D1*(1+${t}+${t}^2)`, 'You added the tax, and then the tax on that tax. That comes close, but it never ends. Dividing by (1 minus the tax rate) does it exactly in one step.', F2),
      e1('b-tax-on-wacc', 'D2', `=${V}*${ru}/${t}`, 'You divided by the tax rate itself. After tax, (1 minus the tax rate) of the EBIT is left, so divide by that.', F2),
      e1('b-wacc-gross', 'D2', `=${V}*(${ru}+${t})`, 'You added the tax rate to the WACC. One is a part of the profit, the other a return on the value, so they cannot be added.', F2),
      e1('b-same', 'D2', '=D1', 'You kept the EBIT from the world without taxes. Now the tax office takes a part, so the firm must earn more before tax to have the same left.', F2),
      e1('b-value-over', 'D2', `=${V}/(1-${t})`, 'You made the value of the firm bigger, not the profit. The value stays the same here. The question asks for the EBIT.', F2),
    ];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'tax-shield': (d) => [
    ['D4', d.at(/EBIT/), 'You used the whole EBIT. Before the shareholders get their money, the firm pays the interest and then the tax.', 'Take the interest off the EBIT, then multiply by (1 minus the tax rate).'],
  ],
};
Object.entries(helper).forEach(([id, h]) => { const f = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });
// ---- mistakes in a middle step that has its own cell, so that the mistake is shown in that cell ----
const more3 = {
  'beta': (ex, d) => {
    const o = d.at(/Old debt/), n = d.at(/New debt/), rd = d.at(/Borrowing rate/), t = d.at(/Tax rate/), rf = d.at(/Risk-free/), W = 'Equity weight = 1 / (1 + new debt-equity ratio). Debt weight = 1 − equity weight.', A = 'After-tax cost of debt = borrowing rate × (1 − tax rate).';
    const w = (id, e, q, why) => ({ id, step: 'D4', over: { D4: '=' + e, D5: '=' + q }, why, fix: W, first: true, solo: true });
    return [
      w('w-old-ratio', `1/(1+${o})`, `${o}/(1+${o})`, 'You made the weight from the OLD debt-equity ratio. The new WACC belongs to the new debt level, so the weights must come from the new ratio.'),
      w('w-crossed', `${n}/(1+${n})`, `1/(1+${n})`, 'You swapped the two weights. The 1 on top belongs to equity, and the debt-equity ratio on top belongs to debt.'),
      w('w-ratio-equity', `1-${n}`, n, 'You used the debt-equity ratio as the debt weight and gave equity the rest. The ratio compares debt with equity. A weight compares it with the WHOLE firm.'),
      w('w-half', '0.5', '0.5', 'You gave equity and debt the same weight of one half. The weights must show how much of the firm is equity and how much is debt.'),
      w('w-change', `1/(1+${n}-${o})`, `(${n}-${o})/(1+${n}-${o})`, 'You made the weights from the change in the debt-equity ratio. The weights need the whole new ratio, not only what is added.'),
      f1('w-e-inverse', 'D4', `=1/${n}`, 'You divided 1 by the ratio. That compares equity with debt, but the weight compares equity with the whole firm: debt PLUS equity.', W),
      f1('w-d-inverse', 'D5', `=${n}/(1-${n})`, 'You used 1 minus the ratio below the line. The whole firm is 1 part equity PLUS the debt.', W),
      { alt: { K1: `=${rd}*(1-${t})`, D6: '=D4*D3+D5*K1' }, names: { K1: 'After-tax cost of debt: the borrowing rate times (1 minus the tax rate)', D6: 'New WACC: equity weight times cost of equity, plus debt weight times the after-tax cost of debt' }, lib: [
        f1('k-tax-only', 'K1', `=${rd}*${t}`, 'You multiplied the borrowing rate by the tax rate. That is the tax the firm saves, not what the debt still costs. The cost after tax is what is left.', A),
        f1('k-tax-none', 'K1', `=${rd}`, 'You used the borrowing rate before tax. Interest lowers the tax bill, so the debt costs the firm less than this.', A),
        f1('k-tax-over', 'K1', `=${rd}/(1-${t})`, 'You divided by (1 − tax rate). That makes the debt dearer, but the tax saving makes it cheaper.', A),
        f1('k-tax-plus', 'K1', `=${rd}*(1+${t})`, 'You multiplied by (1 + tax rate). The tax saving makes the debt cheaper, so it must be 1 MINUS the tax rate.', A),
        f1('k-tax-rf', 'K1', `=${rf}*(1-${t})`, 'You used the risk-free rate for the debt. The firm pays its own borrowing rate.', A)] },
    ];
  },
  'homemade': (ex, d) => {
    const V = d.at(/Value of unlevered/), E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), H = d.at(/holding/), F = 'Amount to borrow = own holding × debt of the levered firm / its equity.';
    const G = 'The loan must give the investor the same mix of debt and own money as the levered firm has.';
    return [
      f1('b-debt-minus-own', 'D4', `=${D}-${H}`, `You took the holding off the whole debt of the firm. The investor only owns a small part of the firm, so the loan does not have to fill up the firm's debt. ${G}`, F),
      f1('b-equity-minus-own', 'D4', `=${E}-${H}`, `You took the holding off the equity of the levered firm. ${G}`, F),
      f1('b-value-minus-own', 'D4', `=${V}-${H}`, `You took the holding off the value of the whole firm. The investor does not buy the whole firm. ${G}`, F),
      f1('b-debt-plus-own', 'D4', `=${D}+${H}`, `You added the holding to the whole debt of the firm. ${G}`, F),
    ];
  },
  'tax-shield': (ex, d) => {
    const eb = d.at(/EBIT/), t = d.at(/Tax rate/), D = d.at(/Debt/), rd = d.at(/Interest rate/), F = 'Net income = (EBIT − interest) × (1 − tax rate).';
    return [
      f1('ni-tax-first', 'D4', `=${eb}*(1-${t})-D1`, 'You took the tax off the EBIT first and the interest after that. Then the interest saves no tax. The interest comes off BEFORE the tax is worked out, and that is why debt lowers the tax bill.', F),
      f1('ni-tax-ebit', 'D4', `=${eb}-D1-${eb}*${t}`, 'You worked out the tax on the whole EBIT. Tax is only paid on what is left after the interest.', F),
      f1('ni-int-plus', 'D4', `=(${eb}+D1)*(1-${t})`, 'You added the interest to the EBIT. For the shareholders interest is a cost, so it is taken off.', F),
      f1('ni-debt', 'D4', `=(${eb}-${D})*(1-${t})`, 'You took off the whole debt. Each year only the interest is paid.', F),
      f1('ni-before-tax', 'D4', `=${eb}-D1`, 'You stopped at the profit before tax. The tax still has to come off.', F),
      f1('ni-tax-itself', 'D4', `=(${eb}-D1)*${t}`, 'You multiplied by the tax rate. That is the tax the firm pays, not what is left for the shareholders.', F),
      f1('ni-minus-saving', 'D4', `=(${eb}-D2)*(1-${t})`, 'You took the tax saving off the EBIT. It is the interest that comes off.', F),
      f1('int-over', 'D1', `=${D}/${rd}`, 'You divided the debt by the interest rate. The interest of a year is a part of the debt, so multiply.', 'Interest = debt × interest rate.'),
      f1('int-plus', 'D1', `=${D}*(1+${rd})`, 'You worked out the debt together with its interest. Only the interest is paid each year.', 'Interest = debt × interest rate.'),
      f1('int-on-ebit', 'D1', `=${eb}*${rd}`, 'You worked out the interest on the EBIT. Interest is paid on the debt.', 'Interest = debt × interest rate.'),
      f1('int-taxed', 'D1', `=${D}*${rd}*(1-${t})`, 'You worked out the interest after tax. The lenders get the full interest: debt times interest rate.', 'Interest = debt × interest rate.'),
    ];
  },
  'tax-vs-no-tax': (ex, d, ref) => {
    // the equity of part (a) is made from the firm value of part (a): then the app points to the right one of two cells with the same number
    ref.cells.D2 = `=D1-${d.at(/New debt/)}`;
    return [];
  },
};
Object.entries(more3).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref).filter(Boolean)]; });
// ---- numbers that fit two mistakes by chance (a debt share of one half, a debt-equity ratio of 1): the text must hold for both ----
const patchAll = (ids, why, fix) => ids.map((id) => ({ patch: id, why, ...(fix ? { fix } : {}) }));
const nr = (d, re) => { const t = String(d.raw[d.at(re)]).trim(); return parseFloat(t) / (t.endsWith('%') ? 100 : 1); }, eq = (a, b) => Math.abs(a - b) < 1e-9;
const more4 = {
  'mm2-no-tax': (ex, d) => {
    const now = nr(d, /Debt share now/), later = nr(d, /Debt share later/), o = [], FR = 'Cost of equity = WACC + (WACC − borrowing rate) × debt share / (1 − debt share).', FW = 'WACC = (1 − new debt share) × new cost of equity + new debt share × borrowing rate.';
    if (eq(now + later, 1)) o.push(
      ...patchAll(['wacc-weights-swapped', 'wacc-old-weights'], 'The two costs have the wrong weights. After the change the cost of equity must count with the NEW equity share (1 minus the new debt share), and the borrowing rate with the NEW debt share. In your formula it is the other way round, and with these numbers that is also the mix of today.', FW),
      ...patchAll(['h9-ratio-mixed-eq', 'h9-ratio-mixed-debt'], 'You divided a share of one mix by a share of the other mix. The debt share and the equity share must both belong to the firm AFTER the change.'));
    if (eq(now, 0.5)) o.push(
      ...patchAll(['re-equity-share-in-spread', 're-debt-share-in-gap-now'], 'You multiplied the gap by a share of the WHOLE firm. The gap must be multiplied by debt-to-equity: how much debt there is for each krone of equity. That is the debt share divided by the equity share.', FR),
      ...patchAll(['re-plus-borrowing-rate-now', 'nx-one-over'], 'With your formula the borrowing rate drops out, and the cost of equity is just the WACC made bigger. But the extra return for the shareholders comes from the GAP between the WACC and the borrowing rate: the firm earns the WACC on borrowed money and pays only the borrowing rate for it. Only this gap is multiplied by debt-to-equity.', FR),
      ...patchAll(['re-is-wacc-now', 're-base-borrowing-rate-now'], 'Your cost of equity is the same as the WACC. The shareholders carry the risk of the debt, so they want more than the average cost of all the money: the WACC plus the gap between WACC and borrowing rate, times debt-to-equity.', FR),
      ...(eq(later, 0.5) ? [] : patchAll(['later-same', 'lx-no-ratio'], 'In your formula the gap between the WACC and the borrowing rate counts exactly once. That fits the mix of NOW, where debt and equity are equally big. This part is about the firm after it has taken more debt, so the gap must be multiplied by the new debt-to-equity.', FR)),
      ...patchAll(['wacc-old-weights', 'wacc-ke-plus-kd'], 'You gave the two costs the same weight of one half. That is the mix of today. After the change there is more debt than equity, so the borrowing rate must count more and the cost of equity less.', FW));
    return o;
  },
  'mm2-tax': (ex, d) => {
    const de = nr(d, /^Debt-equity ratio$/), o = [], FN = 'New cost of equity = Ru + (Ru − cost of debt) × new D/E × (1 − tax). Ru is the cost of equity with no debt.';
    if (eq(de, 1)) o.push(
      ...patchAll(['rl-dv', 'new-average'], 'Your number lies exactly halfway between the cost of equity with no debt and the cost of equity of today. But the new debt-equity ratio decides how much must be added to the cost of equity with no debt.', FN),
      ...patchAll(['lx-r-old', 'lx-r-none'], 'Your number belongs to a debt-equity ratio of 1, the ratio of today. The new ratio is not in your formula. It decides how much extra return the shareholders want for the risk of the debt.', FN),
      ...patchAll(['ru-no-tax', 'ru-average'], 'Your number is the middle between the cost of equity and the cost of debt. With equally much debt and equity that would be right in a world WITHOUT taxes. With taxes the debt counts less, because lower taxes pay a part of the interest: multiply the ratio by (1 minus the tax rate).'),
      ...patchAll(['ex-debt-one', 'ex-debt-de'], 'You took off the whole cost of debt. In the WACC the cost of debt only counts with the share of debt in the whole firm.'),
      ...patchAll(['ru-wacc-de'], 'You divided the WACC by (1 minus the tax rate). The tax saving only comes from the interest, so it only counts for the share of debt in the whole firm.'),
      ...patchAll(['re-wacc-minus-kd', 're-no-brackets'], 'You took the whole after-tax cost of debt off the whole WACC. The WACC is an average: only the debt share of the cost of debt is in it. Take that part off first. Then divide everything that is left by the equity share.'));
    if (eq(de, 0.5)) o.push(...patchAll(['h9-part-ev-is-de', 'h9-part-ev-one-minus'], 'You took the equity share straight from the debt-equity ratio. The ratio compares debt with EQUITY. The share says how big equity is in the whole firm, and the whole firm is equity plus debt.'));
    return o;
  },
  'homemade': (ex, d) => {
    const same = eq(nr(d, /Equity of levered/), nr(d, /Debt of levered/)), FL = 'Amount to borrow = own holding × debt of the levered firm / its equity.';
    return [
      ...patchAll(['share-of-firm-value', 'cash-by-debt-share'], 'You compared the holding with the value of a whole firm. The levered firm is also financed with debt, and the profit after interest belongs to its shares only. So the investor gets the holding divided by the EQUITY of the levered firm.'),
      ...patchAll(['unlevered-ebit-yield', 'cash-coe-homemade'], 'You gave the investor a part of the EBIT, before any interest is paid, and measured the holding against the value of a whole firm. The investor holds shares of the levered firm. These shares get what is left after the interest, and only the shares divide it.'),
      ...(same ? [
        ...patchAll(['loan-debt-over-value', 'loan-part-of-gap', 'loan-equity-value'], 'You multiplied the holding by a share of the WHOLE firm. The levered firm has a certain debt for each krone of EQUITY, and the investor must copy exactly that: debt divided by equity.', FL),
        ...patchAll(['interest-twice', 'hx-interest-value'], 'You took off twice the interest that the levered firm pays. The firm pays interest on its debt only, and only once. The net income already has it taken off.'),
        ...patchAll(['coe-ebit-over-levered-equity', 'coe-over-debt'], 'You divided the EBIT by only one part of the money in the levered firm. The firm without debt belongs completely to its shareholders, so divide by its own full value.'),
        ...patchAll(['b-debt-minus-own', 'b-equity-minus-own'], 'You took the holding off an amount that belongs to the whole levered firm. The investor only owns a small part of that firm. The loan must give the investor the same mix of debt and own money as the levered firm has.', FL)] : []),
    ];
  },
};
Object.entries(more4).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref)]; });
// ==== round 6: the slip in the helper cell where it is made
const one6 = (id, step, wrong, why, fix) => ({ id, step, wrong, why, fix, first: 1 });
const KEPT = { E12: 'Share of the profit that is left after tax: 1 minus the tax rate' }, FK = 'Use 1 − tax rate.';
// a cell of its own for 1 minus the tax rate
const kept6 = (ref, steps, first) => {
  const t = (/\(1-([A-Z]\d+)\)/.exec(ref.cells[first]) || [])[1]; if (!t) return [];
  return [{ alt: { E12: `=1-${t}`, ...Object.fromEntries(steps.map((c) => [c, ref.cells[c].split(`(1-${t})`).join('E12')])) }, names: KEPT, lib: [
    one6('own-kept-is-tax', 'E12', `=${t}`, 'You used the tax rate itself. That is the share that goes to the STATE. What is left is the rest: 1 minus the tax rate.', FK),
    one6('own-kept-plus', 'E12', `=1+${t}`, 'You used 1 PLUS the tax rate. The tax is taken off, so it is 1 minus the tax rate.', FK),
    one6('own-kept-divided', 'E12', `=1/(1+${t})`, 'You divided by 1 plus the tax rate. That takes a tax out of a price that has the tax added on top. The profit tax is a share of the profit, so use 1 minus the tax rate.', FK),
  ] }];
};
const more6 = {
  'tax-shield': (ex, d, ref) => kept6(ref, ['D4'], 'D4'),
  'recapitalisation': (ex, d, ref) => kept6(ref, ['D1', 'D5', 'D8'], 'D1'),
  'beta': (ex, d, ref) => kept6(ref, ['D1', 'D2', 'D6'], 'D1'),
  'mm2-tax': (ex, d, ref) => kept6(ref, ['D3', 'D5', 'D7'], 'D3'),
  'homemade': (ex, d) => {
    const E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), X = d.at(/holding/), r = d.at(/[Ii]nterest|[Bb]orrowing rate/), B = d.at(/^EBIT/), FL = 'Amount to borrow = own holding × debt of the levered firm / its equity.', FI = 'Net income = EBIT − interest rate × debt of the levered firm.';
    return [
      one6('loan-debt-share', 'D4', `=${X}*${D}/(${E}+${D})`, 'You used the debt as a share of the WHOLE firm (debt + equity). But the investor\'s own holding stands for the EQUITY only. For each krone of own money he must borrow as much as the firm has debt for each krone of equity. So divide the debt by the equity alone.'.replace('he must borrow', 'the investor must borrow'), FL),
      one6('interest-on-holding', 'D1', `=${B}-${r}*${X}`, 'You worked out the interest on the investor\'s own holding. The holding is money in SHARES, and no interest is paid on it. The firm pays interest on its whole debt, so use the debt of the levered firm.', FI),
      { alt: { E20: `=${r}*${D}`, D1: `=${B}-E20` }, names: { E20: 'Interest that the levered firm pays: interest rate times its debt' }, lib: [
        one6('own-interest-equity', 'E20', `=${r}*${E}`, 'You took the interest of the EQUITY. Shareholders get no interest. The firm pays it only on its debt.', 'Interest = interest rate × debt of the levered firm.'),
        one6('own-interest-holding', 'E20', `=${r}*${X}`, 'You took the interest of the investor\'s own holding. The firm pays interest on its whole debt.', 'Interest = interest rate × debt of the levered firm.'),
        one6('own-interest-all', 'E20', `=${r}*(${D}+${E})`, 'You took the interest of the whole firm value. Only the debt costs interest.', 'Interest = interest rate × debt of the levered firm.'),
        one6('own-interest-added', 'D1', `=${B}+E20`, 'You added the interest. The firm must PAY it, so it is taken off the EBIT.', FI),
      ] },
      { alt: { E21: `=${X}/${E}`, D2: '=D1*E21' }, names: { E21: 'Part of the shares that the investor owns: holding divided by the equity of the levered firm' }, lib: [
        one6('own-part-debt', 'E21', `=${X}/${D}`, 'You divided the holding by the DEBT. The investor owns shares, so the holding is a part of the equity.', 'Part of the shares = holding / equity of the levered firm.'),
        one6('own-part-all', 'E21', `=${X}/(${E}+${D})`, 'You divided the holding by the whole value of the firm. The investor owns shares, so the holding is a part of the equity only.', 'Part of the shares = holding / equity of the levered firm.'),
        one6('own-part-turned', 'E21', `=${E}/${X}`, 'You divided the wrong way round. The holding is the small part, so it goes on top.', 'Part of the shares = holding / equity of the levered firm.'),
      ] },
    ].filter((e) => !(e.id === 'interest-on-holding' && nr(d, /holding/) === nr(d, /Equity of levered/)));
  },
  'mm2-no-tax': (ex, d) => [
    { patch: 'later-same', why: 'You used the debt-to-equity of TODAY for the new plan. After the change the firm has another mix of debt and equity, so the risk for the shareholders is another one too. Only the debt-to-equity of the new plan belongs in this cell.', fix: 'New cost of equity = WACC + (WACC − borrowing rate) × NEW debt-to-equity.' },
  ],
  'unlevered-value': (ex, d, ref) => {
    if (!d.has(/^EBIT/)) return []; // the other version of this question has no EBIT row
    const r = (/D1\/([A-Z]\d+)/.exec(ref.cells.D2) || [])[1], t = (/1-([A-Z]\d+)/.exec(ref.cells.D1) || [])[1], B = d.at(/^EBIT/), F = 'Firm value = net income / required return.', FR = 'Use the required return as it is.'; if (!r || !t) return [];
    return [
      { alt: { E9: `=${r}`, D2: '=D1/E9' }, names: { E9: 'Return that the shareholders require' }, lib: [
        one6('own-return-taxed', 'E9', `=${r}*(1-${t})`, 'You took the tax off the required return. The tax is already taken off in the net income. The return is what the shareholders want AFTER the firm has paid its tax, so it stays as it is. With both lowered, the tax drops out of the value again.', FR),
        one6('own-return-grossed', 'E9', `=${r}/(1-${t})`, 'You made the required return bigger because of the tax. The tax is already taken off in the net income, so now it counts twice.', FR),
        one6('own-return-plus', 'E9', `=1+${r}`, 'You used 1 plus the return. That moves ONE payment back one year. The firm earns the profit every year for ever, so divide by the return alone.', FR),
        one6('own-return-minus-tax', 'E9', `=${r}-${t}`, 'You subtracted the tax rate from the return. The two are percents of different things: the tax is a part of the profit, the return is what the owners want on their money.', FR),
        one6('own-return-hundred', 'E9', `=${r}*100`, 'You used the percent as a whole number, so the value is 100 times too small.', FR),
        one6('own-return-times', 'D2', '=D1*E9', 'You multiplied by the return. A profit that comes every year for ever is DIVIDED by the return.', F),
      ] },
      ...kept6(ref, ['D1'], 'D1'),
      { alt: { E10: `=${B}*${t}`, D1: `=${B}-E10` }, names: { E10: 'Tax: EBIT times the tax rate' }, lib: [
        one6('own-tax-rest', 'E10', `=${B}*(1-${t})`, 'You multiplied by 1 minus the tax rate. That is the part the firm keeps, not the tax.', 'Tax = EBIT × tax rate.'),
        one6('own-tax-divided', 'E10', `=${B}/(1+${t})`, 'You divided by 1 plus the tax rate. The tax is simply a share of the EBIT.', 'Tax = EBIT × tax rate.'),
        one6('own-tax-added', 'D1', `=${B}+E10`, 'You added the tax. The firm must pay it, so take it off.', 'Net income = EBIT − tax.'),
      ] },
    ];
  },
  'tax-vs-no-tax': (ex, d) => [
    { patch: 'a-ke-debt-profit', why: 'You ADDED the two rates inside the bracket. The shareholders gain from debt only because the firm earns more on the money than it pays for it. That gain is the DIFFERENCE between the old cost of equity and the interest rate, so the interest rate must be subtracted.', fix: 'Cost of equity = old cost of equity + (old cost of equity − interest rate) × debt / equity.' },
  ],
};
Object.entries(more6).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref)]; });
// ---- end of round 6 ----
// ==== round 7: whole ideas that no entry had yet, and texts that are true for every way to get the number
const patch7 = (ids, why, fix) => ids.flatMap((id) => [id, `typed-${id}`]).map((id) => ({ patch: id, ...(why ? { why } : {}), ...(fix ? { fix } : {}) }));
const more7 = {
  'homemade': (ex, d) => {
    const E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), X = d.at(/holding/), r = d.at(/[Ii]nterest|[Bb]orrowing rate/), B = d.at(/^EBIT/), V = d.at(/Value of unlevered/);
    return [
      one6('loan-less-interest', 'D4', `=${X}*${D}/${E}-${r}*${X}*${D}/${E}`, 'You took the interest off the loan. The interest is paid later, out of the yearly cash. The amount to borrow is the whole loan, before any interest.', 'Amount to borrow = own holding × debt of the levered firm / its equity.'),
      one6('loan-plus-interest', 'D4', `=${X}*${D}/${E}+${r}*${X}*${D}/${E}`, 'You added the interest to the loan. The interest is paid later, out of the yearly cash. The amount to borrow is only the loan itself.', 'Amount to borrow = own holding × debt of the levered firm / its equity.'),
      one6('coe-less-rate', 'D9', `=${B}/${V}-${r}`, 'You took the interest rate off the return. This firm has NO debt, so it pays no interest. The whole EBIT goes to its shareholders.', 'Cost of equity of the firm without debt = EBIT / value of that firm.'),
      one6('coe-plus-rate', 'D9', `=${B}/${V}+${r}`, 'You added the interest rate to the return. This firm has NO debt, so the interest rate has nothing to do with its shares.', 'Cost of equity of the firm without debt = EBIT / value of that firm.'),
    ];
  },
  'mm2-no-tax': () => ['now', 'later'].flatMap((k) => [
    ...patch7([`re-minus-${k}`], 'The extra return for the debt is taken AWAY from the WACC in your formula, so the cost of equity gets too low. Debt makes the shares riskier. So shareholders want more than the WACC, and the extra must be added.', 'Cost of equity = WACC + (WACC − borrowing rate) × debt-to-equity.'),
    ...patch7([`re-divided-by-de-${k}`], 'In your formula the debt-to-equity stands upside down: equity over debt. Then a firm with LITTLE debt would get a very big extra return. More debt means more risk for the shareholders, so the debt goes on top.', 'Debt-to-equity = debt share / (1 − debt share). Then WACC + (WACC − borrowing rate) × debt-to-equity.'),
  ]),
  'unlevered-value': (ex, d, ref) => {
    const m = /^=D1\/([A-Z]\d+)$/.exec(ref.cells.D2 || ''), u = /^=D1\/\(1-([A-Z]\d+)\)$/.exec(ref.cells.D2 || '');
    if (m) {
      const r = m[1], t = (/1-([A-Z]\d+)/.exec(ref.cells.D1) || [])[1]; if (!t) return []; const F = 'Firm value = net income / required return.';
      return [
        one6('return-less-tax', 'D2', `=D1/(${r}-${t})`, 'You took the tax rate off the required return. The tax is already taken off in the net income. And the required return is a percent of the money that the owners put in, not of the profit.', F),
        ...patch7(['ebit-over-r~'], 'Your number is the value of the whole EBIT, as if the firm paid no tax. The shareholders only get the profit after tax. The tax must be taken off once: in the profit, and not in the required return.', 'Firm value = net income / required return, both as they are.'),
        ...patch7(['grown-year'], 'Your number is too big by exactly one year of profit. The first profit comes in ONE year, not today. Net income divided by the return already counts all the years, also the first one.', 'Firm value = net income / required return, and nothing more.'),
      ];
    }
    if (!u) return [];
    const t = u[1], [, V, w] = /^=([A-Z]\d+)\*([A-Z]\d+)$/.exec(ref.cells.D1 || '') || []; if (!V) return [];
    const F = 'EBIT with tax = EBIT without taxes / (1 − tax rate).', FK = 'What is left after tax = 1 − tax rate.', FT = 'Tax in money = profit after tax × tax rate / (1 − tax rate).', left = 'The shareholders still need the same profit AFTER tax. After tax only (1 − tax rate) of the EBIT is left.', base = 'The tax is a percent of the EBIT BEFORE tax, not of the profit after tax. So the tax is bigger than you think.';
    const val = 'You took the tax rate times the VALUE of the firm. The tax is paid on the yearly profit, not on what the firm is worth.';
    return [
      one6('up-plus', 'D2', `=D1*(1+${t})`, `You added the tax percent on top of the profit after tax. ${base} After tax only (1 − tax rate) of the EBIT is left, so go back by dividing.`, F),
      one6('up-minus', 'D2', `=D1*(1-${t})`, `You took the tax off once more, so the EBIT gets smaller. ${left} So the EBIT must be BIGGER than this profit: divide.`, F),
      one6('up-over-plus', 'D2', `=D1/(1+${t})`, `You divided by 1 PLUS the tax rate, so the EBIT gets smaller. ${left} So divide by 1 MINUS the tax rate.`, F),
      one6('up-over-tax', 'D2', `=D1/${t}`, `You divided by the tax rate itself. That is the share that the state gets. ${left} So divide by (1 − tax rate).`, F),
      one6('up-same', 'D2', '=D1', `You used the same EBIT as without taxes. Now a part of the EBIT goes to the state. ${left} So the EBIT must be bigger than before.`, F),
      one6('up-less-rate', 'D2', `=D1-${t}`, `You took the tax RATE off an amount of money. The rate is a percent. ${left} So divide by (1 − tax rate).`, F),
      one6('up-plus-rate', 'D2', `=D1+${t}`, `You added the tax RATE to an amount of money. The rate is a percent. ${left} So divide by (1 − tax rate).`, F),
      one6('up-only-tax', 'D2', `=D1/(1-${t})-D1`, 'This is only the TAX that the firm pays. The question asks for the whole profit before tax.', F),
      one6('up-value-tax', 'D2', `=D1+${V}*${t}`, val, F),
      one6('up-value', 'D2', `=${V}/(1-${t})`, 'You started from the VALUE of the firm. The EBIT is the profit of one year, so start from the EBIT without taxes.', F),
      one6('down-over', 'D1', `=${V}/${w}`, 'You divided by the WACC. The value is the profit divided by the WACC, so the profit is the value TIMES the WACC.', 'EBIT without taxes = equity value × WACC.'),
      one6('down-one-plus', 'D1', `=${V}*(1+${w})`, 'You used 1 plus the WACC. That gives the value and the profit together. The EBIT is only the profit.', 'EBIT without taxes = equity value × WACC.'),
      { alt: { E40: `=1-${t}`, D2: '=D1/E40' }, names: { E40: 'Share of the profit that is left after tax: 1 minus the tax rate' }, lib: [
        { ...one6('up-own-kept-plus-times', 'D2', '', `You added the tax percent on top of the profit after tax. ${base} After tax only (1 − tax rate) of the EBIT is left. So use 1 MINUS the tax rate, and divide by it.`, F), over: { E40: `=1+${t}`, D2: '=D1*E40' }, wrong: '=D1*E40' },
        one6('up-own-kept-plus', 'E40', `=1+${t}`, 'You used 1 PLUS the tax rate. The tax is taken off the profit, so what is left is 1 minus the tax rate.', FK),
        one6('up-own-kept-times', 'D2', '=D1*E40', `You multiplied, so the tax is taken off once more. ${left} So the EBIT must be BIGGER than this profit: divide.`, F),
      ] },
      { alt: { E41: `=D1*${t}/(1-${t})`, D2: '=D1+E41' }, names: { E41: 'Tax in money: the EBIT with tax minus the profit after tax' }, lib: [
        one6('up-own-tax-low', 'E41', `=D1*${t}`, `You took the tax percent of the profit AFTER tax. ${base}`, FT),
        one6('up-own-tax-value', 'E41', `=${V}*${t}`, val, FT),
        { ...one6('up-own-tax-off', 'D2', '', `You took the tax off the profit after tax. ${left} So the EBIT must be bigger than this profit.`, F), over: { E41: `=D1*${t}`, D2: '=D1-E41' }, wrong: '=D1-E41' },
      ] },
    ];
  },
  'recapitalisation': (ex, d, ref) => {
    const [, D, , t] = /\(([A-Z]\d+)\/D4\)(\*)\(1-([A-Z]\d+)\)/.exec(ref.cells.D5 || '') || [], rd = (/\*([A-Z]\d+)\*\(1-/.exec(ref.cells.D8 || '') || [])[1]; if (!D || !rd) return [];
    return [
      one6('weights-from-equity', 'D8', `=D5+${D}/D4*${rd}*(1-${t})`, 'You divided the debt by the EQUITY, and you counted the cost of equity in full. In an average the two weights must be parts of the WHOLE firm, and together they make 100%.', 'WACC = equity / firm value × cost of equity + debt / firm value × interest rate × (1 − tax rate).'),
      ...patch7(['ke-sign'], 'The extra return for the debt is taken AWAY in your formula, so the cost of equity falls. Debt makes the shares riskier, so shareholders want MORE than before. The extra must be added.', 'New cost of equity = return with no debt + (return with no debt − interest rate) × debt / equity × (1 − tax rate).'),
      ...patch7(['wacc-unchanged'], 'Your number is the old required return, as if the WACC did not change. With taxes the debt saves tax, so the firm is worth more and the WACC falls.', 'Each weight is a part of the value AFTER the borrowing: equity / that value × cost of equity + debt / that value × interest rate × (1 − tax rate).'),
    ];
  },
  'tax-vs-no-tax': (ex, d) => {
    const V = d.at(/Firm value/), ru = d.at(/Cost of equity/), D = d.at(/[Dd]ebt \(m\)|[Nn]ew debt/), rd = d.at(/Cost of debt|[Ii]nterest rate/); if (!V || !ru || !D || !rd) return [];
    const add = 'The extra return for the debt is taken AWAY in your formula, so the cost of equity goes down. Debt makes the shares riskier, so shareholders want MORE than before. The extra must be added.';
    return [
      one6('a-ratio-firm-value', 'D3', `=${ru}+(${ru}-${rd})*${D}/D1`, 'You divided the debt by the value of the WHOLE firm. The formula needs debt / equity: the risk of the debt is carried by the shareholders only, and after the buy-back they own less than the whole firm.', 'Cost of equity = old cost of equity + (old cost of equity − cost of debt) × debt / equity after the buy-back.'),
      one6('b-equity-as-a', 'D5', '=D2', 'You used the equity of part (a) again. With taxes the debt gives a tax saving, so the firm is worth more. That extra value belongs to the shareholders.', 'Equity with taxes = firm value with taxes − new debt.'),
      ...patch7(['spread-flipped'], add, 'Cost of equity = old cost of equity + (old cost of equity − cost of debt) × debt / equity.'),
      ...patch7(['bx-gap-turned'], add, 'Cost of equity = old cost of equity + (old cost of equity − cost of debt) × debt / equity × (1 − tax rate).'),
      ...patch7(['ax-b-none', 'bx-b-none'], 'You gave only the EXTRA return for the debt. Shareholders want this on top of the return that they already asked for without debt.'),
      ...patch7(['bx-t-plus'], 'You used 1 PLUS the tax rate. The tax saving makes the debt cheaper for the firm, so the extra return for the shareholders gets smaller, not bigger.'),
    ];
  },
  'mm2-tax': () => [
    ...patch7(['rl-sign'], 'The extra return for the debt is taken AWAY in your formula, so more debt gives a lower cost of equity. Debt makes the shares riskier, so shareholders want MORE. The extra must be added.'),
    ...patch7(['ux-below-none'], 'You added the debt part, but you did not divide. The top of the formula holds the return on the equity AND on the debt, so it must be shared out over both.'),
    ...patch7(['lx-r-old'], 'You used the debt-equity ratio of TODAY. The question asks for the cost of equity after the change. Then the firm has another mix of debt and equity, so the shareholders carry another risk.'),
  ],
};
Object.entries(more7).forEach(([id, g]) => { const f = more2[id]; more2[id] = (ex, d, ref) => [...g(ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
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
const half8 = {
  'mm2-tax': (d) => { const a = d.at(/^Debt-equity ratio$/), t = d.at(/^Tax rate$/), b = d.at(/^New debt-equity r/); return { sets: [{ D1: true, D2: true, D3: true, D5: true }], full: [[a, t], [a, t, b], [a]] }; },
  'mm2-no-tax': (d) => ({ full: [[d.at(/Debt share now/), d.at(/Debt share later/)]] }),
  'homemade': (d) => ({ full: [[d.at(/holding/), d.at(/Equity of levered/), d.at(/Debt of levered/)]] }),
};
// a part worked out in the head: 0.15 for 30,000 / 200,000
const head8 = {
  'homemade': (ex, d, ref) => {
    const E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), X = d.at(/holding/), no = (c) => parseFloat(String(d.raw[c]).replace(/,/g, '')), short = (v) => isFinite(v) && +v.toPrecision(4) === v, s = +(no(X) / no(E)).toPrecision(12), k = +(no(D) / no(E)).toPrecision(12);
    const o = { ...(short(s) ? { D2: `=D1*(${s})` } : {}), ...(short(k) ? { D4: `=${X}*(${k})` } : {}) };
    return Object.keys(o).length ? [{ alt: { ...ref.cells, ...o }, names: {}, lib: [] }] : [];
  },
};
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
    lits.forEach(([t, say], i) => {
      const put = (f) => f.replace(rx(c), (m, a) => a + t);
      Object.keys(cells).forEach((s) => { if (has(String(cells[s]), c)) out.push({ id: `slip-${c}-${i}`, step: s, wrong: put(String(cells[s])), own: 1, why: say, fix }); });
      all.forEach(([e, f]) => { const g = /[A-Z]\d+:/.test(f) ? f : deep(f); [f, ...(g !== f && g.length < 300 && !g.includes('()') && has(g, c) ? [g] : [])].forEach((h, j) => { if (has(h, c)) pairs.push({ id: `${e.id}+slip-${c}-${i}${j ? 'a' : ''}`, step: e.step, wrong: '=' + put(h), own: 1, two: true, why: `There are two mistakes. One: ${low(e.why)} Two: ${low(say)}`, fix: `${e.fix || ''} ${fix}`.trim() }); }); });
    });
  });
  const M = new SheetModel({ ...d.raw, ...cells }), at = (m, c) => { try { return m.value(c); } catch (_) { return NaN; } }, live = (e) => { const w = at(new SheetModel({ ...d.raw, ...cells, [e.step]: e.wrong }), e.step), v = at(M, e.step); return typeof w === 'number' && isFinite(w) && Math.abs(w - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); };
  // the same number twice: only the first text stays (the order of the list decides, as for a single mistake)
  const seen = new Set(all.map(([e, x]) => `${e.step}|${(+at(new SheetModel({ ...d.raw, ...cells, [e.step]: '=' + x }), e.step)).toPrecision(9)}`)), only = pairs.filter((e) => { const k = e.step + '|' + (+at(new SheetModel({ ...d.raw, ...cells, [e.step]: e.wrong }), e.step)).toPrecision(9); return seen.has(k) ? false : seen.add(k); });
  const thin = only.length <= max ? only : only.filter((_, i) => Math.floor((i * max) / only.length) !== Math.floor(((i - 1) * max) / only.length));
  return [{ alt: { ...cells }, names: {}, lib: [...out, ...thin].filter(live) }];
};
const nine = {
  'break-even-ebit': (ex, d) => {
    const N = d.at(/Shares outstanding/);
    return [e1('be-ratio-turned', 'D6', `=D4*D2/${N}`, 'The two share numbers changed places: you multiplied by the shares bought back and divided by all the shares. The answer is then even smaller than the interest, and the firm would not earn enough to pay it.', 'Break-even EBIT = yearly interest × shares outstanding / shares bought back.')];
  },
  'tax-shield': (ex, d) => {
    const t = d.at(/^Tax rate/), D = d.at(/^Debt/), i = d.at(/^Interest rate/);
    return [e1('pv-of-debt-tax', 'D3', `=${D}*${t}/${i}`, 'The yearly saving that you divide here is the tax rate times the whole DEBT. The debt itself is no cost. Only the interest on it saves tax.', 'First yearly tax saving = debt × interest rate × tax rate. Then divide it by the interest rate.')];
  },
  'recapitalisation': (ex, d) => {
    const ru = d.at(/^Required return/), rd = d.at(/^Interest rate/), D = d.at(/^New debt/), t = d.at(/^Tax rate/), f = 'Equity after the buy-back = value with debt − new debt.';
    return [e1('equity-is-vu', 'D4', '=D2', 'This is the whole value of the firm with no debt. After the buy-back the shareholders own less: the lenders have a claim for the new debt, and only the tax saving is added.', f),
      { id: 'wacc-unchanged', step: 'D8', over: { D5: `=${ru}+(${ru}-${rd})*(${D}/D4)`, D8: `=D6*D5+D7*${rd}` }, why: 'Your WACC is the same as the old required return. That is only true in a world without taxes. With taxes the debt saves tax, so the firm is worth more and the WACC falls.', fix: 'WACC = equity share × cost of equity + debt share × interest rate × (1 − tax rate), with the shares after the borrowing. The cost of equity needs the (1 − tax rate) too.' }];
  },
  'beta': (ex, d) => (parseFloat(d.raw[d.at(/^New debt-equity/)]) !== 1 ? [] : [e1('wacc-debt-only', 'D6', `=${d.at(/^Borrowing rate/)}*(1-${d.at(/^Tax rate/)})`, 'The equity gets no weight at all in your WACC, so only the cost of debt is left. The debt-equity ratio compares debt with equity. It is not the share of debt in the whole firm.', 'Debt share = ratio / (1 + ratio). Equity share = 1 / (1 + ratio).')]),
  'homemade': (ex, d) => {
    const E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), X = d.at(/holding/), I = d.at(/^EBIT/), f = "Loan = holding × (debt / equity) of the levered firm.";
    return [
      e1('borrow-equity-share', 'D4', `=${X}*${E}/(${E}+${D})`, 'You multiplied the holding by the EQUITY share of the levered firm. The loan must copy the debt: for each krone of own money the investor borrows as much as the firm has debt for each krone of equity.', f),
      e1('return-over-ebit', 'D3', `=D2/${I}`, 'You divided by the EBIT of the firm. The return says what the investor gets for each krone of own money, so divide by the holding.', "Return = cash flow to the investor / holding."),
    ];
  },
  'mm2-no-tax': (ex, d) => {
    const W = d.at(/^WACC/), B = d.at(/[Bb]orrowing rate/), a = d.at(/Debt share now/), b = d.at(/Debt share later/), why = 'The brackets are missing. Excel multiplies first, so only the borrowing rate is multiplied by debt-to-equity. The whole difference (WACC − borrowing rate) must be multiplied by it.', f = 'Cost of equity = WACC + (WACC − borrowing rate) × debt-to-equity, with the brackets.';
    return [['D3', 'D1', a, 'now'], ['D4', 'D2', b, 'later']].flatMap(([s, k, x, n]) => [e1(`no-gap-bracket-${n}`, s, `=${W}+${W}-${B}*${k}`, why, f), e1(`no-gap-bracket-share-${n}`, s, `=${W}+${W}-${B}*${x}`, `There are two mistakes. ${why} And you used the debt SHARE. Debt-to-equity is debt share / (1 − debt share).`, f)]);
  },
  'mm2-tax': (ex, d) => {
    const kd = d.at(/cost of debt/), T = d.at(/^Tax rate/), N = d.at(/^New debt-equity/), W = d.at(/^WACC/), f = '(Cost of equity + cost of debt × ratio after tax) / (1 + ratio after tax).';
    return [{ id: 'ex-not-divided+from-re', step: 'D7', over: { D4: `=${W}-D2*D3`, D7: `=D4+(D4-${kd})*${N}*(1-${T})` }, two: true, own: 1, why: 'There are two mistakes. In the cost of equity you did not divide by the equity share. And here you started from the cost of equity of today, which already has the old debt in it.', fix: 'Divide by the equity share first. Then start this step from the cost of equity with no debt.' }, e1('ru-plain-average', 'D6', `=D1*D4+D2*${kd}`, 'You took the average of the cost of equity and the cost of debt, with their shares in the firm. That gives the cost of equity with no debt only in a world WITHOUT taxes. Here the debt also saves tax, so the ratio must be taken after tax: debt-equity ratio × (1 − tax rate).', f)];
  },
};
// ---- end of round 9 ----
const list8 = extend(lib, more, more2);
// ==== round 10: with a debt-equity ratio of 1 the two weights are the same number. In the layouts with typed numbers both
// were written 1/(1+1), and the app then took one weight for the other in the new formula. The ratio stays a cell there.
const ratioCell = (d, l) => {
  const a = d.at(/^Debt-equity ratio$/); if (parseFloat(d.raw[a]) !== 1) return l;
  const flat = (f) => String(f).replace(/[()\s]/g, '');
  return l.map((e) => { if (!e.alt) return e; const alt = { D2: '', D1: '', ...e.alt }; ['D1', 'D2'].forEach((c) => { if (!alt[c]) delete alt[c]; }); Object.keys(alt).forEach((c) => { alt[c] = String(alt[c]).replace(/\(1\)(?!\d)/g, a); });
    if (alt.D1 && !/[A-Z]/.test(alt.D1)) alt.D1 = `=1/(1+${a})`; if (alt.D2 && !/[A-Z]/.test(alt.D2)) alt.D2 = `=${a}/(1+${a})`;
    if (alt.D5 && !alt.D5.includes(a)) alt.D5 = /^=1\*/.test(flat(alt.D5)) ? String(alt.D5).replace('1', a) : `=${a}*(1-${d.at(/^Tax rate$/)})`; return { ...e, alt }; });
};
// ==== round 11: more slips in the helper cells of the student (a cell of its own for the interest, for one part of a formula, for a tax in money)
const L11 = (alt, names, lib) => ({ alt, names, lib: lib.filter(Boolean) });
const eleven = {
  'break-even-ebit': (ex, d) => {
    const N = d.at(/Shares outstanding/), S = d.at(/Share price/), B = d.at(/New debt/), r = d.at(/Interest rate/), E = d.at(/Expected EBIT/), FI = 'Interest for one year = new debt × interest rate.', FE = '(Expected EBIT − interest) / shares that are left.';
    return [
      e1('int-month', 'D4', `=${B}*${r}/12`, 'You worked out the interest of ONE month. The EBIT is the profit of a whole year, so the interest must be for a whole year too. The interest rate already is per year.', FI),
      e1('int-on-shares', 'D4', `=${N}*${S}*${r}`, 'You took the interest on the value of all the shares. Shares cost no interest. The firm pays interest only on the money it borrows.', FI),
      e1('int-on-left', 'D4', `=(${N}*${S}-${B})*${r}`, 'You took the interest on the value of the shares that are left. Shares cost no interest. The firm pays interest only on the money it borrows.', FI),
      L11({ E1: `=${E}-D4`, D5: '=E1/D3' }, { E1: 'Profit after interest: expected EBIT minus the yearly interest' }, [
        e1('own-rate-as-tax', 'E1', `=${E}*(1-${r})`, 'You took the interest rate off the EBIT, as if it was a tax. Interest is a percentage of the borrowed money, not of the profit.', 'Profit after interest = expected EBIT − new debt × interest rate.'),
        e1('own-interest-added', 'E1', `=${E}+D4`, 'You added the interest. The firm must PAY it, so it makes the profit smaller.', 'Profit after interest = expected EBIT − interest.'),
        e1('own-debt-off', 'E1', `=${E}-${B}`, 'You took off the whole debt. In one year the firm only pays the interest on it.', 'Profit after interest = expected EBIT − new debt × interest rate.'),
      ]),
      L11({ E4: `=1/${N}`, E5: '=1/D3', E6: '=E5-E4', D6: '=D4*E5/E6' }, { E4: 'EPS that each krone of EBIT gives with no debt: 1 divided by the shares outstanding', E5: 'EPS that each krone of EBIT gives with the debt plan: 1 divided by the shares left', E6: 'Difference: 1 divided by the shares left, minus 1 divided by the shares outstanding' }, [
        e1('own-inverse-sum', 'E6', '=E5+E4', 'You look for the EBIT where both plans give the same EPS. Then you compare the two plans, so you need the DIFFERENCE between them, not the sum.', '1 / shares left − 1 / shares outstanding.'),
      ]),
    ];
  },
  'homemade': (ex, d) => {
    const E = d.at(/Equity of levered/), D = d.at(/Debt of levered/), X = d.at(/holding/), r = d.at(/[Ii]nterest|[Bb]orrowing rate/), I = d.at(/^EBIT/), F = 'Return = (EBIT − interest) / equity of the levered firm.';
    return [L11({ E22: `=D1/${E}`, D3: '=E22', D2: `=E22*${X}` }, { E22: 'Return for each krone of shares: net income divided by the equity of the levered firm' }, [
      e1('own-return-no-interest', 'E22', `=${I}/${E}`, 'You divided the whole EBIT by the equity. But the levered firm first pays interest on its debt. Only what is left belongs to the shareholders.', F),
      e1('own-return-all', 'E22', `=D1/(${E}+${D})`, 'You divided by the value of the whole firm. The net income belongs to the shareholders only, so divide it by the equity.', F),
      e1('own-return-plus', 'E22', `=(${I}+${r}*${D})/${E}`, 'You added the interest. The firm must PAY it, so it is taken off the EBIT.', F),
    ])];
  },
  'mm2-no-tax': (ex, d) => {
    const a = d.at(/Debt share now/), b = d.at(/Debt share later/), F = 'Debt-to-equity = debt share / (1 − debt share).';
    const plus = 'You divided by 1 PLUS the debt share. The debt share is a part of the whole firm, so the part that is equity is 1 MINUS the debt share.';
    return [e1('own-de-plus-later', 'D2', `=${b}/(1+${b})`, plus, F), e1('own-de-plus-now', 'D1', `=${a}/(1+${a})`, plus, F)];
  },
  'unlevered-value': (ex, d) => {
    if (!d.has(/^EBIT/)) return [];
    const B = d.at(/^EBIT/), t = d.at(/^Tax rate/), r = d.at(/^Required return/), F = 'Firm value = net income / required return.', tw = `${B}*${t}`;
    return [L11({ E14: `=${B}/${r}*${t}`, D2: `=${B}/${r}-E14` }, { E14: 'Value today of all the tax: the value before tax times the tax rate' }, [
      e1('own-tax-one-year', 'E14', `=${tw}`, 'This is the tax of ONE year only. The firm pays this tax every year for ever. The value before tax counts all years, so the tax must count all years too.', 'Tax of all years, valued today = value before tax × tax rate.'),
      e1('own-value-tax-added', 'D2', `=${B}/${r}+E14`, 'You added the tax. The firm must pay it, so it makes the value smaller.', 'Firm value = value before tax − value of the tax.'),
    ]),
    // the tax in money stands in a cell of its own and is right: only the last cell forgets it
    L11({ E15: `=${tw}`, D1: `=${B}-E15`, D2: `=D1/${r}` }, { E15: 'Tax in money: EBIT times the tax rate' }, [
      e1('ebit-over-r~own', 'D2', `=${B}/${r}`, 'You divided the EBIT by the required return. The EBIT is the profit BEFORE tax. The shareholders only get the net income, the profit after tax.', F),
      e1('tax-over-r~own', 'D2', `=E15/${r}`, 'You valued the TAX. That money goes to the state. The shareholders get the net income, the profit after tax.', F),
    ])];
  },
  'tax-shield': (ex, d) => {
    const B = d.at(/^EBIT/), t = d.at(/^Tax rate/);
    return [L11({ E31: `=${B}*${t}`, E32: `=${B}-D1`, E33: `=E32*${t}`, D2: '=E31-E33' }, { E31: 'Tax without debt: EBIT times the tax rate', E32: 'Profit before tax: EBIT minus the interest', E33: 'Tax with debt: profit before tax times the tax rate' }, [
      e1('own-interest-on-top', 'E32', `=${B}+D1`, 'You added the interest to the EBIT. Interest is a cost for the firm, so it makes the profit SMALLER. That is why the firm pays less tax.', 'Profit before tax = EBIT − interest.'),
      e1('own-debt-off', 'E32', `=${B}-${d.at(/^Debt/)}`, 'You took off the whole debt. Only the interest is a cost of the year.', 'Profit before tax = EBIT − interest.'),
    ])];
  },
  'recapitalisation': (ex, d, ref) => {
    const B = d.at(/^New debt/), t = d.at(/^Tax rate/), rd = d.at(/^Interest rate/), ru = d.at(/^Required return/), n = '=1.7390851332', w = 'You divided by the OLD value of the firm, the one with no debt. After the borrowing the firm is worth more, because the debt saves tax. Equity and debt together are this new value, so only then the two weights add up to 1.';
    return [
      { id: 'weights-old-value', step: 'D7', over: { D6: '=D4/D2', D7: `=${B}/D2` }, why: w, fix: 'Weights: equity / value with debt, and debt / value with debt.' },
      e1('weight-e-old', 'D6', '=D4/D2', w, 'Equity weight = equity / value with debt.'), e1('weight-d-old', 'D7', `=${B}/D2`, w, 'Debt weight = debt / value with debt.'),
      L11({ D6: n, D7: n, E44: `=${B}/D4`, D5: `=${ru}+(${ru}-${rd})*E44*(1-${t})`, D8: `=D4/D3*D5+${B}/D3*${rd}*(1-${t})` }, { E44: 'Debt-equity ratio after the buy-back: new debt divided by the equity' }, [
        e1('own-de-is-dv', 'E44', `=${B}/D3`, 'You divided the debt by the value of the whole firm. The cost of equity needs debt compared with EQUITY.', 'Debt-equity ratio = new debt / equity after the buy-back.'),
        e1('own-de-vu', 'E44', `=${B}/D2`, 'You divided the debt by the old value of the firm. The cost of equity needs debt compared with the EQUITY after the buy-back.', 'Debt-equity ratio = new debt / equity after the buy-back.'),
      ]),
    ];
  },
  'mm2-tax': (ex, d) => {
    const kd = d.at(/cost of debt/), a = d.at(/^Debt-equity ratio$/), F = '(Cost of equity + cost of debt × ratio after tax) / (1 + ratio after tax).', w = 'You divided by 1 MINUS the ratio. The bottom counts all the money in the firm for each krone of equity: 1 krone of equity PLUS the debt.';
    return [e1('own-ru-minus', 'D6', `=(D4+${kd}*D5)/(1-D5)`, w, F), e1('own-ru-minus-top', 'D6', `=(D4-${kd}*D5)/(1+D5)`, 'You subtracted the debt part in the top. The firm as a whole pays the shareholders AND the lenders, so the two parts are added.', F), e1('own-ru-minus-raw', 'D6', `=(D4+${kd}*${a})/(1-${a})`, `${w} And the ratio must be taken after tax: ratio × (1 − tax rate).`, F)];
  },
};
const live11 = (ref, d) => (e) => { const at = (c) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...c }).value(e.step); } catch (_) { return NaN; } }; if (e.alt) return true; const u = at(e.over || { [e.step]: e.wrong }), v = at({}); return ref.cells[e.step] !== undefined && isFinite(u) && Math.abs(u - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); };
const base11 = Object.fromEntries(Object.entries(list8).map(([id, f]) => [id, (ex, d, ref) => { const n9 = nine[id] ? nine[id](ex, d, ref) : [], ids = new Set(n9.map((e) => e.id)), l = stack10(ref, d, [...n9, ...f(ex, d, ref).filter((e) => !ids.has(e.id))]); const all = [...l, ...(head8[id] ? head8[id](ex, d, ref) : []), ...semi8(ref, d, half8[id] ? half8[id](d) : {}, l), ...twin10(ref, d, l), ...slip9(ref, d, l)]; return id === 'mm2-tax' ? ratioCell(d, all) : all; }]));
export default Object.fromEntries(Object.entries(base11).map(([id, f]) => [id, !eleven[id] ? f : (ex, d, ref) => { const l = f(ex, d, ref); let n = []; try { n = eleven[id](ex, d, ref).filter(Boolean).filter(live11(ref, d)); } catch (x) { if (globalThis.__XP_STRICT) throw x; n = []; } return [...n.filter((e) => !e.alt), ...l, ...n.filter((e) => e.alt)]; }]));
