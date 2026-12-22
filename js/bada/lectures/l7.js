// Topic 7: linear programming with Solver.
import { n, s } from '../../core.js';
import { table } from '../../lectures/h.js';
import { lp } from '../../solver.js';
import { K, S, B, choose, quiz, topic, firm } from '../kit.js';

const picture = `<svg class="ldraw" viewBox="0 0 420 230" role="img" aria-label="The allowed plans form an area. The best plan is in a corner."><path class="ax" d="M46 14V194H406"/><path class="ar" d="M46 194V74L166 74L256 134L286 194Z"/><path class="ln thin" d="M46 74H300M106 34L326 181M226 74L300 222"/><path class="ln clay" d="M66 24L346 164" stroke-dasharray="5 4"/><circle cx="166" cy="74" r="5"/><text x="176" y="66">best corner</text><text x="100" y="150">allowed plans</text><text class="clay" x="350" y="160">same profit</text><text class="mu" x="406" y="216" text-anchor="end">product 1</text><text class="mu" x="6" y="12">product 2</text></svg>`;
const recap = `
<h3>What is linear programming?</h3>
<div class="formulas">
  <div>You have limited hours, material or money. You want the plan that gives the most profit (or the lowest cost). If all formulas only multiply a decision by a <b>fixed number</b> and add up, this is a <b>linear program</b> (LP). For example: 30 × litres of A + 40 × litres of B. It is not linear if you multiply two decisions with each other, square a decision, or use IF on a decision.</div>
</div>
<h3>Every model has three parts</h3>
<div class="formulas">
  <div><b>1. Decisions</b> (changing cells): what you choose. For example litres of each paint. These cells hold plain numbers, no formulas.<br><b>2. Objective:</b> one cell with a formula, to make as large or as small as possible. For example the total profit.<br><b>3. Constraints:</b> the rules. Used ≤ available, or produced ≥ needed.</div>
</div>
<h3>How to set it up</h3>
${table(['', 'Paint A', 'Paint B', 'Available', 'Used'], [['Litres', '<b>0</b>', '<b>0</b>', '', ''], ['Profit per litre', 30, 40, '', ''], ['Mixing hours', 1, 2, 80, '=SUMPRODUCT(litres, hours)'], ['Filling hours', 2, 1, 100, '=SUMPRODUCT(litres, hours)']])}
<div class="formulas">
  <div>The objective is <code>=SUMPRODUCT(litres, profit)</code>. The formula for “Used” is the same in every row, so write it once and fill it down. Put $ signs in the cells of the litres, such as $B$2:$C$2. A $ keeps a cell fixed when you fill down. The litres stand in one row for all formulas, so they must stay fixed. The hours are different in every row, so they get no $.</div>
</div>
<h3>Then use Solver</h3>
<div class="formulas">
  <div>Press <b>Solver</b>. Set the objective cell, choose Max or Min, give the changing cells, and add the constraints (used ≤ available). Choose the method <b>Simplex LP</b> and press Solve. Simplex is the name of the method. It is made for linear models and always finds the best plan, if there is one.</div>
  <div>You cannot make −5 litres. So leave the box <b>Changing cells cannot be negative</b> ticked in the Solver window. Then you do not need an extra constraint for this. (In Excel the box is called “Make Unconstrained Variables Non-Negative”.)</div>
  <div>In the example, Solver finds 40 litres of A and 20 litres of B. The profit is 30 × 40 + 40 × 20 = 2,000. Check: mixing uses 40 + 2 × 20 = 80 hours and filling uses 2 × 40 + 20 = 100 hours. Both are used up.</div>
</div>
${picture}
<div class="formulas"><div>All allowed plans together form an area. The best plan is always in a <b>corner</b>. Solver walks from corner to corner until no other one is better.</div></div>
<h3>The sensitivity report</h3>
<div class="formulas">
  <div>After Solver has found the plan, Excel can also make this report. It tells you what happens to the best profit if one number changes. <b>Final value</b> is the amount in the best plan.</div>
  <div><b>Shadow price:</b> how much the objective changes when you get <b>one more unit</b> of a resource. A resource that is not used up has a shadow price of 0, because you already have more than you need. What is left over is also called <b>slack</b>. A resource that is used up and holds the plan back is called a <b>bottleneck</b>.<br><b>Allowable increase and decrease:</b> how far you may go before the shadow price changes. If you go further, each extra unit brings less or nothing, and you must run Solver again to know.<br><b>Reduced cost:</b> for a product you do not make: how much its profit must rise before it is worth making. When you look for the highest profit, Excel shows it with a minus: −5 means that 5 is missing.</div>
  <div class="fx">New profit = old profit + shadow price × extra units (inside the allowed range)</div>
  <div>In the paint example, the shadow price of mixing is 16.67. So 3 more mixing hours raise the profit by 3 × 16.67 = 50.</div>
</div>
<p class="tip">Solver says “no plan fits all the rules”? Then two or more rules cannot be true at the same time. Solver says “no limit”? Then the profit can grow forever, because you forgot a constraint.</p>`;

