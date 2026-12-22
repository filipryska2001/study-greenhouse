// Lecture 1: financial statements (Ch 3) and the time value of a single sum (Ch 4).
import { n, s, p, ps } from '../core.js';
import { firm, person, withHints } from './h.js';
import REFS from '../refs/l1.js';

const recap = `
<h3>Words you need</h3>
<div class="formulas">
  <div><b>Assets</b>: everything the firm owns. <b>Current assets</b> (CA) become cash within a year. They are cash, <b>inventory</b> (goods that wait to be sold) and <b>receivables</b> (money that customers still owe the firm). <b>Fixed assets</b> are used for many years, such as buildings and machines.</div>
  <div><b>Liabilities</b>: everything the firm owes. <b>Current liabilities</b> (CL) must be paid within a year.</div>
  <div><b>Depreciation</b>: buildings and machines lose value every year. The firm writes this loss down as a cost. But it pays nobody for it, so no cash leaves the firm. <b>Net fixed assets</b> is what is left of their value after depreciation.</div>
  <div><b>COGS</b>: what it cost to make or buy the goods that were sold. <b>SG&amp;A</b>: the cost of selling and of running the office.</div>
</div>
<h3>Chapter 3: Financial statements and cash flow</h3>
<div class="formulas">
  <div><b>The goal of a firm</b> in finance: make the owners' shares worth as much as possible today. A high profit this year, high sales or low debt are not goals in themselves.</div>
  <div><b>Equity</b> (what belongs to the owners) = Total assets − Total liabilities. (TA = total assets, TL = total liabilities.)</div>
  <div>The <b>balance sheet</b> is a list of what the firm owns and what it owes on one day. A number from this list is called a <b>book value</b>. The book value of equity can be below 0.</div>
  <div>The <b>market value</b> is what something is worth to investors today. The market value of equity cannot go below 0, because the owners of a company do not have to pay its debts with their own money. If the shares trade on a stock exchange: market value of equity = number of shares × share price. If you only know what the assets and the debts are worth today: market value of equity = max(TA − TL, 0), so TA − TL, but never less than 0.</div>
  <div><b>Income statement</b>: Sales − COGS − SG&amp;A − Depreciation = <b>EBIT</b>; EBIT − Interest = <b>EBT</b>; EBT − Taxes = <b>Net income</b>. EBIT is profit before interest and tax. EBT is profit before tax. If EBT is below 0, the tax is 0 (no refund).</div>
  <div><b>Operating cash flow</b> (cash from the daily business): OCF = EBIT + Depreciation − Taxes. Depreciation is added back because no cash left the firm. Net income is not the same as cash. For example, a sale counts at once, even if the customer pays later.</div>
  <div><b>Net working capital</b>: NWC = Current assets − Current liabilities. Change: ΔNWC = NWC this year − NWC last year. A plus means more cash is tied up in the daily business. A minus means cash was set free.</div>
  <div><b>Net capital spending</b> (money spent on fixed assets) = Net fixed assets at the end − Net fixed assets at the start + Depreciation. You add depreciation because it made the end number smaller, but nothing was sold.</div>
  <div><b>Cash flow identity</b>: the cash the firm's assets produce goes to its lenders and its owners. CF from assets = OCF − Net capital spending − ΔNWC = CF to creditors + CF to shareholders</div>
  <div>CF to creditors (lenders) = Interest − Net new borrowing. CF to shareholders (owners) = Dividends − Net new equity. Net new borrowing = new loans − loans paid back. Net new equity = money from selling new shares − money spent on buying back own shares. Keep the sign: a minus means that this group gave the firm more cash than it got.</div>
</div>
<h3>Ratios and Du Pont</h3>
<div class="formulas">
  <div><b>Can the firm pay its short-term bills?</b> Current = CA/CL; Quick = (CA − Inventory)/CL; Cash ratio = Cash/CL. A current ratio above 1 means that the current assets cover the short-term bills.</div>
  <div><b>How hard do the assets work?</b> Total asset turnover = Sales/TA; Inventory turnover = COGS/Inventory; Receivables turnover = Sales/Receivables. Inventory is counted at what the goods <b>cost</b>, so it goes with COGS. Receivables are counted at the <b>selling price</b>, so they go with sales. The answer is a number of times per year: how often the inventory is sold, or how often customers pay their bills.</div>
  <div><b>How much debt does the firm use?</b> Total debt (TD) = TA − TE, so it includes the current liabilities. Total debt ratio = TD/TA; D/E = TD/TE; Equity multiplier = TA/TE = 1 + D/E; Times interest earned = EBIT/Interest</div>
  <div><b>How profitable is it?</b> Profit margin = NI/Sales; ROA = NI/TA; ROE = NI/TE</div>
  <div><b>Du Pont</b>: ROE = Profit margin × Total asset turnover × Equity multiplier</div>
  <div><b>Tobin's Q</b> = (Market value of equity + Book value of debt) / Book value of total assets. It compares what investors pay for the firm with what its assets are worth on the balance sheet.</div>
</div>
<h3>Chapter 4: Time value of a single sum</h3>
<div class="formulas">
  <div><b>Future value</b> (what money today grows to): FV = PV × (1 + r)<sup>t</sup> &nbsp; Excel: <code>=FV(r, t, 0, -PV)</code></div>
  <div><b>Present value</b> (what a future amount is worth today): PV = FV / (1 + r)<sup>t</sup> &nbsp; Excel: <code>=PV(r, t, 0, -FV)</code></div>
  <div><b>Rate</b> (the yearly return): r = (FV/PV)<sup>1/t</sup> − 1 &nbsp; Excel: <code>=RATE(t, 0, -PV, FV)</code></div>
  <div><b>Periods</b> (how many years it takes): t = ln(FV/PV) / ln(1 + r) &nbsp; Excel: <code>=NPER(r, 0, -PV, FV)</code> ln is the natural logarithm. You need it because t is a power: ln((1 + r)<sup>t</sup>) is the same as t × ln(1 + r). So you can divide by ln(1 + r) and t stands alone.</div>
  <div><b>Rule of 72</b> (a quick guess): the number of years until money doubles ≈ 72 / the rate in percent. At 6% per year it takes about 72 / 6 = 12 years.</div>
  <div><b>Simple interest</b>: FV = PV × (1 + r × t). You only earn interest on the first amount. With <b>compound interest</b> you also earn interest on earlier interest.</div>
</div>
<p class="tip">Excel's PV and FV treat money you pay as negative and money you receive as positive. So the result often comes out negative. Put a minus in front of the amount (or of the result) to get a positive answer.</p>
`;

const T = [0.22, 0.25, 0.28, 0.30];

