// Lecture 4: NPV and other investment criteria (Ch 8).
import { n, s, p, ps } from '../core.js';
import * as F from '../fin.js';
import { sum, npv0, cfTable, cfData, firm, pvText, withHints } from './h.js';
import REFS from '../refs/l4.js';

const recap = `
<h3>Words you need</h3>
<div class="formulas">
  <div>A <b>project</b> costs money today (year 0) and gives money back in later years. These amounts are the <b>cash flows</b>. Money out is negative, money in is positive.</div>
  <div>The <b>discount rate</b> (also: required return) is the yearly return the firm must earn on the project. Money that comes later is worth less today, so each cash flow is divided by (1 + r)<sup>t</sup>. That is called <b>discounting</b>.</div>
</div>
<h3>Net present value</h3>
<div class="formulas">
  <div><b>NPV</b> (net present value) = what all future cash flows are worth today, minus the cost: −Cost + Σ CF<sub>t</sub> / (1 + r)<sup>t</sup>. It tells you how much richer the project makes the firm, in money. Say yes if NPV is above 0. Excel: <code>=NPV(r, CF1:CFn) + CF0</code> (Excel's NPV starts discounting at year 1, so add the year-0 cash flow outside).</div>
  <div>The discount rate r must fit the risk of the project. Often it is the firm's WACC (its average cost of financing), or a rate from the CAPM. It is also called the <b>opportunity cost of capital</b>: the return the owners could expect from another investment with the same risk. They give up that return when they choose this project.</div>
  <div>Only count money that will still come in or go out. A <b>sunk cost</b> is money that is already spent. You cannot get it back, so leave it out.</div>
  <div><b>CAPM</b> (capital asset pricing model) = a formula for the return that owners want for the risk they take: R = R<sub>f</sub> + β × (R<sub>m</sub> − R<sub>f</sub>). R<sub>f</sub> is the return of a safe investment. R<sub>m</sub> is the return of the whole share market. The bracket is the <b>market risk premium</b>: the extra return for taking the risk of the market. <b>Beta</b> (β) says how strongly the share moves with the market. More beta means more risk, so a higher discount rate. Lecture 5 has more about this.</div>
</div>
<h3>IRR and its problems</h3>
<div class="formulas">
  <div><b>IRR</b> (internal rate of return): the discount rate that makes the NPV exactly 0. You can read it as the yearly return the project itself gives. Say yes if the IRR is above the required return. Excel: <code>=IRR(CF0:CFn)</code></div>
  <div><b>Mutually exclusive projects</b> means you can only pick one. Then the IRR can point to the wrong one. It is a percentage, so it does not show how much money a project creates. And when one project pays early and the other pays late, the best choice depends on the discount rate, which the IRR does not use. <b>Pick the one with the highest NPV.</b></div>
  <div><b>Crossover rate</b>: the discount rate at which two projects have the same NPV. Find it like this: subtract the cash flows of one project from the other, year by year, and take the IRR of those <i>differences</i>.</div>
  <div><b>Non-conventional cash flows</b>: the sign changes more than once (for example minus, plus, minus). Then there can be several IRRs or none, and the IRR rule cannot be trusted. Excel shows only one IRR at a time. The second number in the brackets is a <b>guess</b>: the rate where Excel starts to search (0.5 is 50%). Use a low guess first: <code>=IRR(range, 0)</code>. Then use a high one: <code>=IRR(range, 0.8)</code>. If you get the same IRR again or an error, try other guesses. Then decide with the NPV.</div>
  <div><b>MIRR</b> (modified IRR) fixes this. First move some of the cash flows, so that the sign changes only once. There are three ways to do it. In the first way you then take the normal IRR. In the other two only a start amount (PV) and an end amount (FV) are left, so MIRR = (FV / PV)<sup>1/T</sup> − 1, where T is the number of years. This is the yearly growth rate from PV to FV. FV / PV is the growth over all years together. The power 1/T turns it into the growth of one year. The minus 1 takes away the money you started with. Example: 100 becomes 121 in 2 years. (121 / 100)<sup>1/2</sup> − 1 = 10% per year.<br><b>Discounting approach</b>: move every negative cash flow back to year 0 with the discount rate. Then take the normal IRR.<br><b>Reinvestment approach</b>: move every cash flow after year 0 forward to the last year with the reinvestment rate (the rate the firm earns on cash it gets early).<br><b>Combination approach</b>: negatives back to year 0 with the discount rate, positives forward to the last year with the reinvestment rate.</div>
</div>
<h3>Other rules</h3>
<div class="formulas">
  <div><b>Payback</b> = how many years it takes to get the cost back. Add up the cash flows year by year (the running total is the <b>cumulative</b> cash flow) until the cost is covered. For the part of the last year: amount still missing / cash flow of that year. Say yes if the payback is shorter than the limit the firm has set (the <b>cut-off date</b>). Two weak points: it ignores all cash flows after the cut-off date, and it does not discount.</div>
  <div><b>Discounted payback</b>: the same, but discount each cash flow first. It is always longer than the normal payback.</div>
  <div><b>Profitability index</b>: PI = present value of the future cash flows / cost today. It shows the value you get per krone invested. Say yes if PI is above 1. If there is not enough money for all good projects, start with the highest PI.</div>
  <div><b>Average accounting return</b>: AAR = average net income (profit after tax) / average book value (what the investment is worth in the accounts). If the cost is written off evenly down to zero (straight-line depreciation), the average book value is cost / 2. Say yes if the AAR is above the target the firm has set. A weak point: the AAR does not care when the money comes.</div>
</div>
<p class="tip">On the exam: calculate NPV and IRR for both projects. Say which project each rule picks. Then choose with the NPV, because it shows the value created in money.</p>
`;

