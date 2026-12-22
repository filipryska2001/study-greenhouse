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
      more: (at, fill) => { // another layout: one cell per product, then the sum
        const L = [['3', 'c', 'Profit', 'z'], ['4', 'o', `${Rs[0]}`, 'u.1'], ['5', 'p', `${Rs[1]}`, 'u.2'], ['6', 'q', `${Rs[2]}`, 'u.3']], [g1, g2] = G.map((q) => q.toLowerCase());
        return [{ alt: Object.fromEntries(L.flatMap(([r1, k, , key]) => [[`L${r1}`, fill(`{x.1}*{${k}.1}`)], [`M${r1}`, fill(`{x.2}*{${k}.2}`)], [at[key], `=L${r1}+M${r1}`]])),
          names: Object.fromEntries(L.flatMap(([r1, , nm]) => [[`L${r1}`, `${nm} of ${g1}: amount times the number for one unit`], [`M${r1}`, `${nm} of ${g2}: amount times the number for one unit`]])),
          lib: L.flatMap(([r1, k]) => [
            { id: `M${r1}copy`, step: `M${r1}`, wrong: `=L${r1}`, why: `This cell only repeats the number of ${g1}. But ${g2} has its own amount and its own number per unit.`, fix: `Work out ${g2} on its own: its amount in the plan times its number in this row.` },
            { id: `L${r1}copy`, step: `L${r1}`, wrong: `=M${r1}`, why: `This cell only repeats the number of ${g2}. But ${g1} has its own amount and its own number per unit.`, fix: `Work out ${g1} on its own: its amount in the plan times its number in this row.` },
            { id: `M${r1}rate`, step: `M${r1}`, wrong: fill(`{x.2}*{${k}.1}`), why: `You multiplied the amount of ${g2} by the number of ${g1}.`, fix: `Take the number from the column of ${g2}.` },
            { id: `L${r1}rate`, step: `L${r1}`, wrong: fill(`{x.1}*{${k}.2}`), why: `You multiplied the amount of ${g1} by the number of ${g2}.`, fix: `Take the number from the column of ${g1}.` },
            { id: `M${r1}amt`, step: `M${r1}`, wrong: fill(`{x.1}*{${k}.2}`), why: `You used the amount of ${g1} for ${g2}.`, fix: `Take the amount of ${g2} from the plan.` },
            { id: `L${r1}amt`, step: `L${r1}`, wrong: fill(`{x.2}*{${k}.1}`), why: `You used the amount of ${g2} for ${g1}.`, fix: `Take the amount of ${g1} from the plan.` },
            { id: `M${r1}one`, step: `M${r1}`, wrong: fill(`{${k}.2}`), why: `This is the number for only one unit of ${g2}. The plan makes many.`, fix: 'Multiply it by the amount in the plan.' },
            { id: `L${r1}one`, step: `L${r1}`, wrong: fill(`{${k}.1}`), why: `This is the number for only one unit of ${g1}. The plan makes many.`, fix: 'Multiply it by the amount in the plan.' },
            { id: `M${r1}plus`, step: `M${r1}`, wrong: fill(`{x.2}+{${k}.2}`), why: 'You added the amount and the number for one unit. Many units need many times as much.', fix: 'Multiply the two numbers.' },
          ]) }]; },
      slips: [
        { id: 'z-allhours', at: 'z', wrong: 'SUMPRODUCT({x},{c})-SUM({u})', why: 'You took the used hours or space away from the profit. Hours and space are not money. These are different things. The profit per unit is already what is left after all costs.', fix: 'Stop after amount times profit, added up.' },
        { id: 'z-left', at: 'z', wrong: 'SUMPRODUCT({x},{c})-SUM({l})', why: 'You took the available hours or space away from the profit. Hours and space are not money.', fix: 'Stop after amount times profit, added up.' },
        ...[2, 3].map((i) => ({ id: `z-res${i}`, at: 'z', wrong: `SUMPRODUCT({x},{c})-{u.${i}}`, why: `You took the used ${Rs[i - 1].toLowerCase()} away from the profit. This is not money. The profit per unit is already what is left after all costs.`, fix: 'Stop after amount times profit, added up.' })),
        // one row at a time: here the student types every row
        ...[0, 1, 2].flatMap((i) => { const k = 'opq'[i], at1 = `u.${i + 1}`, R = Rs[i].toLowerCase(), [g1, g2] = G.map((q) => q.toLowerCase()); return [
          ...[0, 1, 2].filter((j) => j !== i).map((j) => ({ id: `row${i}${j}`, at: at1, wrong: `SUMPRODUCT({x},{${'opq'[j]}})`, why: `This row is about ${R}, but you multiplied the plan by the numbers in the row of ${Rs[j].toLowerCase()}.`, fix: `Take the two numbers from the row “${Rs[i]}”.` })),
          { id: `avg1${i}`, at: at1, wrong: `AVERAGE({${k}})*{x.1}`, why: `You took the average need of the two products and multiplied it by the number of ${UNIT[g]} of only one product. But the plan makes both products, so there are more ${UNIT[g]} in total.`, fix: 'Multiply the amount of each product by its own need, then add up.' },
          { id: `avg2${i}`, at: at1, wrong: `AVERAGE({${k}})*{x.2}`, why: `You took the average need of the two products and multiplied it by the number of ${UNIT[g]} of only one product. But the plan makes both products, so there are more ${UNIT[g]} in total.`, fix: 'Multiply the amount of each product by its own need, then add up.' },
          { id: `bare2${i}`, at: at1, wrong: `{x.1}*{${k}.1}+{${k}.2}`, why: `You counted the need of only one ${UNIT[g].slice(0, -1)} of ${g2}. The plan makes many of them.`, fix: `Multiply the need of ${g2} by its amount in the plan too.` },
          { id: `bare1${i}`, at: at1, wrong: `{${k}.1}+{x.2}*{${k}.2}`, why: `You counted the need of only one ${UNIT[g].slice(0, -1)} of ${g1}. The plan makes many of them.`, fix: `Multiply the need of ${g1} by its amount in the plan too.` },
          { id: `zero2${i}`, at: at1, wrong: `{x.1}*{${k}.1}+{x.2}/10*{${k}.2}`, why: `The amount of ${g2} is ten times too small in your formula: a zero is missing.`, fix: `Click the cell with the amount of ${g2} instead of typing the number.` },
          { id: `zero1${i}`, at: at1, wrong: `{x.1}/10*{${k}.1}+{x.2}*{${k}.2}`, why: `The amount of ${g1} is ten times too small in your formula: a zero is missing.`, fix: `Click the cell with the amount of ${g1} instead of typing the number.` },
          { id: `one1${i}`, at: at1, wrong: `{x.1}*SUM({${k}})`, why: `You used the amount of ${g1} for both products. The plan has its own amount for ${g2}.`, fix: 'Multiply the amount of each product by its own need, then add up.' },
          { id: `one2${i}`, at: at1, wrong: `{x.2}*SUM({${k}})`, why: `You used the amount of ${g2} for both products. The plan has its own amount for ${g1}.`, fix: 'Multiply the amount of each product by its own need, then add up.' },
          { id: `prof${i}`, at: at1, wrong: `SUMPRODUCT({x},{${k}},{c})`, why: 'You also multiplied by the profit. This cell counts hours or space, not money.', fix: 'Multiply the amounts only by the needs in this row.' },
        ]; }),
        { id: 'z-avg1', at: 'z', wrong: 'AVERAGE({c})*{x.1}', why: `You took the average profit of the two products and multiplied it by the number of ${UNIT[g]} of only one product. The plan makes both.`, fix: 'Multiply the amount of each product by its own profit, then add up.' },
        { id: 'z-avg2', at: 'z', wrong: 'AVERAGE({c})*{x.2}', why: `You took the average profit of the two products and multiplied it by the number of ${UNIT[g]} of only one product. The plan makes both.`, fix: 'Multiply the amount of each product by its own profit, then add up.' },
        { id: 'z-bare2', at: 'z', wrong: '{x.1}*{c.1}+{c.2}', why: `You added the profit of only one ${UNIT[g].slice(0, -1)} of ${G[1].toLowerCase()}. The plan makes many of them.`, fix: 'Multiply each profit by its amount in the plan.' },
        { id: 'z-bare1', at: 'z', wrong: '{c.1}+{x.2}*{c.2}', why: `You added the profit of only one ${UNIT[g].slice(0, -1)} of ${G[0].toLowerCase()}. The plan makes many of them.`, fix: 'Multiply each profit by its amount in the plan.' },
        { id: 'z-zero2', at: 'z', wrong: '{x.1}*{c.1}+{x.2}/10*{c.2}', why: `The amount of ${G[1].toLowerCase()} is ten times too small in your formula: a zero is missing.`, fix: 'Click the cell with the amount instead of typing the number.' },
        { id: 'z-zero1', at: 'z', wrong: '{x.1}/10*{c.1}+{x.2}*{c.2}', why: `The amount of ${G[0].toLowerCase()} is ten times too small in your formula: a zero is missing.`, fix: 'Click the cell with the amount instead of typing the number.' },
        { id: 'z-one1', at: 'z', wrong: '{x.1}*SUM({c})', why: `You used the amount of ${G[0].toLowerCase()} for both products.`, fix: 'Multiply the amount of each product by its own profit, then add up.' },
        { id: 'z-one2', at: 'z', wrong: '{x.2}*SUM({c})', why: `You used the amount of ${G[1].toLowerCase()} for both products.`, fix: 'Multiply the amount of each product by its own profit, then add up.' },
        { id: 'z-hours', at: 'z', wrong: 'SUMPRODUCT({x},{c})-SUMPRODUCT({x},{o})', why: 'You took the hours or the space of the first resource away from the money. These are different things. The profit per unit is already what is left after all costs.', fix: 'Stop after amount times profit, added up.' },
        { at: 'z', wrong: 'SUM({x})*SUM({c})', why: 'You added the amounts, added the profits, and multiplied the two sums. That gives every product the profit of all products together.', fix: 'Multiply each amount by its own profit first, then add up.' },
        { at: 'z', wrong: '{x.1}*{c.2}+{x.2}*{c.1}', why: 'The products are crossed: each amount meets the profit of the other product.', fix: 'Check the order of the products in your rows. Amount and profit must belong to the same product.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})/SUM({x})', why: 'You divided by the number of units. That is the profit per unit, not the profit of the whole plan.', fix: 'Stop after amount times profit, added up.' },
        { at: 'u', wrong: (i) => `SUM({$x})*AVERAGE({${'opq'[i - 1]}})`, why: 'You multiplied the total amount by an average need. The products do not need the same.', fix: 'Multiply each amount by its own need, then add up: SUMPRODUCT.' },
        { at: 'u', wrong: (i) => `SUM({$x})*SUM({${'opq'[i - 1]}})`, why: 'You added the amounts, added the needs, and multiplied the two sums. That is far too much.', fix: 'Multiply each amount by its own need first, then add up.' },
        { at: 'u', wrong: (i) => `{l.${i}}-SUMPRODUCT({$x},{${'opq'[i - 1]}})`, why: 'This is what is left over: available minus used. The question here is how much the plan uses.', fix: 'Leave the available amount out: only plan times need, added up.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{c})`, why: 'You multiplied the plan by the profits. That is money, not hours or space.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'pqo'[i - 1]}})`, why: 'You took the needs from the row of another resource.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'qop'[i - 1]}})`, why: 'You took the needs from the row of another resource.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.2}+{x.2}*{${'opq'[i - 1]}.1}`, why: 'The products are crossed: each amount meets the need of the other product.', fix: 'Check the order of the products in your rows. Amount and need must belong to the same product.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})/SUM({$x})`, why: 'You divided by the number of units. That is the need per unit, not of the whole plan.', fix: 'Stop after amount times need, added up.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})/{l.${i}}`, why: 'You divided by what is available. That is the used share, not the used amount.', fix: 'Stop after amount times need, added up.' },
        { at: 's', wrong: (i) => `{u.${i}}-{l.${i}}`, why: 'You took used minus available. Then a minus means there is enough, which is the wrong way round.', fix: 'Take available minus used.' },
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied the total amount by an average profit.', fix: 'Each product has its own profit: use SUMPRODUCT(plan, profit).' },
        { at: 'z', wrong: '{x.1}*{c.1}', why: 'You counted only the first product. The other one earns money too.', fix: 'Add amount times profit of every product.' },
        { at: 'z', wrong: '{x.2}*{c.2}', why: 'You counted only the second product. The other one earns money too.', fix: 'Add amount times profit of every product.' },
        { at: 'z', wrong: 'SUM({x})', why: 'You counted the units, not the money.', fix: 'Multiply each amount by its own profit, then add up.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.1}`, why: 'You counted only the need of the first product.', fix: 'Add amount times need of every product.' },
        { at: 'u', wrong: (i) => `{x.2}*{${'opq'[i - 1]}.2}`, why: 'You counted only the need of the last product.', fix: 'Add amount times need of every product.' },
        { at: 'z', wrong: 'SUM({c})', why: 'You added the profits per unit without the amounts.', fix: 'Multiply each by the amount in the plan first.' },
        { at: 'u', wrong: (i) => `SUM({${'opq'[i - 1]}})`, why: 'You added the needs per unit without the amounts.', fix: 'Multiply each need by the amount in the plan: SUMPRODUCT(plan, needs).' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})*{l.1}/SUMPRODUCT({x},{o})', why: 'You changed the size of the plan so that it uses exactly what is there of one resource. But the question asks about the plan of the boss as it is.', fix: 'Work with the two amounts from the question. Only at the end you compare used with available.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})*{l.1}/SUMPRODUCT({$x},{o})`, why: 'You changed the size of the plan so that it uses exactly what is there of one resource. But the question asks about the plan of the boss as it is.', fix: 'Work with the two amounts from the question. Only at the end you compare used with available.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})*{l.2}/SUMPRODUCT({x},{p})', why: 'You changed the size of the plan so that it uses exactly what is there of one resource. But the question asks about the plan of the boss as it is.', fix: 'Work with the two amounts from the question. Only at the end you compare used with available.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})*{l.2}/SUMPRODUCT({$x},{p})`, why: 'You changed the size of the plan so that it uses exactly what is there of one resource. But the question asks about the plan of the boss as it is.', fix: 'Work with the two amounts from the question. Only at the end you compare used with available.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})*{l.3}/SUMPRODUCT({x},{q})', why: 'You changed the size of the plan so that it uses exactly what is there of one resource. But the question asks about the plan of the boss as it is.', fix: 'Work with the two amounts from the question. Only at the end you compare used with available.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})*{l.3}/SUMPRODUCT({$x},{q})`, why: 'You changed the size of the plan so that it uses exactly what is there of one resource. But the question asks about the plan of the boss as it is.', fix: 'Work with the two amounts from the question. Only at the end you compare used with available.' },
        { at: 'u', wrong: (i) => `MIN({l.${i}},SUMPRODUCT({$x},{${'opq'[i - 1]}}))`, why: 'You cut the used amount at what is available. Then a shortage can never show.', fix: 'Show what the plan really needs, also when it is more than there is.' },
        { at: 'u', wrong: (i) => `{l.${i}}`, why: 'This is what is available, not what the plan uses.', fix: 'Multiply each amount by its need, then add up.' },
        { at: 'u', wrong: (i) => `SUM({$x})`, why: 'You counted the units of the plan. Each unit needs a different amount of this resource.', fix: 'Multiply each amount by its own need, then add up.' },
        { at: 'u', wrong: (i) => `{x.1}/{${'opq'[i - 1]}.1}+{x.2}/{${'opq'[i - 1]}.2}`, why: 'You divided the amounts by the needs. A plan with more units needs more, so you must multiply.', fix: 'Multiply each amount by its own need, then add up.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})+{l.${i}}`, why: 'You added what is available to what is used. These are two numbers that you compare, not add.', fix: 'Stop after amount times need, added up.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.1}*{x.2}*{${'opq'[i - 1]}.2}`, why: 'You multiplied the two products with each other. Each product uses its own part of the resource.', fix: 'Put a plus between the products.' },
        { at: 'z', wrong: '{x.1}*{c.1}*{x.2}*{c.2}', why: 'You multiplied the two products with each other. Each product brings its own money.', fix: 'Put a plus between the products.' },
        { at: 'z', wrong: '{x.1}/{c.1}+{x.2}/{c.2}', why: 'You divided the amounts by the profits. More units bring more money, so you must multiply.', fix: 'Multiply each amount by its own profit, then add up.' },
        { at: 'z', wrong: 'ABS({x.1}*{c.1}-{x.2}*{c.2})', why: 'You took the difference between the two products. The firm sells both.', fix: 'Add the profit of both products.' },
        { at: 'z', wrong: 'MAX({x.1}*{c.1},{x.2}*{c.2})', why: 'You took only the product that earns more. The plan makes both.', fix: 'Add the profit of both products.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})/2', why: 'You divided by the number of products. That is an average, not the profit of the whole plan.', fix: 'Stop after amount times profit, added up.' },
      ],
      meaning: `${over < 0 ? `Yes, the plan is allowed: no resource is used more than there is. The firm can make it and earns ${n(c[0] * x[0] + c[1] * x[1], 0)}. But nobody knows yet if it is the best plan.` : `No, the plan is not allowed. ${Rs[over]}: the plan needs ${use[over]}, but only ${b[over]} are there. The firm must make less, or get ${use[over] - b[over]} more.`} These formulas are the heart of every LP model. When they work for one plan, Solver can search for the best plan for you.`,
    };
  },
};

// a mix with a corner that uses at least two resources
const mixData = (r, k, g = r.int(0, 2)) => ({ g, Rs: RES[g], c: Array.from({ length: k }, () => r.step(15, 60, 1)), a: [0, 1, 2].map(() => Array.from({ length: k }, () => r.int(1, 6))), b: [0, 1, 2].map(() => r.step(120, 480, 20)) });
// for the solver traps: a plan filled product by product, best rank first, inside all limits (promise first when there is one)
const greedy = (v, k, rank) => {
  const x = Array(k).fill(0), left = [1, 2, 3].map((i) => v(`l.${i}`)), add = (j, q) => { x[j - 1] += q; left.forEach((_, i) => { left[i] -= q * v(`${'opq'[i]}.${j}`); }); }, js = x.map((_, i) => i + 1).sort((a, b) => rank(b) - rank(a));
  if (k > 2) add(3, v('pm'));
  js.forEach((j) => add(j, Math.max(0, Math.min(...left.map((q, i) => q / v(`${'opq'[i]}.${j}`)), k > 2 && j === 1 ? v('cap') : Infinity))));
  return x;
};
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
      solver: { traps: [
        { plan: (v) => [v('x.2'), v('x.1')], why: `You typed the two amounts of the best plan the wrong way round. The amount of ${G[1].toLowerCase()} stands in the cell of ${G[0].toLowerCase()}, and the other way round.`, fix: `The first changing cell is ${G[0].toLowerCase()} and the second one is ${G[1].toLowerCase()}. Swap the two numbers.` },
        { plan: (v) => greedy(v, 2, (j) => v(`c.${j}`)), why: 'You gave everything to the product with the highest profit per unit. But this product also uses a lot of the limited resources, so a mix earns more.', fix: 'Let Solver change both amounts at the same time.' },
        { plan: (v) => greedy(v, 2, (j) => -v(`c.${j}`)), why: 'You made as much as possible of the product with the lower profit and used only the rest for the other one. That is not the best mix.', fix: 'Let Solver change both amounts at the same time.' },
        { plan: (v) => [1, 2].map((j) => Math.min(...[1, 2, 3].map((i) => v(`l.${i}`) / 2 / v(`${'opq'[i - 1]}.${j}`)))), why: 'You gave each product half of every resource and made as much as this half allows. But nobody asked for equal shares. Some hours then stay unused, and the products do not need the hours equally.', fix: 'Do not divide the hours yourself. Let Solver change both amounts at the same time, with one rule for each resource.' },
        { plan: (v) => { const t = Math.min(...[1, 2, 3].map((i) => v(`l.${i}`) / (v(`${'opq'[i - 1]}.1`) + v(`${'opq'[i - 1]}.2`)))); return [t, t]; }, why: 'You made the same amount of both products, as much as the resources allow. But the products do not earn the same and do not need the same hours.', fix: 'Let Solver choose a different amount for each product.' },
        { plan: (v) => greedy(v, 2, (j) => v(`c.${j}`) / (v(`o.${j}`) + v(`p.${j}`) + v(`q.${j}`))), why: 'You ranked the products by profit per hour, with all resources added up, and filled the plan with the best one first. But the resources are separate limits: one can be used up while another is still free.', fix: 'Let Solver change both amounts at the same time, with one rule for each resource.' },
        { plan: (v) => [1, 2].map((j) => Math.min(...[1, 2, 3].map((i) => v(`l.${i}`) / v(`${'opq'[i - 1]}.${j}`)))), why: 'You worked out for each product alone how much is possible with all the hours. But both products share the same hours, so you used them twice.', fix: 'For each resource, add up what both products need together. This sum must stay at or below what is available.' },
      ], goal: 'z', vars: 'x', names: G, rules: [{ l: '{u}', op: '<=', r: '{l}', name: Rs }] },
      check: (v, q) => q.x.every((t) => t > 4) && !q.report.degenerate,
      answers: [...G.map((q, i) => ({ label: `${q} (${UNIT[g]})`, of: `x.${i + 1}` })), { label: 'Total profit', of: 'z', kind: 'money', how: 'After Solver has filled in the amounts, read the profit cell.' }],
      slips: [
        ...[1, 2, 3].map((i) => ({ id: `z-res${i}`, at: 'z', wrong: `SUMPRODUCT({x},{c})-{u.${i}}`, why: `You took the used ${Rs[i - 1].toLowerCase()} away from the profit. This is not money. The profit per unit is already what is left after all costs.`, fix: 'Stop after amount times profit, added up.' })),
        { id: 'z-per2', at: 'z', wrong: 'SUMPRODUCT({x},{c})/SUM({x})', why: 'You divided by the number of units. That is the average profit of one unit, not of the whole plan.', fix: 'Stop after amount times profit, added up.' },
        { id: 'z-half', at: 'z', wrong: 'SUMPRODUCT({x},{c})/2', why: 'You divided by the number of products. That is an average, not the profit of the whole plan.', fix: 'Stop after amount times profit, added up.' },
        { id: 'z-hour', at: 'z', wrong: 'SUMPRODUCT({x},{c})-SUM({u})', why: 'You took the used hours or space away from the money. These are different things. The profit per unit is already what is left after all costs.', fix: 'Stop after amount times profit, added up.' },
        { at: 'z', wrong: 'SUM({x})*SUM({c})', why: 'You added the amounts, added the profits, and multiplied the two sums. That gives every product the profit of all products together.', fix: 'Multiply each amount by its own profit first, then add up.' },
        { at: 'z', wrong: '{x.1}*{c.2}+{x.2}*{c.1}', why: 'The products are crossed: each amount meets the profit of the other product.', fix: 'Check the order of the products in your rows. Amount and profit must belong to the same product.' },
        { at: 'u', wrong: (i) => `SUM({$x})*AVERAGE({${'opq'[i - 1]}})`, why: 'You multiplied the total amount by an average need. The products do not need the same.', fix: 'Multiply each amount by its own need, then add up: SUMPRODUCT.' },
        { at: 'u', wrong: (i) => `SUM({$x})*SUM({${'opq'[i - 1]}})`, why: 'You added the amounts, added the needs, and multiplied the two sums. That is far too much.', fix: 'Multiply each amount by its own need first, then add up.' },
        { at: 'u', wrong: (i) => `{l.${i}}-SUMPRODUCT({$x},{${'opq'[i - 1]}})`, why: 'This is what is left over: available minus used. The question here is how much the plan uses.', fix: 'Leave the available amount out: only plan times need, added up.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{c})`, why: 'You multiplied the plan by the profits. That is money, not hours or space.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'pqo'[i - 1]}})`, why: 'You took the needs from the row of another resource.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'qop'[i - 1]}})`, why: 'You took the needs from the row of another resource.', fix: 'Use the needs in the row of this resource.' },
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied the total amount by an average profit. The products do not earn the same.', fix: 'Multiply each amount by its own profit, then add up.' },
        { at: 'z', wrong: '{x.1}*{c.1}', why: 'You counted only the first product. The other one earns money too.', fix: 'Add amount times profit of every product.' },
        { at: 'z', wrong: '{x.2}*{c.2}', why: 'You counted only the second product. The other one earns money too.', fix: 'Add amount times profit of every product.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.1}`, why: 'You counted only the need of the first product.', fix: 'Add amount times need of every product.' },
        { at: 'u', wrong: (i) => `{x.2}*{${'opq'[i - 1]}.2}`, why: 'You counted only the need of the last product.', fix: 'Add amount times need of every product.' },
        { at: 'z', wrong: 'SUM({x})', why: 'You counted the units, not the profit.', fix: 'Multiply each amount by its own profit: SUMPRODUCT.' },
      ],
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
      solver: { traps: [
        { plan: (v) => { const t = Math.min(...[1, 2, 3].map((i) => v(`l.${i}`) / (v(`${'opq'[i - 1]}.1`) + v(`${'opq'[i - 1]}.2`) + v(`${'opq'[i - 1]}.3`)))); return [t, t, t]; }, why: 'You made the same amount of all three products, as much as the resources allow. But the products do not earn the same and do not need the same hours.', fix: 'Let Solver choose a different amount for each product.' },
        { plan: (v) => { const t = Math.min(v('cap'), ...[1, 2, 3].map((i) => v(`l.${i}`) / (v(`${'opq'[i - 1]}.1`) + v(`${'opq'[i - 1]}.2`) + v(`${'opq'[i - 1]}.3`)))); return [t, t, t]; }, why: 'You made the same amount of all three products. But the products do not earn the same and do not need the same hours.', fix: 'Let Solver choose a different amount for each product.' },
        ...[0, 1, 2].flatMap((i) => { const k = 'opq'[i], R = Rs[i].toLowerCase(), left = (v) => v(`l.${i + 1}`), n1 = (v) => v(`${k}.1`) * v('cap'), n3 = (v) => v(`${k}.3`) * v('pm'); return [
          { plan: (v) => [v('cap'), (left(v) - n1(v)) / v(`${k}.2`), v('pm')], mark: (v) => left(v) - n1(v), why: `Your plan was filled in one step after the other. For ${G[1].toLowerCase()} you used all ${R} that are left after ${G[0].toLowerCase()}. But the promised ${G[2].toLowerCase()} also needs some of them, and you did not take these off. So the same ${R} are used twice.`, fix: `Take off what both other products need before you give the rest to ${G[1].toLowerCase()}. Better: let Solver change all three amounts, with one rule for each resource` },
          { plan: (v) => [v('cap'), (left(v) - n3(v)) / v(`${k}.2`), v('pm')], mark: (v) => left(v) - n3(v), why: `Your plan was filled in one step after the other. For ${G[1].toLowerCase()} you used all ${R} that are left after the promised ${G[2].toLowerCase()}. But ${G[0].toLowerCase()} also needs some of them, and you did not take these off. So the same ${R} are used twice.`, fix: `Take off what both other products need before you give the rest to ${G[1].toLowerCase()}. Better: let Solver change all three amounts, with one rule for each resource` },
          { plan: (v) => [v('cap'), left(v) / v(`${k}.2`), v('pm')], why: `You gave all ${R} to ${G[1].toLowerCase()}. But ${G[0].toLowerCase()} and ${G[2].toLowerCase()} are in your plan too and need some of them. So the same ${R} are used twice.`, fix: 'Let Solver change all three amounts, with one rule for each resource' },
          { late: true, plan: (v) => [v('cap'), (left(v) - n1(v) - n3(v)) / v(`${k}.2`), v('pm')], why: `You filled the plan by hand: the most ${G[0].toLowerCase()}, only the promised ${G[2].toLowerCase()}, and all ${R} that are left for ${G[1].toLowerCase()}. This looks at only one resource and not at what each product earns.`, fix: 'Let Solver change all three amounts at the same time, with one rule for each resource' },
        ]; }),
        { plan: (v) => greedy(v, 3, (j) => v(`c.${j}`)), why: 'You filled the plan by profit per unit: first as much as possible of the product with the highest profit, then the next one. But a product with a high profit can also need many hours.', fix: 'Let Solver change all three amounts at the same time.' },
        { late: true, plan: (v) => greedy(v, 3, (j) => v(`c.${j}`) / (v(`o.${j}`) + v(`p.${j}`) + v(`q.${j}`))), why: 'You ranked the products by profit per hour, with all resources added up, and filled the plan with the best one first. But the resources are separate limits: one can be used up while another is still free.', fix: 'Let Solver change all three amounts at the same time, with one rule for each resource.' },
        { plan: (v) => [1, 2, 3].map((j) => Math.min(...[1, 2, 3].map((i) => v(`l.${i}`) / 3 / v(`${'opq'[i - 1]}.${j}`)))), why: 'You gave each product one third of every resource and made as much as this third allows. But nobody asked for equal shares, and this way does not look at the sales limit and the promise.', fix: 'Do not divide the hours yourself. Let Solver change all three amounts, with one rule for each resource and one for each extra rule.' },
        { plan: (v) => { const t = [1, 2, 3].map((j) => Math.min(...[1, 2, 3].map((i) => v(`l.${i}`) / 3 / v(`${'opq'[i - 1]}.${j}`)))); return [Math.min(t[0], v('cap')), t[1], Math.max(t[2], v('pm'))]; }, why: 'You gave each product one third of every resource and made as much as this third allows. But nobody asked for equal shares, so good hours stay unused.', fix: 'Do not divide the hours yourself. Let Solver change all three amounts at the same time.' },
        { plan: (v) => [v('cap'), 0, v('pm')], why: 'You only used the two numbers from the extra rules. But a sales limit and a promise are not a plan: the hours that are left can still make products.', fix: 'Let Solver change all three amounts. The two extra rules only limit what it may choose.' },
      ], goal: 'z', vars: 'x', names: G, rules: [{ l: '{u}', op: '<=', r: '{l}', name: Rs }, { l: '{x.1}', op: '<=', r: '{cap}', name: `Sales limit for ${G[0].toLowerCase()}` }, { l: '{x.3}', op: '>=', r: '{pm}', name: `Promise for ${G[2].toLowerCase()}` }] },
      check: (v, q) => q.x[0] > 3 && q.x[1] > 3 && !q.report.degenerate && (q.x[0] > cap - 0.01 || Math.abs(q.x[2] - prom) < 0.01),
      slips: [
        ...[1, 2, 3].map((i) => ({ id: `z-res${i}`, at: 'z', wrong: `SUMPRODUCT({x},{c})-{u.${i}}`, why: `You took the used ${Rs[i - 1].toLowerCase()} away from the profit. This is not money. The profit per unit is already what is left after all costs.`, fix: 'Stop after amount times profit, added up.' })),
        { sure: true, id: 'z-promise', at: 'z', wrong: 'SUMPRODUCT({x},{c})+{pm}*{c.3}', why: `You added the profit of the promised ${G[2].toLowerCase()} once more. But the promised ${UNIT[g]} are already in the plan, so they are counted twice.`, fix: 'Add amount times profit once for each product, and nothing more.' },
        { sure: true, id: 'z-cap', at: 'z', wrong: 'SUMPRODUCT({x},{c})+{cap}*{c.1}', why: `You added the profit of the ${G[0].toLowerCase()} you can sell once more. It is already in the plan, so it is counted twice.`, fix: 'Add amount times profit once for each product, and nothing more.' },
        { id: 'z-nopromise', at: 'z', wrong: 'SUMPRODUCT({x},{c})-{pm}*{c.3}', why: `You took off the profit of the promised ${G[2].toLowerCase()}. The customer pays for them too.`, fix: 'Add amount times profit of all three products.' },
        { id: 'z-units3', at: 'z', wrong: 'SUM({x})', why: 'You counted the units, not the profit.', fix: 'Multiply each amount by its own profit: SUMPRODUCT.' },
        { id: 'z-per3', at: 'z', wrong: 'SUMPRODUCT({x},{c})/SUM({x})', why: 'You divided by the number of units. That is the average profit of one unit, not of the whole plan.', fix: 'Stop after amount times profit, added up.' },
        { id: 'z-cross', at: 'z', wrong: '{x.1}*{c.3}+{x.2}*{c.2}+{x.3}*{c.1}', why: 'The products stand in the wrong order: the first amount meets the profit of the third product, and the other way round.', fix: 'Amount and profit must belong to the same product.' },
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied the total amount by an average profit. The products do not earn the same.', fix: 'Multiply each amount by its own profit, then add up.' },
        { at: 'z', wrong: 'SUM({x})*SUM({c})', why: 'You added the amounts, added the profits, and multiplied the two sums.', fix: 'Multiply each amount by its own profit first, then add up.' },
        { at: 'z', wrong: '{x.2}*{c.2}+{x.3}*{c.3}', why: 'You left the first product out of the total profit.', fix: 'The formula must go over all three products.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.1}+{x.2}*{${'opq'[i - 1]}.2}`, why: 'You left the third product out. It needs hours and space too.', fix: 'The formula must go over all three products.' },
        { at: 'u', wrong: (i) => `{x.2}*{${'opq'[i - 1]}.2}+{x.3}*{${'opq'[i - 1]}.3}`, why: 'You left the first product out. It needs hours and space too.', fix: 'The formula must go over all three products.' },
        { at: 'u', wrong: (i) => `SUM({$x})*AVERAGE({${'opq'[i - 1]}})`, why: 'You multiplied the total amount by an average need. The products do not need the same.', fix: 'Multiply each amount by its own need, then add up: SUMPRODUCT.' },
        { at: 'u', wrong: (i) => `SUM({$x})*SUM({${'opq'[i - 1]}})`, why: 'You added the amounts, added the needs, and multiplied the two sums. That is far too much.', fix: 'Multiply each amount by its own need first, then add up.' },
        { at: 'u', wrong: (i) => `{l.${i}}-SUMPRODUCT({$x},{${'opq'[i - 1]}})`, why: 'This is what is left over: available minus used. The question here is how much the plan uses.', fix: 'Leave the available amount out: only plan times need, added up.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{c})`, why: 'You multiplied the plan by the profits. That is money, not hours or space.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'pqo'[i - 1]}})`, why: 'You took the needs from the row of another resource.', fix: 'Use the needs in the row of this resource.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{${'qop'[i - 1]}})`, why: 'You took the needs from the row of another resource.', fix: 'Use the needs in the row of this resource.' },
        { at: 'z', wrong: 'SUM({x})', why: 'You counted the units, not the profit.', fix: 'Multiply each amount by its own profit, then add up.' },
        { at: 'z', wrong: '{x.1}*{c.1}+{x.2}*{c.2}', why: 'You left the third product out of the total profit.', fix: 'The formula must go over all three products.' },
        { at: 'z', wrong: '{x.1}*{c.1}', why: 'You counted only the first product.', fix: 'The formula must go over all three products.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.1}`, why: 'You counted only the need of the first product.', fix: 'Add amount times need of every product.' },
        { at: 'u', wrong: (i) => `{x.3}*{${'opq'[i - 1]}.3}`, why: 'You counted only the need of the last product.', fix: 'Add amount times need of every product.' },
      ],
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
        { id: 'p1-inc', at: 'p1', wrong: `{z}+{sh}*${+rp.cons[bind].inc.toFixed(2)}`, why: 'You used the allowable increase. It only says how far the shadow price holds. The question gives its own number of extra units.', fix: 'Multiply the shadow price by the extra units from the question.' },
        ...rp.cons.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== bind && i !== zero && Math.abs(x.shadow) > 1e-6).map(({ x, i }) => ({ id: `p1-row${i}`, at: 'p1', wrong: `{z}+${+x.shadow.toFixed(3)}*{e}`, why: `You used the shadow price in the row of ${Rs[i].toLowerCase()}. The firm gets more ${Rs[bind].toLowerCase()}.`, fix: `Take the shadow price in the row of ${Rs[bind].toLowerCase()}.` })),
        { id: 'p3-perhour', at: 'p3', wrong: `{z}+{z}/${+a[zero].reduce((t, y, j) => t + y * q.x[j], 0).toFixed(2)}*{e0}`, why: `You worked out the profit for each used unit of ${Rs[zero].toLowerCase()} and added it for the new ones. But this is an average. The firm already has some ${Rs[zero].toLowerCase()} left over, so more of them bring nothing.`, fix: 'Use the shadow price of this resource. It tells what one more unit really brings, and here it is 0.' },
        { id: 'p3-avail', at: 'p3', wrong: `{z}+{z}/${b[zero]}*{e0}`, why: `You divided the profit by all ${Rs[zero].toLowerCase()} and added this for the new ones. But this is an average. Some are left over already, so more of them bring nothing.`, fix: 'Use the shadow price of this resource. It tells what one more unit really brings, and here it is 0.' },
        { id: 'p1-avail', at: 'p1', wrong: `{z}+{z}/${b[bind]}*{e}`, why: 'You divided the whole profit by all units of this resource. That is an average, not what one more unit brings.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p1', wrong: `{z}+{sh}*(${b[bind]}+{e})`, why: 'You multiplied the shadow price by all units of the resource, old and new. The old ones are already in the profit the firm has now.', fix: 'Multiply the shadow price only by the extra units.' },
        { at: 'p1', wrong: `{z}*(${b[bind]}+{e})/${b[bind]}`, why: 'You let the whole profit grow in step with this one resource. But the other resources do not grow, so the profit rises more slowly.', fix: 'Use the shadow price: it tells what one extra unit brings.' },
        { at: 'p1', wrong: '{z}+{e}', why: 'You added the extra units to the profit. Units are not money.', fix: 'Multiply the extra units by their shadow price first.' },
        { at: 'p1', wrong: '({z}+{sh})*{e}', why: 'You multiplied the profit too. Only the shadow price belongs to the extra units.', fix: 'First shadow price times extra units, then add the profit now.' },
        { at: 'p1', wrong: '{z}-{sh}*{e}', why: 'You took the value of the extra units away. But more of a scarce resource raises the profit.', fix: 'Add shadow price times extra units to the profit now.' },
        { at: 'p1', wrong: '{z}*(1+{sh}/100)', why: 'You read the shadow price as a percentage and let the profit grow by it. But it is money: what one extra unit of this resource brings. The number of extra units is also missing.', fix: 'Multiply the shadow price by the extra units and add this to the profit now.' },
        { at: 'p1', wrong: '{z}*(1+{sh}*{e}/100)', why: 'You read the shadow price as a percentage. It is money per extra unit.', fix: 'Add shadow price times extra units to the profit now.' },
        { at: 'p1', wrong: '{z}+{c}*{e}', why: 'You used the profit of a product as the value of one extra unit of the resource.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p1', wrong: '{z}-{rc}*{e}', why: 'You used the reduced cost. It belongs to a product that is not made, not to a resource.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p1', wrong: '{z}+{s0}*{e}', why: 'Your profit does not change at all. That is only right for a resource with something left over, and this one is used up.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p1', wrong: '{z}+{sh}*{e0}', why: 'You used the number of extra units from another question.', fix: 'Multiply the shadow price by the extra units of this resource.' },
        { at: 'p2', wrong: '{c}+{sh}', why: 'You added a shadow price. That is the value of one more unit of a resource, not what the product is missing.', fix: 'Add the size of the reduced cost of this product.' },
        { at: 'p2', wrong: '{sh}-{rc}', why: 'You started from the shadow price. The start must be the profit the product has now.', fix: 'Take the profit of this product and add the size of its reduced cost.' },
        { at: 'p2', wrong: '{c}*-{rc}', why: 'You multiplied the profit by the reduced cost. The reduced cost is a missing amount of money.', fix: 'Add its size to the profit now.' },
        { at: 'p2', wrong: '{z}-{rc}', why: 'You started from the profit of the whole plan. The question is about the profit of one unit.', fix: 'Start from the profit each of this product.' },
        { at: 'p2', wrong: '{z}+{rc}', why: 'You started from the profit of the whole plan. The question is about the profit of one unit.', fix: 'Start from the profit each of this product and add the size of the reduced cost.' },
        { at: 'p3', wrong: '{z}+{e0}', why: 'You added the extra units to the profit. Units are not money.', fix: 'Multiply them by their shadow price first.' },
        { at: 'p3', wrong: '{z}+{sh}', why: 'You used the shadow price of the wrong resource.', fix: 'This resource has something left over, so its shadow price is 0.' },
        { at: 'p3', wrong: '{z}-{rc}*{e0}', why: 'You used the reduced cost of a product. The question is about a resource.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p1', wrong: '{z}+{sh}', why: 'You added the value of only one extra unit.', fix: 'Multiply the shadow price by the number of extra units.' },
        { at: 'p2', wrong: '{c}+{rc}', why: 'You went the wrong way: this product needs a higher profit, not a lower one.', fix: 'The reduced cost is negative. Add its size to the profit now.' },
        { at: 'p3', wrong: '{z}+{sh}*{e0}', why: 'You used the shadow price of the wrong resource.', fix: `Look at the row of ${Rs[zero].toLowerCase()}. Its shadow price is 0.` },
        { at: 'p2', wrong: '{rc}', why: 'This is the reduced cost itself. It only tells how much profit is missing per unit.', fix: 'Add its size to the profit the product has now.' },
        { at: 'p2', wrong: '{c}', why: 'This is the profit the product has now. With it, the product is not worth making.', fix: 'Add the size of the reduced cost.' },
        { at: 'p3', wrong: '{p1}', why: 'You started from the profit of the first question. Each question changes only one thing.', fix: 'Start from the profit the firm has now.' },
        { at: 'p3', wrong: '{s0}*{e0}', why: 'This is only the extra profit.', fix: 'Add it to the profit the firm has now.' },
        { at: 'p1', wrong: '{sh}*{e}', why: 'This is only the extra profit.', fix: 'Add it to the profit the firm has now.' },
        { at: 'p2', wrong: '-{rc}', why: 'This is only what is missing.', fix: 'Add it to the profit the product has now.' },
        { at: 'p1', wrong: `{z}+{sh}*{e}-${wage}*{e}`, why: 'You also took off the price of the extra units. That belongs to the last question. Here only the new profit of the plan is asked.', fix: 'Stop after adding shadow price times extra units.' },
        { at: 'p1', wrong: '{z}+{e}/{sh}', why: 'You divided the extra units by the shadow price. It is the money for one extra unit, so it must be multiplied.', fix: 'Start from the profit the firm has now and add shadow price times extra units.' },
        { at: 'p1', wrong: '{z}+{c}', why: 'You added the profit of a product. The question is about more of a resource.', fix: 'Start from the profit the firm has now and add shadow price times extra units.' },
        { at: 'p1', wrong: '{z}+{sh}+{e}', why: 'You added the shadow price and the extra units. One is money per unit, the other a number of units.', fix: 'Start from the profit the firm has now and add shadow price times extra units.' },
        { at: 'p1', wrong: '{z}*{sh}', why: 'You multiplied the whole profit by the shadow price. It is the money that one extra unit brings.', fix: 'Start from the profit the firm has now and add shadow price times extra units.' },
        { at: 'p1', wrong: `({sh}-${wage})*{e}`, why: 'This is only what is left of the extra money after paying for the extra units.', fix: 'Start from the profit the firm has now and add shadow price times extra units.' },
        { at: 'p2', wrong: '{c}-{rc}*{e}', why: 'You multiplied the reduced cost by the extra units of another question. It counts for one unit of the product.', fix: 'Add its size once to the profit the product has now.' },
        { at: 'p2', wrong: '{c}*(1-{rc}/100)', why: 'You read the reduced cost as a percentage. It is an amount of money per unit.', fix: 'Add its size to the profit the product has now.' },
        { at: 'p2', wrong: '{c}-2*{rc}', why: 'You added the missing amount twice.', fix: 'Add the size of the reduced cost only once.' },
        { at: 'p2', wrong: '{c}+1', why: 'You raised the profit by 1. The product must gain the whole missing amount before it is worth making.', fix: 'Add the size of the reduced cost to the profit now.' },
        { at: 'p3', wrong: '{z}+{c}*{e0}', why: 'You used the profit of a product. The question is about a resource.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p3', wrong: '{z}*(1+{e0}/100)', why: 'You read the extra units as a percentage. More of a resource raises the profit only if this resource is scarce.', fix: 'Use the shadow price in the row of this resource.' },
        { at: 'p3', wrong: '{p1}+{sh}*{e0}', why: 'You went on from the first question and used the shadow price of the other resource. Each question changes only one thing.', fix: 'Start from the profit the firm has now. Use the shadow price of this resource.' },
        { at: 'p3', wrong: '{z}-{e0}', why: 'You took the extra units away from the profit. Units are not money.', fix: 'Multiply them by the shadow price of this resource first.' },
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
      solver: { traps: [
        { first: true, when: (x, v, broken) => Math.abs(x[2]) < 1e-6 && x[0] > 1e-6 && x[1] > 1e-6 && broken.some((r) => r.name === 'Protein'), why: 'There is no soy in your mix. Soy has the highest price per kilo, so it looks clever to leave it out. But it is the only ingredient with a lot of protein. Oats and maize alone can never bring enough protein, so this mix is not allowed.', fix: 'Do not set soy to 0. Let Solver change the kilos of all three together, and check that the protein rule stands in the Solver window: protein in the mix at least protein needed' },
        { when: (x, v, broken) => !broken.length && Math.abs(x[0]) < 1e-6 && x[1] > 1e-6 && x[2] > 1e-6, why: 'There are no oats in your mix. Oats are not the cheapest per kilo, but they bring the most fibre. Without them you need more of the expensive soy.', fix: 'Do not set an ingredient to 0. Let Solver change the kilos of all three together' },
        { plan: (v) => [1, 2, 3].map(() => v('T') / 3), why: 'You took the same amount of each ingredient. This rule looks at neither the prices nor the needed shares.', fix: 'Let Solver find the kilos of all three together.' },
        { plan: (v) => [1, 2, 3].map((i) => (v(`c.${i}`) === Math.min(v('c.1'), v('c.2'), v('c.3')) ? v('T') : 0)), why: 'You used only the cheapest ingredient. It does not hold enough protein and fibre, so the mix breaks the rules.', fix: 'Let Solver find the kilos of all three together.' },
        { plan: (v) => { const k = ((v('np') - v('p.1')) / (v('p.3') - v('p.1'))) * v('T'); return [v('T') - k, 0, k]; }, why: 'You mixed only oats and soy until the protein is right. This leaves out the maize, although it can make the mix cheaper.', fix: 'Let Solver find the kilos of all three together.' },
        { plan: (v) => { const w = [1, 2, 3].map((i) => 1 / v(`c.${i}`)), t = w[0] + w[1] + w[2]; return w.map((x) => (x / t) * v('T')); }, why: 'You shared the kilos by price: the cheaper, the more. This rule does not look at protein and fibre.', fix: 'Let Solver find the kilos of all three together.' },
        { over: { rp: '{nf}*{T}', rf: '{np}*{T}' }, why: 'Your mix is the cheapest one when the needed protein and the needed fibre are swapped.', fix: 'Use the protein share for the protein rule and the fibre share for the fibre rule.' },
        { over: { rp: '{np}', rf: '{nf}' }, why: 'Your mix is the cheapest one when kilos of protein and fibre are compared with a share. Then almost any mix passes both rules.', fix: 'Compare kilos with kilos: the need is the wanted share times the total kilos.' },
        { over: { rp: '{np}/100*{T}', rf: '{nf}/100*{T}' }, why: 'Your mix is the cheapest one when the needed protein and fibre are 100 times too small.', fix: 'The shares are already decimal numbers in the cells. Do not divide by 100 again.' },
        { over: { hp: 'SUMPRODUCT({x},{q})', hf: 'SUMPRODUCT({x},{p})' }, why: 'Your mix is the cheapest one when the protein and fibre rows are swapped.', fix: 'Use the protein shares for the protein rule and the fibre shares for the fibre rule.' },
      ], goal: 'z', max: false, vars: 'x', names: nm, rules: [{ l: '{t}', op: '=', r: '{T}', name: 'Total weight', unit: 'kg' }, { l: '{hp}', op: '>=', r: '{rp}', name: 'Protein', unit: 'kg' }, { l: '{hf}', op: '>=', r: '{rf}', name: 'Fibre', unit: 'kg' }] },
      check: (v, q) => q.x.every((t) => t > 0.02 * tot) && !q.report.degenerate,
      slips: [
        { id: 'z-hundred', at: 'z', wrong: 'SUMPRODUCT({x},{c})/100', why: 'You divided by 100. The prices are already in the right unit, for one kilo.', fix: 'Stop after kilos times price, added up.' },
        { id: 'rp-hund', at: 'rp', wrong: '{np}*100', why: 'This is the wanted percentage as a number. It does not use the kilos of the mix.', fix: 'Multiply the wanted share by the total kilos.' },
        { id: 'rf-hund', at: 'rf', wrong: '{nf}*100', why: 'This is the wanted percentage as a number. It does not use the kilos of the mix.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied the total kilos by an average price. The ingredients do not cost the same.', fix: 'Multiply the kilos of each ingredient by its own price, then add up.' },
        { at: 'z', wrong: 'SUM({x})*SUM({c})', why: 'You added the kilos, added the prices, and multiplied the two sums.', fix: 'Multiply the kilos of each ingredient by its own price first, then add up.' },
        { at: 'z', wrong: '{x.2}*{c.2}+{x.3}*{c.3}', why: 'You left the first ingredient out of the total cost.', fix: 'The formula must go over all three ingredients.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})/SUM({x})', why: 'You divided by the kilos. That is the cost of one kilo, not of the whole mix.', fix: 'Stop after kilos times price, added up.' },
        { at: 't', wrong: '{x.1}+{x.2}', why: 'You left the third ingredient out of the total weight.', fix: 'Add the kilos of all three ingredients.' },
        { at: 'hp', wrong: 'SUMPRODUCT({x},{q})', why: 'You used the fibre shares here. This cell is about protein.', fix: 'Take the row with the protein shares.' },
        { at: 'hp', wrong: 'SUM({x})*AVERAGE({p})', why: 'You multiplied the total kilos by a plain average share. The ingredients do not have the same share and the same weight.', fix: 'Multiply the kilos of each ingredient by its own share, then add up.' },
        { at: 'hp', wrong: 'SUM({x})*SUM({p})', why: 'You multiplied the total kilos by the sum of all shares. That is far too much.', fix: 'Multiply the kilos of each ingredient by its own share, then add up.' },
        { at: 'hp', wrong: 'SUMPRODUCT({x},{p})/SUM({x})', why: 'You divided by the kilos. That is a share, while this cell should show kilos.', fix: 'Stop after kilos times share, added up.' },
        { at: 'hp', wrong: '{x.1}*{p.1}+{x.2}*{p.2}', why: 'You left the third ingredient out.', fix: 'The formula must go over all three ingredients.' },
        { at: 'hf', wrong: 'SUMPRODUCT({x},{p})', why: 'You used the protein shares here. This cell is about fibre.', fix: 'Take the row with the fibre shares.' },
        { at: 'hf', wrong: 'SUM({x})*AVERAGE({q})', why: 'You multiplied the total kilos by a plain average share. The ingredients do not have the same share and the same weight.', fix: 'Multiply the kilos of each ingredient by its own share, then add up.' },
        { at: 'hf', wrong: 'SUM({x})*SUM({q})', why: 'You multiplied the total kilos by the sum of all shares. That is far too much.', fix: 'Multiply the kilos of each ingredient by its own share, then add up.' },
        { at: 'hf', wrong: 'SUMPRODUCT({x},{q})/SUM({x})', why: 'You divided by the kilos. That is a share, while this cell should show kilos.', fix: 'Stop after kilos times share, added up.' },
        { at: 'hf', wrong: '{x.1}*{q.1}+{x.2}*{q.2}', why: 'You left the third ingredient out.', fix: 'The formula must go over all three ingredients.' },
        { at: 't', wrong: '{x.2}+{x.3}', why: 'You left the first ingredient out of the total weight.', fix: 'Add the kilos of all three ingredients.' },
        { at: 't', wrong: 'AVERAGE({x})', why: 'You took the average of the kilos. The rule is about the whole mix.', fix: 'Add the kilos of all three ingredients.' },
        { at: 't', wrong: 'SUMPRODUCT({x},{c})', why: 'You multiplied by the prices. That is the cost, not the weight.', fix: 'Add only the kilos.' },
        { at: 't', wrong: '{T}-SUM({x})', why: 'This is what is still missing to the wanted weight, not the weight of the mix.', fix: 'Add only the kilos.' },
        { at: 'hp', wrong: '{x.2}*{p.2}+{x.3}*{p.3}', why: 'You left the first ingredient out. It holds protein too.', fix: 'The formula must go over all three ingredients.' },
        { at: 'hf', wrong: '{x.2}*{q.2}+{x.3}*{q.3}', why: 'You left the first ingredient out. It holds fibre too.', fix: 'The formula must go over all three ingredients.' },
        { at: 'hp', wrong: 'SUM({p})', why: 'You added the shares without the kilos.', fix: 'Multiply the kilos of each ingredient by its own share, then add up.' },
        { at: 'hf', wrong: 'SUM({q})', why: 'You added the shares without the kilos.', fix: 'Multiply the kilos of each ingredient by its own share, then add up.' },
        { at: 'rp', wrong: '{T}/{np}', why: 'You divided by the wanted share. A share of the total means multiply.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'rf', wrong: '{T}/{nf}', why: 'You divided by the wanted share. A share of the total means multiply.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'rp', wrong: '{np}', why: 'This is the share, not the kilos. The protein in the mix is counted in kilos, so the two cannot be compared. The need is then far too small, and nearly every mix passes.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'rp', wrong: '{np}/100*{T}', why: 'You divided by 100 although the share is already a decimal number in the cell. The need becomes 100 times too small.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'rp', wrong: '{nf}*{T}', why: 'You used the fibre share for the protein.', fix: 'Take the wanted protein share.' },
        { at: 'rp', wrong: '{np}*{T}/3', why: 'You divided the need by the number of ingredients. But the whole mix together must reach it.', fix: 'Multiply the wanted share by the total kilos and stop there.' },
        { at: 'rf', wrong: '{nf}', why: 'This is the share, not the kilos. The fibre in the mix is counted in kilos, so the two cannot be compared. The need is then far too small, and nearly every mix passes.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'rf', wrong: '{nf}/100*{T}', why: 'You divided by 100 although the share is already a decimal number in the cell. The need becomes 100 times too small.', fix: 'Multiply the wanted share by the total kilos.' },
        { at: 'rf', wrong: '{np}*{T}', why: 'You used the protein share for the fibre.', fix: 'Take the wanted fibre share.' },
        { at: 'rf', wrong: '{nf}*{T}/3', why: 'You divided the need by the number of ingredients. But the whole mix together must reach it.', fix: 'Multiply the wanted share by the total kilos and stop there.' },
        { at: 'z', wrong: 'SUM({x})', why: 'You counted the kilos, not the cost.', fix: 'Multiply the kilos of each ingredient by its own price, then add up.' },
        { at: 'z', wrong: '{x.1}*{c.1}+{x.2}*{c.2}', why: 'You left the third ingredient out of the total cost.', fix: 'The formula must go over all three ingredients.' },
        { at: 'z', wrong: '{x.1}*{c.1}', why: 'You counted only the first ingredient.', fix: 'The formula must go over all three ingredients.' },
      ],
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