const income = {
  id: 'income', title: 'Income statement: net income and OCF', ch: 'Ch 3',
  gen(r) {
    const S = r.step(400000, 1500000, 10000);
    const loss = r.chance(0.4);
    const cogs = Math.round(S * r.step(0.55, 0.72, 0.01) / 1000) * 1000;
    const sga = Math.round(S * r.step(0.08, 0.14, 0.01) / 1000) * 1000;
    const dep = Math.round(S * (loss ? r.step(0.15, 0.24, 0.01) : r.step(0.04, 0.09, 0.01)) / 1000) * 1000;
    const int = Math.round(S * r.step(0.02, 0.08, 0.01) / 1000) * 1000;
    const t = r.pick(T);
    const ebit = S - cogs - sga - dep, ebt = ebit - int, tax = Math.max(0, ebt * t), ni = ebt - tax;
    const ocf = ebit + dep - tax;
    const niWrongTax = ebt * (1 - t);
    return {
      text: `<p>${firm(r)} sold goods for ${n(S, 0)} last year. The goods cost ${n(cogs, 0)} to produce, and selling and administration cost another ${n(sga, 0)}. Depreciation on buildings and machines was ${n(dep, 0)}, and the firm paid ${n(int, 0)} in interest to its bank. The tax rate is ${ps(t)}, and there is no tax refund in a year with a loss.</p>
<p>What is EBIT, net income and operating cash flow (OCF)?</p>`,
      how: `This is an income statement. Build it from the top, one line at a time. Sales minus the costs and depreciation gives EBIT (profit before interest and tax). EBIT minus interest gives EBT (profit before tax). EBT minus tax gives net income. For the operating cash flow (cash from the daily business), start from EBIT, add depreciation back and subtract the tax paid. Depreciation is added back because it is a cost on paper only. No cash left the firm.`,
      vars: `Sales = ${n(S, 0)} · COGS (cost of the goods) = ${n(cogs, 0)} · SG&amp;A (selling and administration) = ${n(sga, 0)} · depreciation = ${n(dep, 0)} · interest = ${n(int, 0)} (you subtract it <b>after</b> EBIT) · t (tax rate) = ${ps(t)}${ebt < 0 ? ' · look at the sign of the profit before tax before you work out the tax' : ''}`,
      data: [['Sales', S], ['Cost of goods sold', cogs], ['Selling and administration', sga], ['Depreciation', dep], ['Interest paid', int], ['Tax rate', ps(t)]],
      answers: [
        { label: 'Profit before interest and tax (EBIT)', value: ebit, kind: 'money', mistakes: [
          { value: ebit - int, msg: 'You subtracted interest. EBIT means earnings <i>before</i> interest and taxes. So leave interest out here. It comes one line later.' },
          { value: ebit + dep, msg: 'You did not subtract depreciation. Depreciation is a cost too, so take it off before you get EBIT. (Your number is called EBITDA.)' }] },
        { label: 'Net income', value: ni, kind: 'money', mistakes: ebt < 0 ? [
          { value: niWrongTax, msg: 'The profit before tax (EBT) is negative, so the firm pays no tax. You gave the firm tax money back, but the text says there is no refund. Set the tax to 0.' }] : [
          { value: ebit * (1 - t), msg: 'You did not subtract interest. Tax is paid on the profit after interest. First take EBIT minus interest, then work out the tax.' },
          { value: ebt, msg: 'This is the profit before tax (EBT). Now subtract the tax to get net income.' }] },
        { label: 'Operating cash flow (OCF)', value: ocf, kind: 'money', mistakes: [
          { value: ni + dep, msg: 'You took net income plus depreciation. But net income is after interest, so interest got subtracted. In this course OCF = EBIT + depreciation − taxes. Interest is money to the lenders. It is not part of the daily business.' },
          { value: ebit - tax, msg: 'You did not add depreciation back. Depreciation is a cost on paper only. No cash left the firm, so add it to EBIT.' },
          { value: ebit + dep - ebit * t, msg: 'You worked out the tax on EBIT. Use the tax the firm really paid. That is the tax on the profit after interest (EBT).' }] },
      ],
      steps: [
        { t: `Start at the top. Take sales and subtract the costs of running the business. EBIT = Sales − COGS − SG&amp;A − Depreciation = ${n(S, 0)} − ${n(cogs, 0)} − ${n(sga, 0)} − ${n(dep, 0)}`, v: n(ebit) },
        { t: `Now subtract the interest paid to the bank. This gives the profit before tax. EBT = EBIT − Interest = ${n(ebit, 0)} − ${n(int, 0)}`, v: n(ebt) },
        { t: ebt < 0 ? `The profit before tax is negative. A firm with a loss pays no tax, and there is no refund. So taxes = 0` : `Tax is paid on the profit before tax. Taxes = EBT × ${ps(t)} = ${n(ebt, 0)} × ${t}`, v: n(tax) },
        { t: `Subtract the tax. What is left belongs to the owners. Net income = EBT − Taxes = ${n(ebt, 0)} − ${n(tax, 0)}`, v: n(ni) },
        { t: `For the cash from the daily business, start from EBIT. Add depreciation back (no cash left the firm) and subtract the tax paid. OCF = EBIT + Depreciation − Taxes = ${n(ebit, 0)} + ${n(dep, 0)} − ${n(tax, 0)}`, v: n(ocf) },
        ...(ni < 0 && ocf > 0 ? [{ t: `Note: net income is negative but OCF is positive. Two reasons. Depreciation is a big cost on paper, but no cash left the firm. And interest is money to the lenders, so it is not counted in OCF.` }] : []),
      ],
    };
  },
};