// conventional project: cost then inflows, as multiples of the cost
function project(r, years, lo = 0.22, hi = 0.55) {
  const I = r.pick([20, 40, 50, 75, 100, 120, 150, 200, 250, 400, 600, 900]) * 1000;
  const unit = I >= 200000 ? 5000 : 1000;
  const cfs = [-I, ...Array.from({ length: years }, () => Math.round(I * r.step(lo, hi, 0.01) / unit) * unit)];
  return cfs;
}
function payback(cfs) {
  let cum = cfs[0];
  for (let i = 1; i < cfs.length; i++) {
    if (cum + cfs[i] >= 0) return i - 1 + -cum / cfs[i];
    cum += cfs[i];
  }
  return NaN;
}
const disc = (cfs, r) => cfs.map((c, i) => c / Math.pow(1 + r, i));
const rows1 = (cfs) => cfs.map((c, i) => [`Year ${i}`, c]);

const npvIrr = {
  id: 'npv-irr', title: 'NPV and IRR of one project', ch: 'Ch 8',
  gen(r) {
    const T = r.int(3, 6), cfs = project(r, T, 0.18, 0.5), k = r.step(0.05, 0.16, 0.01), f = firm(r);
    const v = npv0(k, cfs), irr = F.irr(cfs);
    return {
      text: `<p>${f} can buy a new production line for ${n(-cfs[0], 0)} today. It is expected to bring in the net cash flows below at the end of each year, and then it is worn out. Projects with this risk must earn ${ps(k)} per year.</p>
${cfTable(['Cash flow'], [cfs])}<p>What is the NPV and the IRR? Should the firm invest?</p>`,
      how: `The firm pays an amount today and gets cash in later years. To see if that is worth it, bring every later cash flow back to today's value (discount it with the required return) and add everything up, including the cost. That sum is the NPV. The IRR is the discount rate that would make the NPV exactly zero. You can read it as the yearly return of the project.`,
      vars: `CF0 = −${n(-cfs[0], 0)} (the cost, negative) · CF1…CF${T} = the yearly cash flows · r = ${ps(k)} (required return)`,
      data: [['Required return', ps(k)], ...rows1(cfs)],
      answers: [
        { label: 'Net present value (NPV)', value: v, kind: 'money', mistakes: [
          { value: v / (1 + k), msg: 'You put the year-0 cost inside Excel\'s NPV function. Excel thinks the first number comes after one year, so everything was discounted one year too much. Write =NPV(r, year 1 to last) + year 0.' },
          { value: v - cfs[0], msg: 'That is what the future cash flows are worth today. You still have to subtract the cost to get the NPV.' },
          { value: sum(cfs), msg: 'You just added the cash flows. Money that comes later is worth less today, so divide each one by (1 + r)^year first.' }] },
        { label: 'Internal rate of return (IRR)', value: irr, kind: 'pct', mistakes: [] },
      ],
      steps: [
        { t: `Bring each yearly cash flow back to today (divide by (1 + r) once for each year it is away), add them, and subtract the cost: NPV = −${n(-cfs[0], 0)} + ${pvText(cfs.slice(1), k)}`, x: `=NPV(${k}, B3:B${T + 2}) + B2`, v: n(v) },
        { t: 'Let the spreadsheet find the IRR: the discount rate that makes the NPV zero. Include the year-0 cost in the range', x: `=IRR(B2:B${T + 2})`, v: p(irr) },
        { t: v > 0 ? `The NPV is positive, so the project adds value. The IRR (${p(irr)}) is also above the required ${ps(k)}. Both rules say <b>invest</b>.` : `The NPV is negative, so the project destroys value. The IRR (${p(irr)}) is also below the required ${ps(k)}. Both rules say <b>do not invest</b>.` },
      ],
    };
  },
};

// hint 3 for the two payback answers: the rule in words, with the first cells as an example
const payRule = (disc) => `<ol>${disc ? '<li><b>Discount each cash flow</b>: divide it by (1 + required return) to the power of its year. Year 1: <code>=B3/(1+B1)^1</code>, year 2: <code>=B4/(1+B1)^2</code>, and so on. The cost in year 0 stays as it is.</li>' : ''}
<li><b>Make a running total</b>. Start with the cost in year 0 as a negative number: <code>=B2</code>. For each later year take the total of the year before and add this year's ${disc ? '<b>discounted</b> ' : ''}cash flow.${disc ? '' : ' Year 1: <code>=[total of year 0]+B3</code>, year 2: <code>=[total of year 1]+B4</code>, and so on.'}</li>
<li><b>Count the full years</b>: find the last year where the running total is still negative. That year number is your number of full years.</li>
<li><b>Amount still missing</b>: the running total of that year, without the minus sign.</li>
<li><b>${disc ? 'Discounted payback' : 'Payback'}</b>: <code>=[full years]+[amount still missing]/[${disc ? 'discounted ' : ''}cash flow of the next year]</code></li></ol><span class="muted small">B1 = Required return · B2 = Year 0 · B3 = Year 1 · B4 = Year 2</span>`;