const RES = [['Mixing hours', 'Filling hours', 'Storage space'], ['Machine hours', 'Worker hours', 'Bottling hours'], ['Mixing hours', 'Oven hours', 'Packing hours']];
const GOODS = [['White paint', 'Blue paint', 'Wood oil', 'Varnish'], ['Lemonade', 'Apple juice', 'Iced tea', 'Ginger beer'], ['Muesli', 'Oat flakes', 'Nut mix', 'Dried fruit']];
const UNIT = ['barrels', 'crates', 'sacks']; // RES, GOODS and UNIT belong together, row by row

const check = {
  id: 'lp-check-plan', title: 'Is this plan allowed? What does it earn?', ch: 'The model',
  gen(r) {
    const f = firm(r), g = r.int(0, 2), G = r.shuffle(GOODS[g]).slice(0, 2), Rs = RES[g], c = [r.step(12, 40, 2), r.step(12, 40, 2)], a = [0, 1, 2].map(() => [r.int(1, 5), r.int(1, 5)]), x = [r.step(20, 80, 10), r.step(20, 80, 10)], use = a.map((q) => q[0] * x[0] + q[1] * x[1]), over = r.chance(0.5) ? r.int(0, 2) : -1, b = use.map((u, i) => (i === over ? u - r.step(10, 40, 10) : u + r.step(10, 90, 10)));
    return {
      text: `<p>${f} makes ${G[0].toLowerCase()} and ${G[1].toLowerCase()}. The boss suggests a plan for next week: ${x[0]} ${UNIT[g]} of ${G[0].toLowerCase()} and ${x[1]} ${UNIT[g]} of ${G[1].toLowerCase()}.</p>${table(['', ...G, 'Available'], [['Profit each', ...c, ''], ...a.map((q, i) => [Rs[i], ...q, b[i]])])}<p>What does the plan earn? How much of each resource does it use? Is it allowed?</p>`,
      how: 'For every row, multiply the plan by the numbers in the row and add up. SUMPRODUCT does this in one step. A plan is only allowed if <b>every</b> resource is enough.',
      vars: `Plan: ${x[0]} and ${x[1]} · profit each: ${c[0]} and ${c[1]} · available: ${b.join(', ')}`,
      data: [['', ...G, 'Available'], ['Plan', K('x.1', x[0]), K('x.2', x[1])], ['Profit each', K('c.1', c[0]), K('c.2', c[1])], ...a.map((q, i) => [Rs[i], K(`${'opq'[i]}.1`, q[0]), K(`${'opq'[i]}.2`, q[1]), K(`l.${i + 1}`, b[i])])],
      along: 'l',
      steps: [
        S('z', 'Profit of the plan', 'SUMPRODUCT({x},{c})', 'amount times profit for each product, added up', 'num'),
        B('u', 3, 'Used', (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})`, 'amount times need for each product, added up', 'num'),
        B('s', 3, 'Left over', (i) => `{l.${i}}-{u.${i}}`, 'available minus used. A result below 0 means that there is not enough', 'num'),
      ],
      answers: [{ label: 'Profit of the plan', of: 'z' }, ...Rs.map((q, i) => ({ label: `${q} used`, of: `u.${i + 1}`, how: 'The same SUMPRODUCT as for the profit, but with the numbers of this row.' })),
        { kind: 'choice', make: () => choose('Is the plan allowed?', [['Yes, all resources are enough', over < 0 ? 'Every row uses no more than what is available.' : `Look at ${Rs[over].toLowerCase()} again: the plan needs more than there is.`], ['No, at least one resource is not enough', over < 0 ? 'Compare each “used” with “available”. All of them fit.' : `${Rs[over]}: the plan needs ${use[over]}, but only ${b[over]} are there.`]], over < 0 ? 0 : 1, { how: 'Compare “used” with “available” in every row. One row where used is higher is enough to make the plan impossible.' }) }],
      slips: [
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied the total amount by an average profit.', fix: 'Each product has its own profit: use SUMPRODUCT(plan, profit).' },
        { at: 'z', wrong: 'SUM({c})', why: 'You added the profits per unit without the amounts.', fix: 'Multiply each by the amount in the plan first.' },
        { at: 'u', wrong: (i) => `SUM({${'opq'[i - 1]}})`, why: 'You added the needs per unit without the amounts.', fix: 'Multiply each need by the amount in the plan: SUMPRODUCT(plan, needs).' },
      ],
      meaning: `${over < 0 ? `Yes, the plan is allowed: no resource is used more than there is. The firm can make it and earns ${n(c[0] * x[0] + c[1] * x[1], 0)}. But nobody knows yet if it is the best plan.` : `No, the plan is not allowed. ${Rs[over]}: the plan needs ${use[over]}, but only ${b[over]} are there. The firm must make less, or get ${use[over] - b[over]} more.`} These formulas are the heart of every LP model. When they work for one plan, Solver can search for the best plan for you.`,
    };
  },
};

// a mix with a corner that uses at least two resources
const mixData = (r, k, g = r.int(0, 2)) => ({ g, Rs: RES[g], c: Array.from({ length: k }, () => r.step(15, 60, 1)), a: [0, 1, 2].map(() => Array.from({ length: k }, () => r.int(1, 6))), b: [0, 1, 2].map(() => r.step(120, 480, 20)) });
const mix = {
  id: 'lp-product-mix', title: 'Two products: find the best plan with Solver', ch: 'Solver',
  gen(r) {
    const f = firm(r), { g, Rs, c, a, b } = mixData(r, 2), G = r.shuffle(GOODS[g]).slice(0, 2);
    return {
      text: `<p>${f} makes ${G[0].toLowerCase()} and ${G[1].toLowerCase()}. It can sell everything it makes. How many ${UNIT[g]} of each should it make next week to earn the most? (Parts of a unit are fine, so do not round.)</p>${table([`Per ${UNIT[g].slice(0, -1)}`, ...G, 'Available'], [['Profit', ...c, ''], ...a.map((q, i) => [Rs[i], ...q, b[i]])])}`,
      how: 'Build the model first: a total profit cell and a “used” cell for each resource. Then let Solver change the two amounts. The rule is: used ≤ available.',
      vars: `Decisions: amounts of the two products · profit ${c[0]} and ${c[1]} · available ${b.join(', ')}`,
      data: [['', ...G, 'Available'], ['Make this much', K('x.1', 0), K('x.2', 0)], ['Profit each', K('c.1', c[0]), K('c.2', c[1])], ...a.map((q, i) => [Rs[i], K(`${'opq'[i]}.1`, q[0]), K(`${'opq'[i]}.2`, q[1]), K(`l.${i + 1}`, b[i])])],
      along: 'l',
      steps: [S('z', 'Total profit', 'SUMPRODUCT({x},{c})', 'the objective: amount times profit, added up', 'n2'), B('u', 3, 'Used', (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})`, 'what the plan needs of this resource: amount times need, added up', 'n2')],
      solver: { goal: 'z', vars: 'x', names: G, rules: [{ l: '{u}', op: '<=', r: '{l}', name: Rs }] },
      check: (v, q) => q.x.every((t) => t > 4) && !q.report.degenerate,
      answers: [...G.map((q, i) => ({ label: `${q} (${UNIT[g]})`, of: `x.${i + 1}` })), { label: 'Total profit', of: 'z', kind: 'money', how: 'After Solver has filled in the amounts, read the profit cell.' }],
      slips: [{ at: 'z', wrong: 'SUM({x})', why: 'You counted the units, not the profit.', fix: 'Multiply each amount by its own profit: SUMPRODUCT.' }],
      meaning: (v) => { const left = (i) => v(`l.${i + 1}`) - v(`u.${i + 1}`) > 0.01, full = Rs.filter((_, i) => !left(i)).map((q) => q.toLowerCase()); return `The firm should make ${s(v('x.1'), 2)} ${UNIT[g]} of ${G[0].toLowerCase()} and ${s(v('x.2'), 2)} ${UNIT[g]} of ${G[1].toLowerCase()}. It then earns ${n(v('z'), 2)}. This plan uses up all ${full.join(' and all ')}. These are the bottleneck: they stop the firm from making more. ${Rs.filter((_, i) => left(i)).map((q) => `Some ${q.toLowerCase()} ${q.endsWith('s') ? 'are' : 'is'} left over, so more of ${q.endsWith('s') ? 'them' : 'it'} would not help.`).join(' ')}`; },
    };
  },
};