const cfIdentity = {
  id: 'cf-identity', title: 'Cash flow identity: solve for new borrowing', ch: 'Ch 3',
  gen(r) {
    const ocf = r.step(40000, 200000, 1000);
    const capex = r.chance(0.5) ? 0 : r.step(10000, 80000, 1000);
    const dnwc = r.chance(0.5) ? 0 : r.step(-10000, 20000, 1000);
    const int = r.step(10000, 60000, 1000);
    const div = r.step(10000, 60000, 1000);
    const neq = r.chance(0.7) ? 0 : r.step(5000, 30000, 1000);
    const cfa = ocf - capex - dnwc;
    const cfs = div - neq;
    // CFA = (int - B) + cfs  -> B = int + cfs - cfa
    const B = int + cfs - cfa;
    return {
      text: `<p>Last year the operations of ${firm(r)} generated a cash flow of ${n(ocf, 0)}. The firm ${capex ? `spent ${n(capex, 0)} net on new fixed assets` : 'bought no new fixed assets'}, and its net working capital ${dnwc > 0 ? `rose by ${n(dnwc, 0)}` : dnwc < 0 ? `fell by ${n(-dnwc, 0)}` : 'did not change'}. It paid ${n(int, 0)} in interest to lenders and ${n(div, 0)} in dividends to shareholders${neq ? `, and it sold new shares for ${n(neq, 0)}` : ', and it issued no new shares'}.</p>
<p>What was the cash flow from assets? How much net new long-term borrowing must the firm have done (negative means it repaid debt)?</p>`,
      how: `This is the cash flow identity. The idea: all the cash the firm's assets produce must go to someone. It goes to the lenders (creditors) or to the owners (shareholders). So: cash flow from assets = cash flow to creditors + cash flow to shareholders. Cash flow from assets = OCF − net capital spending − ΔNWC. You know every number except the new borrowing. It is hidden inside the cash flow to creditors.`,
      vars: `OCF (cash from operations) = ${n(ocf, 0)} · net capital spending (money spent on fixed assets) = ${n(capex, 0)} · ΔNWC (change in net working capital) = ${n(dnwc, 0)}${dnwc < 0 ? ' (a fall is a negative number)' : ''} · CF to shareholders = dividends ${n(div, 0)} − new equity ${n(neq, 0)} · CF to creditors = interest ${n(int, 0)} − net new borrowing (unknown)`,
      data: [['Cash flow from operations', ocf], ['Net spending on fixed assets', capex], ['Change in net working capital', dnwc], ['Interest paid', int], ['Dividends paid', div], ['New shares sold', neq]],
      answers: [
        { label: 'Cash flow from assets', value: cfa, kind: 'money', mistakes: [
          { value: ocf - capex + dnwc, msg: 'You added the change in net working capital. When working capital goes up, the firm has tied up more cash. So you subtract it: CF from assets = OCF − net capital spending − ΔNWC.' },
          { value: ocf + capex - dnwc, msg: 'You added the spending on fixed assets. That is money going out of the firm, so subtract it from OCF.' }] },
        { label: 'Net new borrowing', value: B, kind: 'money', mistakes: [
          { value: -B, msg: 'The number is right but the sign is wrong. CF to creditors = interest − net new borrowing. Turn it around: net new borrowing = interest − CF to creditors.' },
          { value: int + div - neq - ocf, msg: 'You used OCF where you need the cash flow from assets. First subtract the spending on fixed assets and the change in net working capital from OCF.' }] },
      ],
      steps: [
        { t: `First find the cash the assets produced. Start with the cash from operations. Subtract what was spent on fixed assets and what was tied up in working capital. CF from assets = OCF − Net capital spending − ΔNWC = ${n(ocf, 0)} − ${n(capex, 0)} − (${n(dnwc, 0)})`, v: n(cfa) },
        { t: `Next, the cash that went to the owners. They got dividends, but they paid in money for new shares. CF to shareholders = Dividends − New equity = ${n(div, 0)} − ${n(neq, 0)}`, v: n(cfs) },
        { t: `The rest of the cash from assets went to the lenders. CF to creditors = CF from assets − CF to shareholders = ${n(cfa, 0)} − ${cfs < 0 ? `(${n(cfs, 0)})` : n(cfs, 0)}`, v: n(cfa - cfs) },
        { t: `Lenders get interest, but they hand over cash when the firm borrows more. CF to creditors = Interest − Net new borrowing. Turn it around: Net new borrowing = Interest − CF to creditors = ${n(int, 0)} − (${n(cfa - cfs, 0)})`, v: n(B) },
        { t: B > 0 ? `The number is positive. So the firm took ${n(B, 0)} more in new loans than it paid back.` : B < 0 ? `The number is negative. So the firm did not borrow more. It paid back ${n(-B, 0)} more than it took in new loans.` : 'The number is 0. So the firm paid back just as much as it borrowed.' },
      ],
    };
  },
};

const twoYear = {
  id: 'two-year', title: 'Two balance sheets: NWC, capital spending, borrowing', ch: 'Ch 3',
  gen(r) {
    const ca1 = r.step(800, 2000, 10), cl1 = r.step(400, 1200, 10), nfa1 = r.step(2000, 6000, 10), ltd1 = r.step(1000, 3000, 10);
    const ca2 = ca1 + r.step(-100, 300, 10), cl2 = cl1 + r.step(-100, 250, 10);
    const dep = r.step(300, 900, 10);
    const nfa2 = nfa1 + r.step(-200, 800, 10);
    const ltd2 = ltd1 + r.step(-300, 500, 10);
    const int = r.step(100, 400, 5);
    const newDebt = Math.max(ltd2 - ltd1, 0) + r.step(50, 400, 10);
    const e2 = ca2 + nfa2 - cl2 - ltd2;
    const dnwc = (ca2 - cl2) - (ca1 - cl1);
    const ncs = nfa2 - nfa1 + dep;
    const nnb = ltd2 - ltd1;
    const retired = newDebt - nnb;
    const cfc = int - nnb;
    return {
      text: `<p>These are the year-end balance sheets of ${firm(r)} for the last two years (in thousands):</p>
<table class="data"><tr><th></th><th>Year 1</th><th>Year 2</th></tr>
<tr><td>Current assets</td><td>${n(ca1, 0)}</td><td>${n(ca2, 0)}</td></tr>
<tr><td>Net fixed assets</td><td>${n(nfa1, 0)}</td><td>${n(nfa2, 0)}</td></tr>
<tr><td>Current liabilities</td><td>${n(cl1, 0)}</td><td>${n(cl2, 0)}</td></tr>
<tr><td>Long-term debt</td><td>${n(ltd1, 0)}</td><td>${n(ltd2, 0)}</td></tr></table>
<p>During year 2 the firm recorded depreciation of ${n(dep, 0)}, paid ${n(int, 0)} in interest, and took out new long-term loans of ${n(newDebt, 0)}.</p>
<p>Find the owners' equity at the end of year 2, the change in net working capital, net capital spending, how much long-term debt was repaid, and the cash flow to creditors.</p>`,
      how: `These are five small questions. Each one uses one simple rule from the balance sheet. Equity is what is left for the owners when all debts are subtracted from the assets. The other four compare the two years. A change is always year 2 minus year 1. For fixed assets you must add depreciation back. Depreciation made the fixed assets smaller on paper, even though nothing was sold.`,
      vars: `NWC (net working capital) = current assets − current liabilities, for each year · net capital spending = change in net fixed assets + depreciation (${n(dep, 0)}) · net new borrowing = change in long-term debt · new loans taken = ${n(newDebt, 0)} (before any repayments) · interest = ${n(int, 0)}`,
      data: [['Item', 'Year 1', 'Year 2'], ['Current assets', ca1, ca2], ['Net fixed assets', nfa1, nfa2], ['Current liabilities', cl1, cl2], ['Long-term debt', ltd1, ltd2], ['Depreciation, year 2', dep], ['Interest paid, year 2', int], ['New long-term loans, year 2', newDebt]],
      answers: [
        { label: "Owners' equity, year 2", value: e2, kind: 'money', mistakes: [{ value: ca2 + nfa2 - cl2, msg: 'You only subtracted the current liabilities. Long-term debt is also money the firm owes. Subtract it too.' }] },
        { label: 'Change in net working capital (NWC)', value: dnwc, kind: 'money', mistakes: [{ value: -dnwc, msg: 'You took year 1 minus year 2. A change is always the new year minus the old year: NWC year 2 − NWC year 1.' }] },
        { label: 'Net capital spending', value: ncs, kind: 'money', mistakes: [{ value: nfa2 - nfa1, msg: 'You forgot depreciation. Depreciation made the fixed assets smaller on paper. So the firm must have spent more than the change you see. Add depreciation: NFA year 2 − NFA year 1 + depreciation.' }, { value: nfa2 - nfa1 - dep, msg: 'You subtracted depreciation. It must be added. Depreciation lowered the fixed assets, so the firm spent that much more to end where it did.' }] },
        { label: 'Long-term debt repaid', value: retired, kind: 'money', mistakes: [{ value: nnb, msg: 'That is the net new borrowing (new loans minus repayments). The question asks for the repayments. Debt repaid = new loans taken − net new borrowing.' }] },
        { label: 'Cash flow to creditors', value: cfc, kind: 'money', mistakes: [{ value: int + nnb, msg: 'You added the new borrowing. When the firm borrows, cash comes <i>from</i> the lenders to the firm. So you subtract it: CF to creditors = interest − net new borrowing.' }] },
      ],
      steps: [
        { t: `Equity is what is left for the owners. Add up all assets in year 2 and subtract everything the firm owes. Equity₂ = CA₂ + NFA₂ − CL₂ − LTD₂ = ${n(ca2, 0)} + ${n(nfa2, 0)} − ${n(cl2, 0)} − ${n(ltd2, 0)}`, v: n(e2) },
        { t: `Net working capital is current assets minus current liabilities. Find it for each year, then take year 2 minus year 1. NWC₁ = ${n(ca1, 0)} − ${n(cl1, 0)} = ${n(ca1 - cl1, 0)}; NWC₂ = ${n(ca2, 0)} − ${n(cl2, 0)} = ${n(ca2 - cl2, 0)}; ΔNWC = NWC₂ − NWC₁`, v: n(dnwc) },
        { t: `How much did the firm spend on fixed assets? Take the change in net fixed assets and add depreciation back, because depreciation lowered the number on paper. Net capital spending = NFA₂ − NFA₁ + Depreciation = ${n(nfa2, 0)} − ${n(nfa1, 0)} + ${n(dep, 0)}`, v: n(ncs) },
        { t: `First see how much the long-term debt changed. Net new borrowing = LTD₂ − LTD₁ = ${n(ltd2, 0)} − ${n(ltd1, 0)} = ${n(nnb, 0)}. The firm took more new loans than that, so the rest was repaid. Debt repaid = New loans − Net new borrowing = ${n(newDebt, 0)} − ${nnb < 0 ? `(${n(nnb, 0)})` : n(nnb, 0)}`, v: n(retired) },
        { t: `Lenders received interest. But they gave the firm cash for the net new borrowing, so subtract that. CF to creditors = Interest − Net new borrowing = ${n(int, 0)} − ${nnb < 0 ? `(${n(nnb, 0)})` : n(nnb, 0)}`, v: n(cfc) },
        { t: `What the signs mean. ${dnwc < 0 ? 'NWC fell, so less cash is tied up in the daily business than a year ago. Keep the minus.' : dnwc > 0 ? 'NWC rose, so more cash is tied up in the daily business than a year ago.' : 'NWC did not change.'} ${cfc < 0 ? 'The cash flow to creditors is negative. The lenders gave the firm more new money than they got in interest. This is not a mistake, so keep the minus.' : cfc > 0 ? 'The cash flow to creditors is positive. The lenders got more cash from the firm than they gave.' : 'The cash flow to creditors is 0. The lenders got just as much cash as they gave.'}${e2 < 0 ? ' The equity is negative. On the balance sheet the firm owes more than it owns.' : ''}` },
      ],
    };
  },
};