const paybackEx = {
  id: 'payback', title: 'Payback and discounted payback', ch: 'Ch 8',
  gen(r) {
    let cfs, k, dp;
    do { cfs = project(r, r.int(4, 6), 0.25, 0.5); k = r.step(0.06, 0.15, 0.01); dp = payback(disc(cfs, k)); } while (!isFinite(dp));
    const pb = payback(cfs), d = disc(cfs, k), f = firm(r);
    let cum = cfs[0]; const cums = cfs.map((c, i) => (i ? (cum += c) : cum));
    let dc = d[0]; const dcums = d.map((c, i) => (i ? (dc += c) : dc));
    return {
      text: `<p>The board of ${f} wants to know how fast an investment of ${n(-cfs[0], 0)} pays for itself. The expected cash flows are below, and the required return is ${ps(k)}. Cash flows arrive evenly through each year.</p>
${cfTable(['Cash flow'], [cfs])}<p>What is the payback period and the discounted payback period (in years)?</p>`,
      how: `Payback asks: after how many years has the firm got its money back? Make a running total of the cash flows, starting with the cost as a negative number. Find the year where the total becomes positive. For the discounted payback, first divide each cash flow by (1 + r)<sup>t</sup> and then do exactly the same.`,
      vars: `Cost = ${n(-cfs[0], 0)} · r = ${ps(k)} (only used for the discounted version) · fraction of the final year = amount still missing / that year's cash flow`,
      data: [['Required return', ps(k)], ...rows1(cfs)],
      answers: [
        { label: 'Payback (years)', value: pb, kind: 'years', setup: payRule(false), mistakes: [
          { value: Math.ceil(pb), msg: 'You rounded up to a whole year. The money comes in evenly during the year, so count only the part of the last year you need: amount still missing / cash flow of that year.' },
          { value: dp, msg: 'That is the discounted payback. The normal payback uses the cash flows as they are, without discounting.' }] },
        { label: 'Discounted payback (years)', value: dp, kind: 'years', setup: payRule(true), mistakes: [
          { value: pb, msg: 'That is the normal payback. For the discounted payback, first divide each cash flow by (1 + r)^year, then make the running total.' },
          { value: Math.ceil(dp), msg: 'You rounded up to a whole year. Count only the part of the last year you need: amount still missing / discounted cash flow of that year.' }] },
      ],
      steps: [
        { t: `Make a running total of the cash flows, starting with the cost: ${cums.map((c, i) => `year ${i}: ${n(c, 0)}`).join(', ')}` },
        { t: `The total becomes positive during year ${Math.ceil(pb)}. Payback = full years before that + amount still missing / cash flow of that year = ${Math.ceil(pb) - 1} + ${n(-cums[Math.ceil(pb) - 1], 0)} / ${n(cfs[Math.ceil(pb)], 0)}`, v: s(pb, 2) + ' years' },
        { t: `Now discount each cash flow (divide by (1 + ${k})^year): ${d.slice(1).map((c) => n(c)).join(', ')}` },
        { t: `Make the running total again, now with the discounted cash flows: ${dcums.map((c) => n(c)).join(', ')}` },
        { t: `Same rule as before. Discounted payback = full years + amount still missing / discounted cash flow of that year = ${Math.ceil(dp) - 1} + ${n(-dcums[Math.ceil(dp) - 1])} / ${n(d[Math.ceil(dp)])}`, v: s(dp, 2) + ' years' },
        { t: `What it means: the firm has its ${n(-cfs[0], 0)} back after ${s(pb, 2)} years. If you also count the required return of ${ps(k)}, it takes ${s(dp, 2)} years. That is longer, because money that comes later is worth less today. Is this fast enough? The board must compare it with its own time limit.` },
      ],
    };
  },
};

function pair(r) {
  const I = r.pick([50, 80, 100, 150, 200, 300, 500]) * 1000, u = I / 100;
  const rd = (x) => Math.round(x / u) * u;
  const T = r.pick([3, 4]);
  const front = T === 3 ? [0.55, 0.4, 0.25] : [0.45, 0.35, 0.25, 0.2];
  const back = T === 3 ? [0.15, 0.4, 0.8] : [0.12, 0.3, 0.42, 0.62];
  const A = [-I, ...front.map((x) => rd(I * (x + r.step(-0.04, 0.04, 0.01))))];
  const B = [-I, ...back.map((x) => rd(I * (x + r.step(-0.04, 0.04, 0.01))))];
  return { I, A, B, T };
}

const twoProjects = {
  id: 'mutually-exclusive', title: 'Two mutually exclusive projects', ch: 'Ch 8 · exam classic',
  gen(r) {
    const { I, A, B, T } = pair(r), k = r.step(0.04, 0.14, 0.01), f = firm(r);
    const va = npv0(k, A), vb = npv0(k, B), ia = F.irr(A), ib = F.irr(B), best = Math.max(va, vb);
    const conflict = (va > vb) !== (ia > ib);
    return {
      text: `<p>${f} needs one new machine and has room for only one. It can choose between two. Each costs ${n(I, 0)} today and lasts ${T} years. The finance team uses a discount rate of ${ps(k)}.</p>
${cfTable(['Machine A', 'Machine B'], [A, B])}<p>Calculate the NPV and IRR of each machine. Which one should the firm buy?</p>`,
      how: `The firm can take only one of the two, so it must choose (the projects are mutually exclusive). Calculate the NPV and the IRR for each machine. If the two rules point to different machines, follow the NPV. It shows how much value the machine adds in money, and that is what the owners care about.`,
      vars: `CF0 = −${n(I, 0)} for both · r = ${ps(k)} · each column is one project's cash flows, year 1 to ${T}`,
      data: [['Discount rate', ps(k)], ...cfData(['A', 'B'], [A, B])],
      answers: [
        { label: 'Net present value (NPV) of A', value: va, kind: 'money', mistakes: [{ value: va / (1 + k), msg: 'You put the year-0 cost inside Excel\'s NPV function, so everything was discounted one year too much. Write =NPV(r, year 1 to last) + year 0.' }, { value: vb, msg: 'That is the NPV of B.' }] },
        { label: 'Net present value (NPV) of B', value: vb, kind: 'money', mistakes: [{ value: vb / (1 + k), msg: 'You put the year-0 cost inside Excel\'s NPV function, so everything was discounted one year too much. Write =NPV(r, year 1 to last) + year 0.' }, { value: va, msg: 'That is the NPV of A.' }] },
        { label: 'Internal rate of return (IRR) of A', value: ia, kind: 'pct', mistakes: [{ value: ib, msg: 'That is the IRR of B.' }] },
        { label: 'Internal rate of return (IRR) of B', value: ib, kind: 'pct', mistakes: [{ value: ia, msg: 'That is the IRR of A.' }] },
        { label: 'Net present value (NPV) of the machine the firm should buy', value: best, kind: 'money', mistakes: [{ value: Math.min(va, vb), msg: 'That is the NPV of the other machine. Pick the machine with the higher NPV, even if the other one has the higher IRR.' }] },
      ],
      steps: [
        { t: 'NPV of machine A: discount its cash flows of years 1 and later, then add the (negative) cost of year 0', x: `=NPV(${k}, B4:B${T + 3}) + B3`, v: n(va) },
        { t: 'NPV of machine B in the same way', x: `=NPV(${k}, C4:C${T + 3}) + C3`, v: n(vb) },
        { t: 'IRR of machine A: the rate that makes its NPV zero. Include year 0 in the range', x: `=IRR(B3:B${T + 3})`, v: p(ia) },
        { t: 'IRR of machine B, the same way', x: `=IRR(C3:C${T + 3})`, v: p(ib) },
        { t: `${conflict ? 'The two rules disagree: ' + (ia > ib ? 'A' : 'B') + ' has the higher IRR, but ' + (va > vb ? 'A' : 'B') + ' has the higher NPV. ' : 'Both rules point to the same machine. '}Choose <b>${va > vb ? 'A' : 'B'}</b>, because it has the higher NPV: ${best > 0 ? `it adds ${n(best)} of value` : `it loses ${n(-best)} of value, and the other machine loses more. Both NPVs are negative, so buy one only because the firm needs a machine`}. The IRR can point to the wrong project when one project pays early and the other pays late. Then the best choice depends on the discount rate, and the IRR ranking does not use your discount rate. The NPV does.` },
      ],
    };
  },
};