const mix3 = {
  id: 'lp-three-products', title: 'Three products, a sales limit and a promise', ch: 'Solver',
  gen(r) {
    const f = firm(r), { g, Rs, c, a, b } = mixData(r, 3), G = r.shuffle(GOODS[g]).slice(0, 3), cap = r.step(20, 60, 5), prom = r.step(5, 20, 5);
    return {
      text: `<p>${f} plans next week. This time there are two extra rules:</p><ul><li>It can sell at most <b>${cap}</b> ${UNIT[g]} of ${G[0].toLowerCase()}.</li><li>It has promised a customer at least <b>${prom}</b> ${UNIT[g]} of ${G[2].toLowerCase()}.</li></ul>${table([`Per ${UNIT[g].slice(0, -1)}`, ...G, 'Available'], [['Profit', ...c, ''], ...a.map((q, i) => [Rs[i], ...q, b[i]])])}<p>What is the best plan? (Parts of a unit are fine, so do not round.)</p>`,
      how: 'The model is the same as with two products, only one column wider. The two extra rules go straight into Solver: a changing cell can stand on the left side of a constraint too. “At most” is ≤ and “at least” is ≥.',
      vars: `Profit ${c.join(', ')} · available ${b.join(', ')} · ${G[0]} ≤ ${cap} · ${G[2]} ≥ ${prom}`,
      data: [['', ...G, 'Available'], ['Make this much', ...[1, 2, 3].map((i) => K(`x.${i}`, 0))], ['Profit each', ...c.map((q, i) => K(`c.${i + 1}`, q))], ...a.map((q, i) => [Rs[i], ...q.map((t, j) => K(`${'opq'[i]}.${j + 1}`, t)), K(`l.${i + 1}`, b[i])]), [`Most ${G[0].toLowerCase()} we can sell`, K('cap', cap)], [`Promised ${G[2].toLowerCase()}`, K('pm', prom)]],
      along: 'l',
      steps: [S('z', 'Total profit', 'SUMPRODUCT({x},{c})', 'the objective: amount times profit, added up', 'n2'), B('u', 3, 'Used', (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})`, 'what the plan needs of this resource: amount times need, added up', 'n2')],
      solver: { goal: 'z', vars: 'x', names: G, rules: [{ l: '{u}', op: '<=', r: '{l}', name: Rs }, { l: '{x.1}', op: '<=', r: '{cap}', name: `Sales limit for ${G[0].toLowerCase()}` }, { l: '{x.3}', op: '>=', r: '{pm}', name: `Promise for ${G[2].toLowerCase()}` }] },
      check: (v, q) => q.x[0] > 3 && q.x[1] > 3 && !q.report.degenerate && (q.x[0] > cap - 0.01 || Math.abs(q.x[2] - prom) < 0.01),
      answers: [...G.map((q, i) => ({ label: `${q} (${UNIT[g]})`, of: `x.${i + 1}` })), { label: 'Total profit', of: 'z', kind: 'money', how: 'After Solver has filled in the amounts, read the profit cell.' }],
      meaning: (v) => `The firm should make ${G.map((q, i) => `${s(v(`x.${i + 1}`), 2)} ${UNIT[g]} of ${q.toLowerCase()}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}. It then earns ${n(v('z'), 2)}.${Math.abs(v('x.3') - prom) < 0.01 ? ` It makes no more ${G[2].toLowerCase()} than it promised. So this promise costs money: without it, the resources would go to something better.` : ''}${v('x.1') > cap - 0.01 ? ` The sales limit for ${G[0].toLowerCase()} is reached. If the firm could sell more of it, for example with more advertising, the profit could be higher.` : ''}`,
    };
  },
};

const sens = {
  id: 'lp-sensitivity', title: 'Read the sensitivity report', ch: 'Sensitivity',
  gen(r) {
    let d, q, bind, zero, out, G, tries = 0;
    do { d = mixData(r, 3); d.c = d.c.map((x) => x); q = lp({ c: d.c, rows: d.a.map((a, i) => ({ a, op: '<=', b: d.b[i] })) }); bind = -1; if (++tries > 3000) break; if (q.status !== 'optimal' || !q.report || q.report.other || q.report.degenerate) continue;
      out = q.x.findIndex((x) => x < 1e-7); bind = q.report.cons.findIndex((x) => x.shadow > 0.5 && x.inc > 15 && x.inc < 1e6); zero = q.report.cons.findIndex((x) => Math.abs(x.shadow) < 1e-9);
      if (q.x.filter((x) => x < 1e-7).length !== 1 || zero < 0 || (bind >= 0 && Math.abs(q.report.vars[out].reduced) < 0.3)) bind = -1;
    } while (bind < 0);
    const { g, Rs, c, a, b } = d, f = firm(r), rp = q.report, extra = Math.max(5, Math.min(60, Math.floor((rp.cons[bind].inc * r.pick([0.4, 0.6, 0.8])) / 5) * 5)), sh = +rp.cons[bind].shadow.toFixed(3), rc = +rp.vars[out].reduced.toFixed(3), off = r.pick([0.6, 1.4]), wage = Math.max(1, Math.round(sh * off)), z = +q.z.toFixed(2), lim = (x) => (isFinite(x) && x < 1e20 ? s(x, 2) : 'no limit'); G = r.shuffle(GOODS[g]).slice(0, 3);
    const yes = sh > wage;
    return {
      text: `<p>${f} has run Solver. The best plan earns <b>${n(z, 2)}</b>. This is the sensitivity report:</p>${table(['Changing cells', 'Final value', 'Reduced cost', 'Profit each'], G.map((x, i) => [x, s(q.x[i], 2), s(rp.vars[i].reduced, 3), c[i]]))}${table(['Constraints', 'Used', 'Shadow price', 'Available', 'Allowable increase'], Rs.map((x, i) => [x, s(a[i].reduce((t, v, j) => t + v * q.x[j], 0), 2), s(rp.cons[i].shadow, 3), b[i], lim(rp.cons[i].inc)]))}<p>What is the profit if the firm gets <b>${extra} more</b> ${Rs[bind].toLowerCase()} for free? What must ${G[out].toLowerCase()} earn per ${UNIT[g].slice(0, -1)} before it is worth making? And what is the profit with 10 more ${Rs[zero].toLowerCase()}?</p>`,
      how: 'You do not need to solve anything again. For more of a resource, use its <b>shadow price</b>. For a product that is not made, use its <b>reduced cost</b>: it says how much profit per unit is missing.',
      vars: `Profit now = ${n(z, 2)} · shadow price of ${Rs[bind].toLowerCase()} = ${sh} · shadow price of ${Rs[zero].toLowerCase()} = 0 · reduced cost of ${G[out].toLowerCase()} = ${rc}, profit now ${c[out]}`,
      data: [['Profit now', K('z', z)], [`Shadow price: ${Rs[bind].toLowerCase()}`, K('sh', sh)], [`Extra ${Rs[bind].toLowerCase()}`, K('e', extra)], [`Profit each: ${G[out].toLowerCase()}`, K('c', c[out])], [`Reduced cost: ${G[out].toLowerCase()}`, K('rc', rc)], [`Shadow price: ${Rs[zero].toLowerCase()}`, K('s0', 0)], [`Extra ${Rs[zero].toLowerCase()}`, K('e0', 10)]],
      steps: [
        S('p1', `Profit with ${extra} more ${Rs[bind].toLowerCase()}`, '{z}+{sh}*{e}', `${extra} is below the allowable increase, so the shadow price holds for all of them. Profit now plus shadow price times extra units`, 'n2'),
        S('p2', `Profit ${G[out].toLowerCase()} must earn`, '{c}-{rc}', 'the profit it has now plus what is missing. The reduced cost has a minus here, and minus a minus makes a plus', 'n2'),
        S('p3', `Profit with 10 more ${Rs[zero].toLowerCase()}`, '{z}+{s0}*{e0}', 'some is left over already, so the shadow price is 0 and more does not help', 'n2'),
      ],
      answers: [{ label: `Profit with ${extra} more ${Rs[bind].toLowerCase()}`, of: 'p1', kind: 'money' }, { label: `${G[out]} must earn at least (per ${UNIT[g].slice(0, -1)})`, of: 'p2', kind: 'money', how: 'The reduced cost tells how much is missing. Add it (without the minus) to the profit it has now.' }, { label: `Profit with 10 more ${Rs[zero].toLowerCase()}`, of: 'p3', kind: 'money', how: 'Look at the shadow price of this resource. Is it used up in the best plan?' },
        choose(`The firm can buy extra ${Rs[bind].toLowerCase()} for ${wage} each. This comes on top of the normal cost, which is already taken off in the profit numbers. Is it worth it?`, [['Yes', yes ? `Each one brings ${s(sh, 2)}, and costs only ${wage} extra.` : `Each one brings only ${s(sh, 2)}, but costs ${wage} extra.`], ['No', yes ? `Each one brings ${s(sh, 2)}. That is more than ${wage}.` : `Each one brings ${s(sh, 2)}. That is not more than ${wage}.`]], yes ? 0 : 1, { how: 'Compare the shadow price with the extra price per unit.' })],
      slips: [
        { at: 'p1', wrong: '{z}+{sh}', why: 'You added the value of only one extra unit.', fix: 'Multiply the shadow price by the number of extra units.' },
        { at: 'p1', wrong: '{sh}*{e}', why: 'This is only the extra profit.', fix: 'Add it to the profit the firm has now.' },
        { at: 'p2', wrong: '{c}+{rc}', why: 'You went the wrong way: this product needs a higher profit, not a lower one.', fix: 'The reduced cost is negative. Add its size to the profit now.' },
        { at: 'p2', wrong: '-{rc}', why: 'This is only what is missing.', fix: 'Add it to the profit the product has now.' },
        { at: 'p3', wrong: '{z}+{sh}*{e0}', why: 'You used the shadow price of the wrong resource.', fix: `Look at the row of ${Rs[zero].toLowerCase()}. Its shadow price is 0.` },
      ],
      meaning: `The shadow price is the highest extra price you should pay for one more unit. One more unit of ${Rs[bind].toLowerCase()} brings ${s(sh, 2)} and would cost ${wage} extra. ${yes ? 'It brings more than it costs, so yes, the firm should buy.' : 'It does not bring more than it costs, so no, the firm should not buy.'} But the shadow price only holds up to the allowable increase of ${lim(rp.cons[bind].inc)}. After that, something else becomes the bottleneck.`,
    };
  },
};

const blend = {
  id: 'lp-blend', title: 'The cheapest mix that follows the rules', ch: 'Solver',
  gen(r) {
    const f = firm(r), nm = ['Oats', 'Maize', 'Soy'], c = [r.step(1.8, 2.6, 0.1), r.step(1.4, 2.2, 0.1), r.step(3.6, 5.2, 0.1)], pr = [r.int(11, 14), r.int(7, 10), r.int(38, 46)], fi = [r.int(9, 12), r.int(2, 4), r.int(5, 8)], tot = r.step(100, 500, 100), np = r.int(16, 24), mf = r.step(5, 7, 0.5);
    return {
      text: `<p>${f} mixes horse feed from oats, maize and soy. It needs exactly <b>${tot} kg</b>. The mix must hold <b>at least ${np}%</b> protein and <b>at least ${mf}%</b> fibre. What is the cheapest mix? (Leave the decimals in your answers.)</p>${table(['', ...nm], [['Price per kg', ...c.map((x) => x.toFixed(2))], ['Protein', ...pr.map((x) => `${x}%`)], ['Fibre', ...fi.map((x) => `${x}%`)]])}`,
      how: 'The decisions are the kilos of each ingredient. The objective is the total cost, and this time you want it as <b>small</b> as possible. Work with kilos of protein and kilos of fibre: kilos of oats × protein share of oats, and so on. Do not take the average of the percentages. It would only be right if you used the same number of kilos of each ingredient.',
      vars: `Total = ${tot} kg · protein needed = ${np}% × ${tot} = ${s(np * tot / 100, 1)} kg · fibre needed = ${mf}% × ${tot} = ${s(mf * tot / 100, 1)} kg`,
      data: [['', ...nm], ['Kilos', ...[1, 2, 3].map((i) => K(`x.${i}`, 0))], ['Price per kg', ...c.map((x, i) => K(`c.${i + 1}`, x))], ['Protein share', ...pr.map((x, i) => K(`p.${i + 1}`, x / 100))], ['Fibre share', ...fi.map((x, i) => K(`q.${i + 1}`, x / 100))], ['Total kilos', K('T', tot)], ['Protein wanted', K('np', np / 100)], ['Fibre wanted', K('nf', mf / 100)]],
      steps: [
        S('z', 'Total cost', 'SUMPRODUCT({x},{c})', 'the objective, to be as small as possible', 'n2'), S('t', 'Kilos in the mix', 'SUM({x})', 'all kilos added up. It must be exactly the total', 'n2'),
        S('hp', 'Protein in the mix (kg)', 'SUMPRODUCT({x},{p})', 'kilos of each ingredient times its share, added up', 'n2'), S('hf', 'Fibre in the mix (kg)', 'SUMPRODUCT({x},{q})', 'kilos of each ingredient times its share, added up', 'n2'),
        S('rp', 'Protein needed (kg)', '{np}*{T}', 'the wanted share times the total kilos', 'n2'), S('rf', 'Fibre needed (kg)', '{nf}*{T}', 'the wanted share times the total kilos', 'n2'),
      ],
      solver: { goal: 'z', max: false, vars: 'x', names: nm, rules: [{ l: '{t}', op: '=', r: '{T}', name: 'Total weight', unit: 'kg' }, { l: '{hp}', op: '>=', r: '{rp}', name: 'Protein', unit: 'kg' }, { l: '{hf}', op: '>=', r: '{rf}', name: 'Fibre', unit: 'kg' }] },
      check: (v, q) => q.x.every((t) => t > 0.02 * tot) && !q.report.degenerate,
      answers: [...nm.map((q, i) => ({ label: `${q} (kg)`, of: `x.${i + 1}` })), { label: 'Cost of the mix', of: 'z', kind: 'money', how: 'After Solver has filled in the kilos, read the cost cell.' }],
      meaning: (v) => `The firm should mix about ${s(v('x.1'), 1)} kg of oats, ${s(v('x.2'), 1)} kg of maize and ${s(v('x.3'), 1)} kg of soy. This costs ${n(v('z'), 2)}. Soy is expensive but full of protein, maize is cheap, and oats bring the most fibre. The best mix holds exactly as much protein and fibre as needed, because more would only cost money.`,
    };
  },
};

const bank = [
  ['What are the changing cells in Solver?', [['The decisions', 'Solver tries out values in these cells.'], ['The limits of the resources', 'They are given and stand in the constraints.'], ['The total profit', 'That is the objective.'], ['All cells with formulas', 'Changing cells must hold plain numbers, no formulas.']]],
  ['Of a resource, 25 hours are left over. What is its shadow price?', [['0', 'You already have more than you need, so one more hour is worth nothing.'], ['25', 'This is what is left over (the slack), not a price.'], ['It is negative', 'More of a resource never hurts, because you do not have to use it.'], ['The hourly wage', 'The shadow price comes from the model, not from the wage.']]],
  ['Solver says that no plan fits all the rules. What happened?', [['Two or more constraints cannot be true at the same time', 'Look for a limit that is too low or a promise that is too high.'], ['You forgot a constraint', 'Then Solver would say that the profit has no limit.'], ['The profit is zero', 'A profit of zero is still a plan.'], ['The numbers are not whole', 'Simplex LP does not need whole numbers.']]],
  ['Which formula is linear?', [['=3*A1+5*B1', 'Only a number times a decision, added up.'], ['=A1*B1', 'Two decisions multiplied with each other are not linear. One of the two must be a fixed number.'], ['=A1^2', 'A square makes a curve.'], ['=IF(A1>10,5,0)', 'IF makes a jump. Simplex cannot handle this.']]],
  ['Shadow price 12, allowable increase 30. What are 50 extra hours worth?', [['At least 360, but the report cannot say exactly', 'The 12 only holds for the first 30 hours. Solve again.'], ['Exactly 600', 'The shadow price does not hold for all 50 hours.'], ['Exactly 0', 'The first 30 hours surely bring something.'], ['Exactly 360', 'Hours 31 to 50 may still bring a little.']]],
  ['Where is the best plan of an LP?', [['In a corner of the allowed area', 'If there is a best plan, at least one corner is best.'], ['In the middle of the allowed area', 'You can always walk from there to something better.'], ['Where all resources are used up', 'Often some resource is left over.'], ['Where both products are equal', 'There is no reason for that.']]],
];

export default topic(7, 'The best plan with Solver (LP)', 'Decisions · constraints · Solver · shadow prices', recap, [check, mix, mix3, sens, blend, quiz('quiz-lp', 'Quick quiz: linear programming', bank)]);