// the short forms used in the solution lines, written out for the hints
const WORDS = { NI: 'net income', TA: 'total assets', TE: 'total equity', CA: 'current assets', CL: 'current liabilities', COGS: 'COGS (cost of the goods)', EBIT: 'EBIT (operating profit)' };
const inWords = (t) => t.replace(/\b(NI|TA|TE|CA|CL|COGS|EBIT)\b/g, (w) => WORDS[w]).replace(/\b(Sales|Inventory|Interest|Receivables|Cash|Total debt)\b/g, (w) => w.toLowerCase());
const RATIOS = [
  { k: 'current', label: 'Current ratio', f: (d) => d.ca / d.cl, how: (d) => `CA / CL = ${n(d.ca, 0)} / ${n(d.cl, 0)}` },
  { k: 'quick', label: 'Quick ratio', f: (d) => (d.ca - d.inv) / d.cl, how: (d) => `(CA − Inventory) / CL = (${n(d.ca, 0)} − ${n(d.inv, 0)}) / ${n(d.cl, 0)}`, wrong: (d) => [{ value: d.ca / d.cl, msg: 'That is the current ratio. For the quick ratio, first subtract inventory from current assets. Inventory can be slow to turn into cash.' }] },
  { k: 'cash', label: 'Cash ratio', f: (d) => d.cash / d.cl, how: (d) => `Cash / CL = ${n(d.cash, 0)} / ${n(d.cl, 0)}` },
  { k: 'tat', label: 'Total asset turnover', f: (d) => d.sales / d.ta, how: (d) => `Sales / TA = ${n(d.sales, 0)} / ${n(d.ta, 0)}` },
  { k: 'invt', label: 'Inventory turnover', f: (d) => d.cogs / d.inv, how: (d) => `COGS / Inventory = ${n(d.cogs, 0)} / ${n(d.inv, 0)}`, wrong: (d) => [{ value: d.sales / d.inv, msg: 'You put sales on top. Inventory turnover uses COGS (cost of goods sold) on top, because inventory is counted at cost.' }] },
  { k: 'rect', label: 'Receivables turnover', f: (d) => d.sales / d.rec, how: (d) => `Sales / Receivables = ${n(d.sales, 0)} / ${n(d.rec, 0)}` },
  { k: 'debt', label: 'Total debt ratio', f: (d) => (d.ta - d.te) / d.ta, how: (d) => `(TA − TE) / TA = (${n(d.ta, 0)} − ${n(d.te, 0)}) / ${n(d.ta, 0)}` },
  { k: 'de', label: 'Debt-equity ratio', f: (d) => (d.ta - d.te) / d.te, how: (d) => `Total debt / TE = (${n(d.ta, 0)} − ${n(d.te, 0)}) / ${n(d.te, 0)}` },
  { k: 'em', label: 'Equity multiplier', f: (d) => d.ta / d.te, how: (d) => `TA / TE = ${n(d.ta, 0)} / ${n(d.te, 0)}` },
  { k: 'tie', label: 'Times interest earned', f: (d) => d.ebit / d.int, how: (d) => `EBIT / Interest = ${n(d.ebit, 0)} / ${n(d.int, 0)}`, wrong: (d) => [{ value: d.ni / d.int, msg: 'You used net income. Use EBIT (profit before interest and tax). Interest is paid out of EBIT.' }] },
  { k: 'pm', label: 'Profit margin', f: (d) => d.ni / d.sales, kind: 'pct', how: (d) => `NI / Sales = ${n(d.ni, 0)} / ${n(d.sales, 0)}`, wrong: (d) => [{ value: d.ebit / d.sales, msg: 'You used EBIT. Profit margin uses net income (the profit after interest and tax) on top.' }] },
  { k: 'roa', label: 'Return on assets (ROA)', f: (d) => d.ni / d.ta, kind: 'pct', how: (d) => `NI / TA = ${n(d.ni, 0)} / ${n(d.ta, 0)}` },
  { k: 'roe', label: 'Return on equity (ROE)', f: (d) => d.ni / d.te, kind: 'pct', how: (d) => `NI / TE = ${n(d.ni, 0)} / ${n(d.te, 0)}`, wrong: (d) => [{ value: d.ni / d.ta, msg: 'You divided by total assets. That gives ROA. For ROE (return on equity), divide net income by total equity.' }] },
];