const crossover = {
  id: 'crossover', title: 'Crossover rate of two projects', ch: 'Ch 8',
  gen(r) {
    let A, B, I, T, x;
    do { ({ I, A, B, T } = pair(r)); x = F.irr(A.map((a, i) => a - B[i]).slice(1)); } while (!(x > 0.01 && x < 0.6) || sum(B) <= sum(A));
    const v = npv0(x, A), f = firm(r);
    return {
      text: `<p>${f} compares two ways of entering a new market. Plan A pays back quickly; plan B pays more, but later. Both cost ${n(I, 0)}.</p>
${cfTable(['Plan A', 'Plan B'], [A, B])}<p>At which discount rate is the firm indifferent between the two plans (the crossover rate)? What is the NPV of each plan at that rate?</p>`,
      how: `"Indifferent" means both plans are equally good, so their NPVs are equal. If NPV(A) = NPV(B), then the NPV of the difference A − B is zero. A rate that makes an NPV zero is an IRR. So: subtract the cash flows year by year, and take the IRR of those differences.`,
      vars: `Difference each year = A − B (year 0 is ${n(0, 0)} because the costs are equal) · crossover rate = IRR of those differences · no discount rate is given because that is what you are solving for`,
      data: cfData(['A', 'B'], [A, B]),
      answers: [
        { label: 'Crossover rate', value: x, kind: 'pct', mistakes: [
          { value: F.irr(A), msg: 'That is the IRR of plan A alone. For the crossover rate, first subtract B from A year by year. Then take the IRR of those differences.' },
          { value: F.irr(B), msg: 'That is the IRR of plan B alone. For the crossover rate, first subtract B from A year by year. Then take the IRR of those differences.' }] },
        { label: 'Net present value (NPV) of either plan at that rate', value: v, kind: 'money', mistakes: [] },
      ],
      steps: [
        { t: `Subtract plan B from plan A, year by year: ${A.map((a, i) => n(a - B[i], 0)).join(', ')}` },
        { t: 'Put these differences in column D. The crossover rate is their IRR, because at that rate A and B have the same NPV', x: `=IRR(D2:D${T + 2})`, v: p(x) },
        { t: `Check: calculate the NPV of plan A with the crossover rate as the discount rate. Link to the cell with the IRR, so you use all its decimals (${p(x, 6)}). Plan B gives the same number`, v: n(v) },
        { t: `If the discount rate is below ${p(x)}, plan B has the higher NPV, because its late cash flows lose little value at low rates. If the rate is above ${p(x)}, ${v < 0 ? 'plan A has the higher NPV. But both NPVs are negative there, so the firm should say no to both plans' : `plan A has the higher NPV. But above ${p(F.irr(A))} (the IRR of plan A) both NPVs are negative, so then say no to both`}.` },
      ],
    };
  },
};

const pi = {
  id: 'pi', title: 'Profitability index', ch: 'Ch 8',
  gen(r) {
    const T = r.int(3, 5), cfs = project(r, T, 0.25, 0.55), k = r.step(0.06, 0.15, 0.01), f = firm(r);
    const pvIn = npv0(k, cfs) - cfs[0], I = -cfs[0];
    return {
      text: `<p>${f} has a limited investment budget and ranks projects by how much value they create per krone invested. One candidate costs ${n(I, 0)} and gives the cash flows below. The required return is ${ps(k)}.</p>
${cfTable(['Cash flow'], [cfs])}<p>What is the present value of the future cash flows, the profitability index, and the NPV?</p>`,
      how: `"Value per krone invested" is the profitability index (PI). Take what the future cash flows are worth today (their present value) and divide by the cost. The NPV uses the same two numbers, but subtracts them instead of dividing.`,
      vars: `Cost = ${n(I, 0)} (year 0) · future cash flows = years 1 to ${T} · r = ${ps(k)}`,
      data: [['Required return', ps(k)], ...rows1(cfs)],
      answers: [
        { label: 'Present value (PV) of future cash flows', value: pvIn, kind: 'money', mistakes: [{ value: pvIn - I, msg: 'That is the NPV, because you subtracted the cost. Here the question is only what the future cash flows are worth today, so leave the cost out.' }] },
        { label: 'Profitability index', value: pvIn / I, kind: 'num', mistakes: [
          { value: (pvIn - I) / I, msg: 'You divided the NPV by the cost. The PI is the present value of the future cash flows (before subtracting the cost) divided by the cost. It is exactly 1 higher than your number.' },
          { value: I / pvIn, msg: 'The fraction is upside down. Put the present value of the future cash flows on top and the cost below.' }] },
        { label: 'Net present value (NPV)', value: pvIn - I, kind: 'money', mistakes: [] },
      ],
      steps: [
        { t: `Find what the cash flows of years 1 to ${T} are worth today. Leave the cost out for now`, x: `=NPV(${k}, B3:B${T + 2})`, v: n(pvIn) },
        { t: `Profitability index = that present value / cost = ${n(pvIn)} / ${n(I, 0)}`, v: s(pvIn / I, 3) },
        { t: `NPV = the same present value − cost = ${n(pvIn)} − ${n(I, 0)}`, v: n(pvIn - I) },
        { t: `The PI is ${pvIn > I ? 'above 1' : 'below 1'} and the NPV is ${pvIn > I ? 'above 0' : 'below 0'}. These two always say the same thing: ${pvIn > I ? 'say yes' : 'say no'} to the project. Each krone invested gives a value of ${s(pvIn / I, 2)} kroner today. When there is not enough money for all good projects, the firm starts with the highest PI.` },
      ],
    };
  },
};