// per ratio: why these two numbers, and what the result says in words
const WHY = {
  current: ['Compare what becomes cash within a year with the bills of the same year.', (v) => `for each 1 of short-term bills the firm has ${s(v, 2)} of current assets.`],
  quick: ['Leave the inventory out, because it can take time to sell it.', (v) => `for each 1 of short-term bills the firm has ${s(v, 2)} of current assets, without the inventory.`],
  cash: ['Count only the cash the firm already has.', (v) => `for each 1 of short-term bills the firm has ${s(v, 2)} in cash.`],
  tat: ['See how much the firm sells for each 1 of assets.', (v) => `each 1 of assets creates ${s(v, 2)} of sales in a year.`],
  invt: ['Inventory is counted at what the goods cost. So put COGS on top, not sales.', (v) => `the firm sells and refills its inventory about ${s(v, 1)} times a year.`],
  rect: ['Receivables are sales that customers have not paid yet. So put sales on top.', (v) => `customers pay their bills about ${s(v, 1)} times a year. So the firm waits about ${n(365 / v, 0)} days for its money (365 days divided by the ratio).`],
  debt: ['Total debt is the part of the assets that the owners did not pay for: TA − TE.', (v) => `${p(v)} of the assets is paid for with borrowed money and unpaid bills.`],
  de: ['Total debt is TA − TE. Compare it with the money of the owners.', (v) => `for each 1 of the owners’ money there is ${s(v, 2)} of debt.`],
  em: ['Compare all assets with the money of the owners.', (v) => `each 1 of the owners’ money carries ${s(v, 2)} of assets.`],
  tie: ['Interest is paid out of EBIT, so put EBIT on top.', (v) => `EBIT is about ${s(v, 1)} times as big as the interest bill.`],
  pm: ['See how much of the sales is left after all costs, interest and tax.', (v) => `the firm keeps ${p(v)} of its sales as profit.`],
  roa: ['Compare the profit with everything the firm owns.', (v) => `the firm earns ${p(v)} on its assets.`],
  roe: ['Compare the profit with the money of the owners.', (v) => `the owners earn ${p(v)} on their money.`],
};

const ratios = {
  id: 'ratios', title: 'Financial ratios', ch: 'Ch 3',
  gen(r) {
    const sales = r.step(8000, 25000, 1);
    const cogs = Math.round(sales * r.step(0.5, 0.7, 0.01));
    const ebit = Math.round(sales * r.step(0.1, 0.22, 0.01));
    const int = Math.round(ebit * r.step(0.05, 0.2, 0.01));
    const t = r.pick(T);
    const ni = Math.round((ebit - int) * (1 - t));
    const ta = Math.round(sales * r.step(1.2, 2.2, 0.05));
    const ca = Math.round(ta * r.step(0.25, 0.4, 0.01));
    const inv = Math.round(ca * r.step(0.3, 0.55, 0.01));
    const rec = Math.round(ca * r.step(0.12, 0.25, 0.01));
    const cash = Math.round(ca * r.step(0.05, 0.15, 0.01));
    const cl = Math.round(ca * r.step(0.5, 0.85, 0.01));
    const te = Math.round(ta * r.step(0.3, 0.55, 0.01));
    const d = { sales, cogs, ebit, int, ni, ta, ca, inv, rec, cash, cl, te };
    const chosen = r.shuffle(RATIOS).slice(0, 4);
    return {
      text: `<p>A bank is looking at a loan application from ${firm(r)} and asks you for some key figures. The firm's year-end numbers (in thousands) are:</p>
<table class="data"><tr><td>Sales</td><td>${n(sales, 0)}</td><td>Total assets</td><td>${n(ta, 0)}</td></tr>
<tr><td>COGS</td><td>${n(cogs, 0)}</td><td>Current assets</td><td>${n(ca, 0)}</td></tr>
<tr><td>EBIT (operating profit)</td><td>${n(ebit, 0)}</td><td>&nbsp;&nbsp;of which inventory</td><td>${n(inv, 0)}</td></tr>
<tr><td>Interest</td><td>${n(int, 0)}</td><td>&nbsp;&nbsp;of which receivables</td><td>${n(rec, 0)}</td></tr>
<tr><td>Net income</td><td>${n(ni, 0)}</td><td>&nbsp;&nbsp;of which cash</td><td>${n(cash, 0)}</td></tr>
<tr><td></td><td></td><td>Current liabilities</td><td>${n(cl, 0)}</td></tr>
<tr><td></td><td></td><td>Total equity</td><td>${n(te, 0)}</td></tr></table>
<p>Calculate: ${chosen.map((x) => x.label.toLowerCase().replace('roa', 'ROA').replace('roe', 'ROE')).join(', ')}.</p>`,
      how: `A ratio is one number divided by another. Each ratio answers one question about the firm. The name often tells you which two numbers to use. Can the firm pay its short-term bills? Compare current assets with current liabilities. How hard do the assets work? Divide sales (or COGS) by the asset. How much debt is there? Compare debt, equity and total assets. How profitable is the firm? Put net income on top.${chosen.some((x) => x.k === 'debt' || x.k === 'de') ? ' Total debt is not in the table. Find it as total assets − total equity.' : ''}`,
      vars: chosen.map((x) => `${x.label} = ${inWords(x.how(d).split(' = ')[0])}`).join(' · '),
      data: [['Sales', sales], ['COGS', cogs], ['EBIT', ebit], ['Interest', int], ['Net income', ni], ['Total assets', ta], ['Current assets', ca], ['Inventory', inv], ['Receivables', rec], ['Cash', cash], ['Current liabilities', cl], ['Total equity', te]],
      answers: chosen.map((x) => ({ label: x.label + (x.kind === 'pct' ? ' (%)' : ' (times)'), value: x.f(d), kind: x.kind || 'num', mistakes: x.wrong ? x.wrong(d) : [] })),
      steps: chosen.map((x) => ({ t: `${WHY[x.k][0]} ${x.label} = ${x.how(d)}`, v: x.kind === 'pct' ? p(x.f(d)) : s(x.f(d), 4) })).concat({ t: `What the bank can read from this:<br>${chosen.map((x) => `${x.label}: ${WHY[x.k][1](x.f(d))}`).join('<br>')}` }),
    };
  },
};