const aar = {
  id: 'aar', title: 'Average accounting return', ch: 'Ch 8',
  gen(r) {
    const N = r.int(3, 8), I = N * r.step(20, 200, 10) * 1000, t = r.pick([0.22, 0.25, 0.28, 0.3]);
    const dep = I / N, X = Math.round((dep * r.step(1.3, 2.4, 0.1)) / 1000) * 1000, f = firm(r);
    const ni = (X - dep) * (1 - t), a = ni / (I / 2);
    return {
      text: `<p>${f} is thinking about opening a shop. Fitting it out costs ${n(I, 0)}, which is depreciated straight-line to zero over ${N} years. The shop is expected to earn ${n(X, 0)} per year before depreciation and tax. The tax rate is ${ps(t)}.</p>
<p>What is the yearly net income and the average accounting return (AAR)?</p>`,
      how: `The AAR uses numbers from the accounts, not cash flows. It is average <b>net income</b> (profit after depreciation and tax) divided by average <b>book value</b> (the value of the investment in the accounts). So first find the profit: subtract depreciation, then tax. Then divide by the average of the book value at the start and at the end.`,
      vars: `Depreciation = ${n(I, 0)} / ${N} · profit before depreciation and tax = ${n(X, 0)} · tax = ${ps(t)} · book value goes from ${n(I, 0)} to 0, so the average is ${n(I / 2, 0)}`,
      data: [['Investment', I], ['Life (years)', N], ['Profit before depreciation and tax', X], ['Tax rate', ps(t)]],
      answers: [
        { label: 'Net income per year', value: ni, kind: 'money', mistakes: [
          { value: X * (1 - t), msg: 'You forgot depreciation (the yearly write-off of the investment). Subtract it before tax: net income = (profit − depreciation) × (1 − tax rate).' },
          { value: X - dep, msg: 'That is the profit before tax. Net income is what is left after tax, so multiply by (1 − tax rate).' }] },
        { label: 'Average accounting return (AAR)', value: a, kind: 'pct', mistakes: [
          { value: ni / I, msg: 'You divided by the full cost. The AAR uses the <i>average</i> book value. The value falls evenly from the cost to zero, so the average is cost / 2.' },
          { value: X * (1 - t) / (I / 2), msg: 'On top you need net income: the profit after you subtract depreciation and then tax.' }] },
      ],
      steps: [
        { t: `Depreciation is the yearly write-off of the investment. Spread the cost evenly over the life: ${n(I, 0)} / ${N} = ${n(dep, 0)}` },
        { t: `Net income is the profit after depreciation and tax: (${n(X, 0)} − ${n(dep, 0)}) × (1 − ${t})`, v: n(ni) },
        { t: `The book value starts at the cost and ends at 0. The average is (${n(I, 0)} + 0) / 2 = ${n(I / 2, 0)}` },
        { t: `AAR = average net income / average book value = ${n(ni)} / ${n(I / 2, 0)}`, v: p(a) },
        { t: `What it means: in an average year the shop earns a profit of ${p(a)} of its average book value. The firm says yes if this is above the AAR it has set as its target. The text gives no target, so you cannot decide here.` },
      ],
    };
  },
};

export function mirr3(cfs, k, re) {
  const T = cfs.length - 1;
  const d = cfs.map((c, i) => (i && c < 0 ? 0 : c)); d[0] += sum(cfs.map((c, i) => (i && c < 0 ? c / Math.pow(1 + k, i) : 0)));
  const fvAll = sum(cfs.slice(1).map((c, i) => c * Math.pow(1 + re, T - i - 1)));
  const pvNeg = sum(cfs.map((c, i) => (c < 0 ? c / Math.pow(1 + k, i) : 0)));
  const fvPos = sum(cfs.map((c, i) => (c > 0 ? c * Math.pow(1 + re, T - i) : 0)));
  return { d, disc: F.irr(d), fvAll, reinv: Math.pow(fvAll / -cfs[0], 1 / T) - 1, pvNeg, fvPos, comb: Math.pow(fvPos / -pvNeg, 1 / T) - 1 };
}

const mirr = {
  id: 'mirr', title: 'MIRR with a clean-up cost (three methods)', ch: 'Ch 8',
  gen(r) {
    const T = r.int(4, 5), base = project(r, T - 1, 0.3, 0.5), I = -base[0];
    const cfs = [...base, -Math.round(I * r.step(0.2, 0.45, 0.05) / 1000) * 1000];
    const k = r.step(0.08, 0.13, 0.01), re = +(k - r.pick([0.02, 0.03, 0.04])).toFixed(2), f = firm(r);
    const m = mirr3(cfs, k, re), npvK = npv0(k, cfs), up = [m.disc, m.reinv, m.comb].filter((x) => x > k).length;
    return {
      text: `<p>${f} can open a gravel pit for ${n(I, 0)}. It gives cash flows for ${T - 1} years, and in year ${T} the site must be restored, which costs money. The discount rate is ${ps(k)} and cash can be reinvested at ${ps(re)}.</p>
${cfTable(['Cash flow'], [cfs])}<p>Because the last cash flow is negative, calculate the MIRR with all three methods.</p>`,
      how: `The last cash flow is negative, so the normal IRR cannot be trusted. So first you move some cash flows. Moving money <b>back</b> to year 0 uses the <b>discount</b> rate. Moving money <b>forward</b> to the last year uses the <b>reinvestment</b> rate. The three methods differ in what they move. T is the number of years (here ${T}).<br><b>Discounting</b>: only the negative last cash flow goes back to year 0. Then take the normal IRR.<br><b>Reinvestment</b>: <b>all</b> cash flows after year 0 go forward to the last year, also the negative one. Then MIRR = (sum at the end / cost)<sup>1/T</sup> − 1.<br><b>Combination</b>: negatives go back, positives go forward. Then MIRR = (FV / PV)<sup>1/T</sup> − 1. PV is the sum at year 0 and FV is the sum at the end.<br>Why the power 1/T and the minus 1? The end sum divided by the start sum is the growth over all ${T} years. The power 1/T makes it the growth of one year. The minus 1 takes away the money you started with.`,
      vars: `Discount rate = ${ps(k)} (for moving money back) · reinvestment rate = ${ps(re)} (for moving money forward) · T = ${T} · negatives: year 0 and year ${T}`,
      data: [['Discount rate', ps(k)], ['Reinvestment rate', ps(re)], ...rows1(cfs)],
      answers: [
        { label: 'Modified IRR (MIRR), discounting approach', value: m.disc, kind: 'pct', mistakes: [{ value: F.irr(cfs), msg: 'That is the normal IRR. For this method, first move the negative last cash flow back to year 0 (divide it by (1 + discount rate)^years). Then take the IRR of the new cash flows.' }] },
        { label: 'Modified IRR (MIRR), reinvestment approach', value: m.reinv, kind: 'pct', mistakes: [{ value: m.comb, msg: 'That is the answer of the combination approach. In the reinvestment approach you move every cash flow after year 0 forward to the last year, also the negative one.' }] },
        { label: 'Modified IRR (MIRR), combination approach', value: m.comb, kind: 'pct',
          setup: `<ol><li><b>Money paid</b> goes back to year 0 with the discount rate. The cost is already in year 0. Only year ${T} must be moved. Add the two and drop the minus sign: <code>=-(B3+B${T + 3}/(1+B1)^${T})</code></li>
<li><b>Money received</b> (years 1 to ${T - 1}) goes forward to year ${T} with the reinvestment rate. Each amount grows for the years that are left. Add them up: <code>=${cfs.slice(1, T).map((_, i) => `B${i + 4}*(1+B2)^${T - 1 - i}`).join('+')}</code></li>
<li><b>MIRR</b>: money received divided by money paid, to the power 1/${T}, minus 1: <code>=([step 2]/[step 1])^(1/${T})-1</code></li></ol><span class="muted small">B1 = Discount rate · B2 = Reinvestment rate · B3 = Year 0 · B${T + 3} = Year ${T}</span>`, mistakes: [{ value: m.reinv, msg: 'That is the answer of the reinvestment approach. In the combination approach the negative last cash flow goes back to year 0 with the discount rate. Only the positive ones go forward.' }] },
      ],
      steps: [
        { t: `<b>Discounting approach</b>. Move the negative last cash flow back to year 0 with the discount rate: ${n(cfs[T], 0)} / (1 + ${k})^${T} = ${n(cfs[T] / Math.pow(1 + k, T))}. Add it to the cost: new year 0 = ${n(m.d[0])}. The last year becomes 0. Now take the normal IRR of the new cash flows`, v: p(m.disc) },
        { t: `<b>Reinvestment approach</b>. Move every cash flow of years 1 to ${T} forward to year ${T} with the reinvestment rate of ${ps(re)} (multiply by (1 + ${re})^years left). Their sum is FV = ${n(m.fvAll)}. FV / cost is the growth over ${T} years. The power 1/${T} makes it the growth of one year, and minus 1 leaves only the return: MIRR = (${n(m.fvAll)} / ${n(I, 0)})^(1/${T}) − 1`, v: p(m.reinv) },
        { t: `<b>Combination approach</b>. Negative cash flows go back to year 0 with the discount rate: together ${n(-m.pvNeg)}. Positive cash flows go forward to year ${T} with ${ps(re)}: together ${n(m.fvPos)}. MIRR = (${n(m.fvPos)} / ${n(-m.pvNeg)})^(1/${T}) − 1`, v: p(m.comb) },
        { t: `What it means: compare each MIRR with the discount rate of ${ps(k)}. ${up === 3 ? 'All three are above it, so the firm should <b>open the pit</b>' : up === 0 ? 'All three are below it, so the firm should <b>not open the pit</b>' : `The methods disagree: ${up} of the 3 ${up === 1 ? 'is' : 'are'} above it. Then the NPV decides. At ${ps(k)} the NPV is ${n(npvK)}, so the firm should <b>${npvK > 0 ? 'open the pit' : 'not open the pit'}</b>`}. The three numbers are different because each method moves the cash flows in another way. The last two say that the firm earns only ${ps(re)} on the cash it gets early.` },
      ],
    };
  },
};