const dupont = {
  id: 'dupont', title: 'Du Pont identity: split the ROE, or find net income', ch: 'Ch 3',
  gen(r) {
    if (r.chance(0.5)) {
      const sales = r.step(2000, 9000, 1), ta = Math.round(sales * r.step(0.5, 1.5, 0.01)), de = r.step(0.4, 2, 0.05), roe = r.step(0.08, 0.22, 0.005);
      const em = 1 + de, te = ta / em, ni = roe * te;
      return {
        text: `<p>${firm(r)} has sales of ${n(sales, 0)} and total assets of ${n(ta, 0)}. For every krone of equity the firm has ${s(de, 2)} kroner of debt, and the owners earn a return of ${ps(roe)} on their equity.</p><p>What is the equity multiplier, and what was the net income?</p>`,
        how: `You know the return on equity (ROE) and must find net income. ROE = net income / equity. So net income = ROE × equity. But the equity is not given. You can find it from the debt. The equity multiplier tells you how many kroner of assets there are per krone of equity: equity multiplier = total assets / equity = 1 + D/E. So equity = total assets / equity multiplier.`,
        vars: `D/E (debt divided by equity) = ${s(de, 2)}, from "${s(de, 2)} kroner of debt per krone of equity" · total assets = ${n(ta, 0)} · ROE (return on equity) = ${ps(roe)} · sales = ${n(sales, 0)} (you do not need it) · unknown: net income`,
        data: [['Sales', sales], ['Total assets', ta], ['Debt per krone of equity', de], ['Return on equity', ps(roe)]],
        answers: [
          { label: 'Equity multiplier', value: em, kind: 'num', mistakes: [{ value: de, msg: 'That is D/E. The equity multiplier is total assets / equity. Assets are equity plus debt, so it is 1 + D/E. Add the 1.' }] },
          { label: 'Net income', value: ni, kind: 'money', mistakes: [{ value: roe * ta, msg: 'You multiplied ROE by total assets. ROE is net income divided by <i>equity</i>. First find the equity: total assets / equity multiplier.' }, { value: roe * ta / de, msg: 'You divided total assets by D/E. Divide by the equity multiplier, which is 1 + D/E.' }] },
        ],
        steps: [
          { t: `For each krone of equity there are ${s(de, 2)} kroner of debt. So each krone of equity carries 1 + ${s(de, 2)} kroner of assets. Equity multiplier = 1 + D/E = 1 + ${s(de, 2)}`, v: s(em, 4) },
          { t: `Now find the equity. Divide total assets by the equity multiplier. Total equity = TA / equity multiplier = ${n(ta, 0)} / ${s(em, 4)}`, v: n(te) },
          { t: `ROE is net income divided by equity. So net income is ROE times equity. Net income = ROE × TE = ${roe} × ${n(te)}`, v: n(ni) },
          { t: `Check with the Du Pont formula. The three parts multiplied must give the ROE you started with. ROE = (NI/Sales) × (Sales/TA) × (TA/TE) = ${p(ni / sales)} × ${s(sales / ta, 4)} × ${s(em, 4)} = ${p(roe)}` },
        ],
      };
    }
    const sales = r.step(5000, 20000, 1), ni = Math.round(sales * r.step(0.04, 0.14, 0.005)), ta = Math.round(sales * r.step(1.2, 2.5, 0.05)), te = Math.round(ta * r.step(0.3, 0.6, 0.01));
    const pm = ni / sales, tat = sales / ta, em = ta / te, roe = pm * tat * em;
    return {
      text: `<p>The owners of ${firm(r)} want to understand where their return comes from. Last year the firm earned a net income of ${n(ni, 0)} on sales of ${n(sales, 0)}. It has total assets of ${n(ta, 0)}, of which ${n(te, 0)} is financed with equity.</p><p>Split the return on equity into its three Du Pont parts, and give the ROE.</p>`,
      how: `This is the Du Pont identity. It splits the return on equity (ROE) into three parts. Profit margin: how much profit is left from each krone of sales. Asset turnover: how many kroner of sales each krone of assets creates. Equity multiplier: how many kroner of assets each krone of equity carries. Multiply the three and you get ROE.`,
      vars: `Net income = ${n(ni, 0)} · sales = ${n(sales, 0)} · total assets = ${n(ta, 0)} · total equity = ${n(te, 0)}`,
      data: [['Net income', ni], ['Sales', sales], ['Total assets', ta], ['Total equity', te]],
      answers: [
        { label: 'Profit margin (%)', value: pm, kind: 'pct' },
        { label: 'Total asset turnover', value: tat, kind: 'num', mistakes: [{ value: ta / sales, msg: 'You have it upside down. Asset turnover is sales divided by total assets.' }] },
        { label: 'Equity multiplier', value: em, kind: 'num', mistakes: [{ value: te / ta, msg: 'You have it upside down. The equity multiplier is total assets divided by total equity.' }] },
        { label: 'ROE (%)', value: roe, kind: 'pct', mistakes: [{ value: ni / ta, msg: 'You divided net income by total assets. That is ROA. ROE is net income divided by equity. You can also multiply ROA by the equity multiplier.' }] },
      ],
      steps: [
        { t: `How much of each krone of sales is left as profit? Profit margin = NI / Sales = ${n(ni, 0)} / ${n(sales, 0)}`, v: p(pm) },
        { t: `How many kroner of sales does each krone of assets create? Total asset turnover = Sales / TA = ${n(sales, 0)} / ${n(ta, 0)}`, v: s(tat, 4) },
        { t: `How many kroner of assets does each krone of equity carry? Equity multiplier = TA / TE = ${n(ta, 0)} / ${n(te, 0)}`, v: s(em, 4) },
        { t: `Multiply the three parts to get the return on equity. ROE = ${p(pm)} × ${s(tat, 4)} × ${s(em, 4)} (the same as NI / TE)`, v: p(roe) },
        { t: `Where the return comes from: the firm keeps ${p(pm)} of its sales as profit, and each krone of assets creates ${s(tat, 2)} kroner of sales. Together this gives a return of ${p(pm * tat)} on all assets (ROA). But the owners paid for only a part of the assets. Each krone of equity carries ${s(em, 2)} kroner of assets. So the owners get ${p(roe)}.` },
      ],
    };
  },
};