const multiIrr = {
  id: 'multiple-irr', title: 'Two IRRs: non-conventional cash flows', ch: 'Ch 8',
  gen(r) {
    const r1 = r.pick([0.05, 0.08, 0.1, 0.12]), r2 = r.pick([0.25, 0.3, 0.4, 0.5, 0.6]), K = r.pick([10, 20, 50, 100]) * 1000;
    const cfs = [-K, Math.round(K * (2 + r1 + r2)), -Math.round(K * (1 + r1) * (1 + r2))];
    const k = r.pick([+(r1 - 0.03).toFixed(2), +((r1 + r2) / 2).toFixed(3), +(r1 + 0.05).toFixed(2)]);
    const v = npv0(k, cfs), f = firm(r);
    const A = -cfs[0], Bq = cfs[1], C = -cfs[2], dsc = Math.sqrt(Bq * Bq - 4 * A * C);
    const lo = (Bq - dsc) / (2 * A) - 1, hi = (Bq + dsc) / (2 * A) - 1;
    return {
      text: `<p>${f} is offered a short contract: pay ${n(K, 0)} now, receive ${n(cfs[1], 0)} in one year, and pay ${n(-cfs[2], 0)} in two years to dismantle the equipment. The required return is ${ps(k)}.</p>
<p>The sign of the cash flows changes twice, so there are two IRRs. Find both, and the NPV at the required return.</p>`,
      how: `Look at the signs of the cash flows: minus, plus, minus. The sign changes twice, so there can be two IRRs, and the IRR rule cannot be trusted. Find both: use the spreadsheet's IRR once with a low starting guess and once with a high one. The guess is the rate where the spreadsheet starts to search. Take 0 as the low guess. As the high guess take a rate that is clearly above the first IRR, for example 0.8 (80%). There is nothing special about 0.8. If you get the first IRR again, or an error, try another high guess. Then decide with the NPV at the required return.`,
      vars: `CF0 = −${n(K, 0)} · CF1 = +${n(cfs[1], 0)} · CF2 = −${n(-cfs[2], 0)} · r = ${ps(k)} for the NPV`,
      data: [['Required return', ps(k)], ...rows1(cfs)],
      answers: [
        { label: 'Lower internal rate of return (IRR)', value: lo, kind: 'pct', mistakes: [{ value: hi, msg: 'That is the higher of the two IRRs. To find the lower one, give the spreadsheet a low starting guess: =IRR(range, 0).' }] },
        { label: 'Higher internal rate of return (IRR)', value: hi, kind: 'pct', mistakes: [{ value: lo, msg: 'That is the lower of the two IRRs. To find the higher one, give the spreadsheet a high starting guess: =IRR(range, 0.8).' }] },
        { label: `Net present value (NPV) at ${ps(k)}`, value: v, kind: 'money', mistakes: [{ value: v / (1 + k), msg: 'You put the year-0 cash flow inside Excel\'s NPV function, so everything was discounted one year too much. Write =NPV(r, year 1 to last) + year 0.' }] },
      ],
      steps: [
        { t: 'Ask for the IRR with a low starting guess. The guess is the second thing in the brackets, after the comma. The spreadsheet starts to search at the guess and normally stops at an IRR near it', x: '=IRR(B2:B4, 0)', v: p(lo) },
        { t: 'Ask again with a high starting guess to find the other IRR. Take a rate clearly above the first IRR, for example 0.8. This result is different from the lower IRR you just found, so you know that it is the second IRR', x: '=IRR(B2:B4, 0.8)', v: p(hi) },
        { t: `You can also do it by hand. Call x = 1 + IRR and multiply the NPV equation by x². Then change all the signs (plus to minus, minus to plus), so the first number is a plus. That gives a quadratic equation: ${n(K, 0)}x² − ${n(cfs[1], 0)}x + ${n(-cfs[2], 0)} = 0. The rule from school for ax² − bx + c = 0 is x = (b ± √(b² − 4ac)) / (2a). Here a = ${n(K, 0)}, b = ${n(cfs[1], 0)} and c = ${n(-cfs[2], 0)}. With the minus you get x = ${s(1 + lo, 4)}, with the plus x = ${s(1 + hi, 4)}. Take away 1 (because x = 1 + IRR): the IRRs are ${p(lo)} and ${p(hi)}.` },
        { t: `Now the NPV at the required return of ${ps(k)}, because the NPV decides`, x: `=NPV(${k}, B3:B4) + B2`, v: n(v) },
        { t: `For this contract the NPV is positive only when the discount rate lies between the two IRRs. You can check it. At a rate of 0% the NPV is just the sum of the three amounts: ${n(sum(cfs), 0)}. At a very high rate the later amounts are worth almost nothing today, so nearly only the −${n(K, 0)} is left. Both are negative, and the NPV can change its sign only at an IRR. The required return of ${ps(k)} is ${v > 0 ? 'between the two IRRs, and the NPV is positive, so <b>say yes</b>' : 'below both IRRs, and the NPV is negative, so <b>say no</b>. The normal IRR rule would say yes here, and that is wrong'}.` },
      ],
    };
  },
};

const operating = {
  id: 'npv-operating', title: 'NPV from yearly revenues, costs and a resale value', ch: 'Ch 8',
  gen(r) {
    const T = r.int(5, 12), rev = r.step(15, 90, 1) * 1000, cost = Math.round(rev * r.step(0.5, 0.75, 0.05) / 500) * 500;
    const cf = rev - cost, k = r.step(0.07, 0.16, 0.01);
    const I = Math.round(cf * (1 - Math.pow(1 + k, -T)) / k * r.step(0.8, 1.15, 0.05) / 1000) * 1000;
    const S = Math.round(I * r.step(0.05, 0.2, 0.05) / 500) * 500, f = firm(r);
    const v = -I - F.pv(k, T, cf, S), cfs = [-I, ...Array.from({ length: T }, (_, i) => cf + (i === T - 1 ? S : 0))];
    return {
      text: `<p>${f} wants to start a small side business. The equipment costs ${n(I, 0)}. The business should bring in revenues of ${n(rev, 0)} and cash costs of ${n(cost, 0)} every year for ${T} years. After ${T} years the equipment can be sold for ${n(S, 0)}. Similar businesses earn ${ps(k)} per year. Ignore taxes.</p>
<p>What is the NPV and the IRR?</p>`,
      how: `First turn the story into a timeline. The business brings in the same net amount every year: that is an <b>annuity</b> (equal payments). The resale value is one single amount at the end. The equipment is the cost today. NPV = present value of the annuity + present value of the resale value − cost. The discount rate is what similar businesses earn, because the owners could get that return there instead.`,
      vars: `C (yearly net cash flow) = ${n(rev, 0)} − ${n(cost, 0)} = ${n(cf, 0)} · T = ${T} · FV at the end = ${n(S, 0)} (resale) · r = ${ps(k)} · cost = ${n(I, 0)}`,
      data: [['Equipment cost', I], ['Revenue per year', rev], ['Cash costs per year', cost], ['Years', T], ['Resale value', S], ['Return on similar businesses', ps(k)]],
      answers: [
        { label: 'Net present value (NPV)', value: v, kind: 'money', mistakes: [
          { value: -I - F.pv(k, T, cf, 0), msg: 'You left out the money from selling the equipment at the end. Add what that amount is worth today.' },
          { value: -I - F.pv(k, T, rev, S), msg: 'You used the revenues as the yearly cash flow. The business also has costs. Use revenues minus cash costs.' },
          { value: -I - F.pv(k, T, cf, 0) + S, msg: `You added the resale value as if it came today. It comes in year ${T}, so discount it first: divide by (1 + r)^${T}.` }] },
        { label: 'Internal rate of return (IRR)', value: F.irr(cfs), kind: 'pct', mistakes: [] },
      ],
      steps: [
        { t: `First find what the business really brings in each year: revenues − cash costs = ${n(rev, 0)} − ${n(cost, 0)} = ${n(cf, 0)}` },
        { t: `Find what the ${T} yearly cash flows (an annuity) and the resale value at the end are worth today. PV can do both at once: the resale value goes in as the future value`, x: `=-PV(${k}, ${T}, ${cf}, ${S})`, v: n(v + I) },
        { t: `Subtract the cost of the equipment: NPV = ${n(v + I)} − ${n(I, 0)}`, v: n(v) },
        { t: 'IRR: the rate that makes this NPV zero. With equal yearly cash flows RATE finds it (the cost goes in as a negative present value)', x: `=RATE(${T}, ${cf}, -${I}, ${S})`, v: p(F.irr(cfs)) },
        { t: `What it means: similar businesses earn ${ps(k)}, so that is the required return. The NPV is ${v > 0 ? 'positive and the IRR is above' : 'negative and the IRR is below'} ${ps(k)}. The firm should <b>${v > 0 ? 'start' : 'not start'}</b> the business.` },
      ],
    };
  },
};