const tobin = {
  id: 'tobin', title: "Tobin's Q", ch: 'Ch 3',
  gen(r) {
    const shares = r.step(50, 800, 0.01), price = r.step(10, 90, 0.01), debt = r.step(2000, 20000, 1), ta = r.step(10000, 45000, 1);
    const mve = shares * price, q = (mve + debt) / ta;
    const be = ta - debt;
    return {
      text: `<p>${firm(r)} is listed on the stock exchange. There are ${s(shares, 2)} million shares, and each trades at ${s(price, 2)}. The balance sheet shows total assets of ${n(ta, 0)} million and debt of ${n(debt, 0)} million.</p><p>What is the market value of the equity (in millions), and what is Tobin's Q? Use the book value of the assets (the number on the balance sheet) as an estimate of what it would cost to replace them, and the book value of debt as its market value.</p>`,
      how: `Tobin's Q compares two things. On top: what investors pay for the whole firm today. Below: what it would cost to buy all its assets again. What investors pay is the value of all shares (number of shares × share price) plus the debt. Do <b>not</b> use the equity from the balance sheet.`,
      vars: `Number of shares = ${s(shares, 2)} million · share price = ${s(price, 2)} · debt from the balance sheet = ${n(debt, 0)} million · total assets from the balance sheet = ${n(ta, 0)} million (used as the cost to replace the assets)${debt > ta ? '. The debt is bigger than the assets here. That can happen after years with losses. It does not change the formula' : ''}`,
      data: [['Number of shares (m)', shares], ['Share price', price], ['Debt on the balance sheet (m)', debt], ['Total assets on the balance sheet (m)', ta]],
      answers: [
        { label: 'Market value of equity (m)', value: mve, kind: 'money' },
        { label: "Tobin's Q", value: q, kind: 'num', mistakes: [{ value: (be + debt) / ta, msg: "You used the equity from the balance sheet. Tobin's Q needs the <i>market</i> value of equity: number of shares × share price." }, { value: mve / ta, msg: 'You left out the debt. The whole firm is worth the shares plus the debt. Add the debt on top before you divide.' }] },
      ],
      steps: [
        { t: `First find what all the shares are worth. Multiply the number of shares by the share price. Market value of equity = ${s(shares, 2)} × ${s(price, 2)}`, v: n(mve) },
        { t: `Add the debt to get the value of the whole firm. Then divide by the total assets from the balance sheet. Q = (market value of equity + debt) / total assets = (${n(mve)} + ${n(debt, 0)}) / ${n(ta, 0)}`, v: s(q, 4) },
        { t: `Q ${q > 1 ? 'is above 1. Investors pay more for the firm than its assets would cost to replace. They expect growth, or the firm has valuable things that are not on the balance sheet (a brand, know-how).' : 'is below 1. Investors pay less for the firm than its assets would cost to replace.'}` },
      ],
    };
  },
};

const lump = {
  id: 'lump', title: 'Future and present value of a single sum', ch: 'Ch 4',
  gen(r) {
    const rr = r.step(0.03, 0.12, 0.005), t = r.int(3, 30);
    if (r.chance(0.5)) {
      const pv0 = r.step(1000, 50000, 100), fv0 = pv0 * Math.pow(1 + rr, t);
      return {
        text: `<p>${person(r)} receives ${n(pv0, 0)} as a gift and puts it in an index fund that is expected to return ${ps(rr)} per year. The money is left untouched for ${t} years. How much is the investment expected to be worth then?</p>`,
        how: `There is one amount today and nothing is added later. The question asks what it is worth <b>in the future</b>. That is the future value (FV) of a single sum. Each year the money grows by the rate r, and the interest also earns interest. So FV = PV × (1 + r)<sup>t</sup>. PV is the present value: the amount today.`,
        vars: `PV (the amount today) = ${n(pv0, 0)} · r (the yearly return) = ${ps(rr)} · t (number of years) = ${t} · unknown: FV (the amount in the future)`,
        data: [['Amount today', pv0], ['Return per year', ps(rr)], ['Years', t]],
        answers: [{ label: 'Future value', value: fv0, kind: 'money', mistakes: [
          { value: pv0 * (1 + rr * t), msg: 'You added the same interest every year (simple interest). But the interest also earns interest. Multiply by (1 + r) once for every year: FV = PV × (1 + r)^t.' },
          { value: -fv0, msg: "The size is right but the sign is wrong. Excel's FV gives a negative number when you type the amount as positive. Put a minus in front of the amount: =FV(r, t, 0, -PV)." }] }],
        steps: [{ t: `Let the amount grow by ${ps(rr)} every year for ${t} years. Multiply it by (1 + r) once for each year. FV = PV × (1 + r)^t = ${n(pv0, 0)} × (1 + ${rr})^${t}`, x: `=FV(${rr}, ${t}, 0, -${pv0})`, v: n(fv0) }],
      };
    }
    const fv0 = r.step(5000, 500000, 500), pv0 = fv0 / Math.pow(1 + rr, t);
    return {
      text: `<p>${person(r)} wants to have ${n(fv0, 0)} in ${t} years for a down payment on a flat. A savings account pays ${ps(rr)} per year. How much must be put into the account today, as one deposit, to reach the goal?</p>`,
      how: `You know the amount needed in the <b>future</b>. The question asks how much that is <b>today</b>. That is the present value (PV) of a single sum. Money today grows with interest, so you need less today than the goal. Move the future amount back in time (this is called discounting): PV = FV / (1 + r)<sup>t</sup>.`,
      vars: `FV (the amount wanted in the future) = ${n(fv0, 0)} · r (the yearly interest) = ${ps(rr)} · t (number of years) = ${t} · unknown: PV (the amount today)`,
      data: [['Amount needed later', fv0], ['Interest per year', ps(rr)], ['Years', t]],
      answers: [{ label: 'Present value', value: pv0, kind: 'money', mistakes: [
        { value: fv0 / (1 + rr * t), msg: 'You used simple interest (the same interest every year). But the interest also earns interest. Divide by (1 + r) once for every year: PV = FV / (1 + r)^t.' },
        { value: fv0 * Math.pow(1 - rr, t), msg: 'You multiplied by (1 − r) for each year. To move money back in time you divide by (1 + r) for each year: PV = FV / (1 + r)^t.' },
        { value: -pv0, msg: "The size is right but the sign is wrong. Excel's PV gives a negative number when you type the future amount as positive. Put a minus in front of it: =PV(r, t, 0, -FV)." }] }],
      steps: [{ t: `Move the future amount back ${t} years. Divide it by (1 + r) once for each year. PV = FV / (1 + r)^t = ${n(fv0, 0)} / (1 + ${rr})^${t}`, x: `=PV(${rr}, ${t}, 0, -${fv0})`, v: n(pv0) }],
    };
  },
};

const solveR = {
  id: 'solve-r', title: 'Find the interest rate', ch: 'Ch 4',
  gen(r) {
    const t = r.int(2, 25), rr = r.step(0.02, 0.15, 0.001);
    const pv0 = r.step(500, 20000, 50), fv0 = Math.round(pv0 * Math.pow(1 + rr, t));
    const ans = Math.pow(fv0 / pv0, 1 / t) - 1;
    const item = r.pick(['a painting', 'a rare coin', 'a share of stock', 'a bottle of wine', 'a plot of land']);
    return {
      text: `<p>${person(r)} bought ${item} for ${n(pv0, 0)} and sold it ${t} years later for ${n(fv0, 0)}. Nothing was paid or received in between. What yearly return did the investment give?</p>`,
      how: `You know the amount at the start, the amount at the end and the number of years. The yearly return is missing. Use the single-sum formula FV = PV × (1 + r)<sup>t</sup> and solve it for r. That gives r = (FV/PV)<sup>1/t</sup> − 1. In Excel, RATE does this for you.`,
      vars: `PV (the amount at the start) = the price paid, ${n(pv0, 0)} · FV (the amount at the end) = the price received, ${n(fv0, 0)} · t (number of years) = ${t} · unknown: r (the yearly return)`,
      data: [['Price paid', pv0], ['Price received', fv0], ['Years held', t]],
      answers: [{ label: 'Annual return r (%)', value: ans, kind: 'pct', mistakes: [
        { value: (fv0 / pv0 - 1) / t, msg: 'You divided the total return by the number of years. That misses that each year builds on the year before. Use r = (FV/PV)^(1/t) − 1.' },
        { value: fv0 / pv0 - 1, msg: 'That is the total return over all the years. The question asks for the return per year. Take the t-th root: (FV/PV)^(1/t) − 1.' }] }],
      steps: [{ t: `See how many times the money grew (FV / PV). Then take root number ${t} (power 1/${t}) to get the growth per year, and subtract 1. r = (FV / PV)^(1/t) − 1 = (${n(fv0, 0)} / ${n(pv0, 0)})^(1/${t}) − 1`, x: `=RATE(${t}, 0, -${pv0}, ${fv0})`, v: p(ans, 4) }],
    };
  },
};

const solveT = {
  id: 'solve-t', title: 'Find the number of periods', ch: 'Ch 4',
  gen(r) {
    const rr = r.step(0.02, 0.12, 0.0025);
    const pv0 = r.step(1000, 50000, 500);
    const dbl = r.chance(0.35);
    const fv0 = dbl ? pv0 * 2 : Math.round(pv0 * r.step(1.3, 6, 0.1) / 100) * 100;
    const t = Math.log(fv0 / pv0) / Math.log(1 + rr);
    return {
      text: dbl ? `<p>${person(r)} has ${n(pv0, 0)} in a fund that grows by ${ps(rr)} per year. How many years does it take before the money has doubled (2 decimals)? Compare your answer with the Rule of 72.</p>` : `<p>${person(r)} has saved ${n(pv0, 0)} and dreams of a sailing boat that costs ${n(fv0, 0)}. The savings earn ${ps(rr)} per year and nothing more is added. How many years will it take before the money is enough? Give the exact number of years with 2 decimals (part of a year is fine).</p>`,
      how: `You know the amount today, the amount wanted and the yearly return. The <b>number of years</b> is missing. Use the single-sum formula FV = PV × (1 + r)<sup>t</sup> and solve it for t. Because t is an exponent, you need the logarithm (LN in Excel). It brings t down from the exponent: ln(FV/PV) = t × ln(1 + r). So t = ln(FV/PV) / ln(1 + r). In Excel, NPER does this for you.${dbl ? ' The <b>Rule of 72</b> is a quick guess for doubling: 72 divided by the rate in percent.' : ''}`,
      vars: `PV (the amount today) = ${n(pv0, 0)} · FV (the amount wanted) = ${n(fv0, 0)}${dbl ? ', which is double the start' : ''} · r (the yearly return) = ${ps(rr)} · unknown: t (number of years)`,
      data: [['Amount today', pv0], ['Amount wanted', fv0], ['Return per year', ps(rr)]],
      answers: [{ label: 'Years t', value: t, kind: 'years', mistakes: [
        { value: (fv0 / pv0 - 1) / rr, msg: 'You counted the same interest every year (simple interest). But the interest also earns interest, so it goes faster. Use t = ln(FV/PV) / ln(1 + r).' },
        { value: Math.log(fv0 / pv0) / rr, msg: 'You divided by r. Divide by ln(1 + r).' }] }],
      steps: [
        { t: `See how many times the money must grow (FV / PV). Then ask how many years of ${ps(rr)} growth that takes. t = ln(FV / PV) / ln(1 + r) = ln(${s(fv0 / pv0, 4)}) / ln(${1 + rr})`, x: `=NPER(${rr}, 0, -${pv0}, ${fv0})`, v: s(t, 4) + ' years' },
        ...(dbl ? [{ t: `Rule of 72: divide 72 by the rate in percent to get a quick guess of the doubling time. 72 / ${+(rr * 100).toFixed(4)} = ${s(72 / (rr * 100), 2)} years. Close to the exact answer.` }] : []),
      ],
    };
  },
};

const simpleCompound = {
  id: 'simple-compound', title: 'Simple vs compound interest', ch: 'Ch 4',
  gen(r) {
    const pv0 = r.step(1000, 20000, 500), rr = r.step(0.03, 0.12, 0.005), t = r.int(5, 40);
    const fc = pv0 * Math.pow(1 + rr, t), fs = pv0 * (1 + rr * t);
    return {
      text: `<p>${person(r)} lends ${n(pv0, 0)} for ${t} years at ${ps(rr)} per year and compares two contracts. In contract A the interest is added to the loan every year and earns interest itself. In contract B interest is only ever calculated on the original amount.</p><p>What is the final amount under contract A (compound interest) and under contract B (simple interest)? How much interest on interest does contract A earn (the difference between the two amounts)?</p>`,
      how: `The same amount grows in two ways. With compound interest the interest is added each year and then earns interest too. So you multiply by (1 + r) every year: PV × (1 + r)<sup>t</sup>. With simple interest you get the same interest every year, r × PV. So the end amount is PV × (1 + r × t). The gap between the two is the interest earned on earlier interest.`,
      vars: `PV (the amount lent today) = ${n(pv0, 0)} · r (the yearly interest) = ${ps(rr)} · t (number of years) = ${t} · contract A = compound interest · contract B = simple interest`,
      data: [['Amount lent', pv0], ['Interest per year', ps(rr)], ['Years', t]],
      answers: [
        { label: 'Future value (FV) with compound interest', value: fc, kind: 'money' },
        { label: 'Future value (FV) with simple interest', value: fs, kind: 'money', mistakes: [{ value: pv0 * rr * t, msg: 'That is only the interest. The final amount also includes the money that was lent. Add it.' }] },
        { label: 'Interest on interest', value: fc - fs, kind: 'money' },
      ],
      steps: [
        { t: `Contract A, compound interest. Multiply by (1 + r) once for each year. FV = ${n(pv0, 0)} × (1 + ${rr})^${t}`, x: `=FV(${rr}, ${t}, 0, -${pv0})`, v: n(fc) },
        { t: `Contract B, simple interest. The same interest is added every year, ${t} times. FV = ${n(pv0, 0)} × (1 + ${rr} × ${t})`, v: n(fs) },
        { t: `The difference is the interest earned on earlier interest. Interest on interest = ${n(fc)} − ${n(fs)}`, v: n(fc - fs) },
      ],
    };
  },
};

export default {
  id: 'l1', n: 1, title: 'Financial statements and present & future values', chapters: 'Ch 3–4 · List 1',
  recap,
  exercises: [income, cfIdentity, twoYear, ratios, dupont, tobin, lump, solveR, solveT, simpleCompound].map((e) => withHints(e, REFS)),
};