const capmNpv = {
  id: 'npv-capm', title: 'NPV when you must find the discount rate first', ch: 'Ch 8 + 12 · exam style',
  gen(r) {
    const rf = r.step(0.01, 0.04, 0.005), mrp = r.step(0.04, 0.08, 0.005), beta = r.step(0.6, 1.8, 0.1);
    const k = rf + beta * mrp, cfs = project(r, r.int(2, 4), 0.3, 0.7), f = firm(r), T = cfs.length - 1;
    const v = npv0(k, cfs), giveRm = r.chance(0.5);
    return {
      text: `<p>${f} has no debt. Its shares have a beta of ${s(beta, 2)}. The risk-free rate is ${ps(rf)} and ${giveRm ? `the expected return on the market portfolio is ${ps(rf + mrp)}` : `the market risk premium is ${ps(mrp)}`}. The firm considers a project with the same risk as its existing business:</p>
${cfTable(['Cash flow'], [cfs])}<p>What discount rate should it use, and what is the NPV?</p>`,
      how: `The text gives no discount rate, so you must find it first. The firm has no debt, so its only financing is equity (the owners' money). Then the discount rate is the return the owners require. You get that from the CAPM: R = Rf + β × (Rm − Rf). Rf is the return without risk. Rm − Rf is the market risk premium: the extra return for taking the risk of the whole market. Beta (β) says how strongly the share moves with the market. With a beta of 2 the owners want 2 times the premium, with a beta of 0.5 only half of it. After that it is a normal NPV.`,
      vars: `Rf = ${ps(rf)} · β = ${s(beta, 2)} · ${giveRm ? `Rm = ${ps(rf + mrp)}, so the market risk premium is Rm − Rf = ${ps(mrp)}` : `market risk premium (Rm − Rf) = ${ps(mrp)}, already net of Rf`} · cash flows as in the table`,
      data: [['Beta', beta], ['Risk-free rate', ps(rf)], [giveRm ? 'Expected market return' : 'Market risk premium', ps(giveRm ? rf + mrp : mrp)], ...rows1(cfs)],
      answers: [
        { label: 'Discount rate', value: k, kind: 'pct', mistakes: giveRm
          ? [{ value: rf + beta * (rf + mrp), msg: 'You multiplied beta by the whole market return. Beta is multiplied by the extra return of the market over the risk-free rate: Rm − Rf.' }]
          : [{ value: rf + beta * (mrp - rf), msg: 'The market risk premium is already the extra return over the risk-free rate (Rm − Rf). Do not subtract the risk-free rate again.' }, { value: beta * mrp, msg: 'You forgot the risk-free rate. The required return is the risk-free rate plus the reward for risk: R = Rf + β × premium.' }] },
        { label: 'Net present value (NPV)', value: v, kind: 'money', mistakes: [{ value: v / (1 + k), msg: 'You put the year-0 cost inside Excel\'s NPV function, so everything was discounted one year too much. Write =NPV(r, year 1 to last) + year 0.' }] },
      ],
      steps: [
        { t: `First the discount rate. The firm has no debt, so use the return the owners require (CAPM). They want the safe return plus extra for the risk. The extra is the premium for the whole market times beta, because beta shows how much market risk this share has: risk-free rate + beta × market risk premium = ${ps(rf)} + ${s(beta, 2)} × ${ps(mrp)}`, v: p(k) },
        { t: `Now discount the cash flows with that rate and subtract the cost: NPV = −${n(-cfs[0], 0)} + ${pvText(cfs.slice(1), k)}`, x: `=NPV(${+k.toFixed(5)}, B5:B${T + 4}) + B4`, v: n(v) },
        { t: v > 0 ? 'The NPV is positive, so the project adds value: say yes.' : 'The NPV is negative, so the project destroys value: say no.' },
      ],
    };
  },
};

export default {
  id: 'l4', n: 4, title: 'Capital budgeting: NPV, IRR and other rules', chapters: 'Ch 8 · List 4',
  recap,
  exercises: [npvIrr, twoProjects, paybackEx, pi, crossover, aar, operating, capmNpv, mirr, multiIrr].map((e) => withHints(e, REFS)),
};
