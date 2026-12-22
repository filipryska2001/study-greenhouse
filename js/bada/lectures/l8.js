// Topic 8: bigger plans and yes/no decisions with Solver.
import { n, s } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, topic, firm } from '../kit.js';

const recap = `
<h3>The same three parts, bigger tables</h3>
<div class="formulas"><div>Transport, production over several months, work schedules: they all look different, but the model is the same. Decisions, one objective, constraints. The only new thing is how you lay out the table. In Solver you use the method <b>Simplex LP</b> again. It also works with whole numbers and with yes or no.</div></div>
<h3>Transport</h3>
<div class="formulas">
  <div>The decisions are a <b>table</b>: how much goes from each warehouse (rows) to each shop (columns).</div>
  <div class="fx">Row total ≤ what the warehouse has &nbsp;·&nbsp; Column total ≥ what the shop needs</div>
  <div>A <b>row</b> total is what leaves one warehouse. A <b>column</b> total is what arrives in one shop.</div>
  <div class="fx">Cost = SUMPRODUCT(table of amounts, table of costs)</div>
</div>
<h3>Several months</h3>
<div class="formulas">
  <div class="fx">Stock at the end = stock at the start + all production so far − all demand so far</div>
  <div>The rule is: stock at the end of every month ≥ 0. Then you never run out. Example: start with 20, make 110 in March and sell 130. The stock at the end of March is 20 + 110 − 130 = 0.</div>
</div>
<h3>Yes or no: binary decisions</h3>
<div class="formulas">
  <div>Some decisions are not “how much” but “do it or not”. Use a cell that may only be <b>1 (yes)</b> or <b>0 (no)</b>. In Solver, choose the constraint type “yes or no (0 or 1)”.</div>
</div>
${table(['Rule in words', 'Constraint'], [['At most one of A and B', 'A + B ≤ 1'], ['At least two of the four', 'A + B + C + D ≥ 2'], ['C only if we also do D', 'C ≤ D'], ['Stay inside the budget', 'SUMPRODUCT(yes/no, cost) ≤ budget']])}
<div class="formulas"><div>Why C ≤ D? If D is 0, then C cannot be 1. If D is 1, then C may be 0 or 1. So D can be done without C, but not C without D.</div></div>
<h3>A fixed cost you only pay if you start</h3>
<div class="formulas">
  <div>Before you can make the first piece of a product, you pay a set-up fee, for example to prepare the machine. Use two decisions: x = how much, y = yes or no.</div>
  <div class="fx">Profit = margin × x − set-up fee × y</div>
  <div>The <b>margin</b> is what one piece earns: price minus the cost of making it.</div>
  <div class="fx">x ≤ M × y</div>
  <div>M is a large enough number, for example the most you could ever sell. If y = 0, then x must be 0 too. If y = 1, x is free up to M. This is called the <b>big-M</b> trick.</div>
</div>
<h3>Whole numbers</h3>
<div class="formulas"><div>You cannot hire 3.4 people. Add the constraint type “whole number”. <b>Do not just round</b> the normal answer: the rounded plan can break a rule or miss a better plan.</div><div>An extra rule can only take plans away. So with a whole-number rule, the best profit gets <b>lower or stays the same</b>. It can never get higher.</div></div>
<h3>People who work five days in a row</h3>
<div class="formulas"><div>The decisions are how many people <b>start</b> on each day. Who starts on Tuesday works Tuesday to Saturday and is free on Sunday and Monday. So on Sunday, everybody works except those who started on Monday or Tuesday. The same goes for every day: the people who start on the next two days are free.</div></div>
<p class="tip">With whole numbers or yes/no decisions there is no sensitivity report (the list from Solver with the shadow prices, see the lesson before). So Solver cannot tell you what one more hour is worth. To test a change, change the input and run Solver again.</p>`;

const CITY = ['Aarhus', 'Odense', 'Aalborg', 'Esbjerg', 'Roskilde', 'Kolding', 'Vejle', 'Randers'];
const transport = {
  id: 'ip-transport', title: 'Send goods the cheapest way', ch: 'Bigger plans',
  gen(r) {
    const f = firm(r), T = r.shuffle(CITY), W = T.slice(0, 2), Z = T.slice(2, 5), c = [0, 1].map(() => [0, 1, 2].map(() => r.step(80, 400, 10))), need = [0, 1, 2].map(() => r.step(40, 120, 10)), tot = need.reduce((a, b) => a + b, 0), s1 = Math.round((tot * r.pick([0.4, 0.5, 0.6])) / 10) * 10, have = [s1, tot - s1 + r.step(10, 40, 10)];
    return {
      text: `<p>${f} sends pallets from two warehouses to three shops. The cost per pallet, in DKK:</p>${table(['From / to', ...Z, 'In stock'], [...c.map((q, i) => [W[i], ...q, have[i]]), ['Needed', ...need, '']])}<p>Which plan is cheapest? What does it cost in total?</p>`,
      how: 'Make a second table of the same shape for the pallets you send. Add up its rows (what leaves each warehouse) and its columns (what each shop gets). Then let Solver fill in the table: total cost as small as possible (Min), by changing the 6 cells of the second table. Rules: what leaves a warehouse ≤ its stock, and what arrives in a shop ≥ what it needs. Before Solver has run, the total cost is 0.',
      vars: `Stock: ${have.join(', ')} · needed: ${need.join(', ')} · 6 decisions: one for each way`,
      data: [['Cost per pallet', ...Z], ...c.map((q, i) => [W[i], ...q.map((v, j) => K(`c.${i * 3 + j + 1}`, v))]), ['Pallets to send', ...Z, 'In stock'], ...W.map((w, i) => [w, ...[1, 2, 3].map((j) => K(`x.${i * 3 + j}`, 0)), K(`h.${i + 1}`, have[i])]), ['Needed', ...need.map((v, i) => K(`d.${i + 1}`, v))]],
      steps: [
        S('z', 'Total cost', 'SUMPRODUCT({c},{x})', 'the two tables multiplied cell by cell and added up', 'num'),
        S('o1', `Leaves ${W[0]}`, 'SUM({x.1}:{x.3})', 'the first row of the plan', 'num'), S('o2', `Leaves ${W[1]}`, 'SUM({x.4}:{x.6})', 'the second row of the plan', 'num'),
        ...Z.map((q, i) => S(`i${i + 1}`, `Arrives in ${q}`, `{x.${i + 1}}+{x.${i + 4}}`, 'one column of the plan: what comes from both warehouses', 'num')),
      ],
      solver: { traps: [
        { plan: (v) => { const x = Array(6).fill(0), h = [v('h.1'), v('h.2')], d = [1, 2, 3].map((j) => v(`d.${j}`)); [0, 1, 2, 3, 4, 5].sort((a, b) => v(`c.${a + 1}`) - v(`c.${b + 1}`)).forEach((k) => { const w = k < 3 ? 0 : 1, j = k % 3, q = Math.min(h[w], d[j]); x[k] = q; h[w] -= q; d[j] -= q; }); return x; }, why: 'You filled the cheapest way first, then the next cheapest, and so on. This looks clever, but at the end only expensive ways are left for the last pallets.', fix: 'Let Solver change all six cells at the same time. What counts is the total.' },
        { plan: (v) => { const x = Array(6).fill(0), h = [v('h.1'), v('h.2')], d = [1, 2, 3].map((j) => v(`d.${j}`)), C = (w, j) => v(`c.${w * 3 + j + 1}`), put = (w, j) => { const q = Math.min(h[w], d[j]); x[w * 3 + j] += q; h[w] -= q; d[j] -= q; }; [0, 1, 2].forEach((j) => { const w = C(0, j) <= C(1, j) ? 0 : 1; put(w, j); put(1 - w, j); }); return x; }, why: 'You served the shops from left to right, each from its cheaper warehouse as long as there was stock. Then the last shops must take what is left, and that can be the expensive way.', fix: 'Let Solver look at all six ways at the same time.' },
        { plan: (v) => { const x = Array(6).fill(0), h = [v('h.1'), v('h.2')], d = [1, 2, 3].map((j) => v(`d.${j}`)), C = (w, j) => v(`c.${w * 3 + j + 1}`), put = (w, j) => { const q = Math.min(h[w], d[j]); x[w * 3 + j] += q; h[w] -= q; d[j] -= q; }; [0, 1].forEach((w) => [0, 1, 2].forEach((j) => put(w, j))); return x; }, why: 'You emptied the first warehouse first, shop by shop, and used the second one only for the rest. This rule does not look at the costs.', fix: 'Let Solver look at all six ways at the same time.' },
        { plan: (v) => { const x = Array(6).fill(0), h = [v('h.1'), v('h.2')], d = [1, 2, 3].map((j) => v(`d.${j}`)), C = (w, j) => v(`c.${w * 3 + j + 1}`), put = (w, j) => { const q = Math.min(h[w], d[j]); x[w * 3 + j] += q; h[w] -= q; d[j] -= q; }; [1, 0].forEach((w) => [0, 1, 2].forEach((j) => put(w, j))); return x; }, why: 'You emptied the second warehouse first, shop by shop, and used the first one only for the rest. This rule does not look at the costs.', fix: 'Let Solver look at all six ways at the same time.' },
        { plan: (v) => { const x = Array(6).fill(0), h = [v('h.1'), v('h.2')], d = [1, 2, 3].map((j) => v(`d.${j}`)), C = (w, j) => v(`c.${w * 3 + j + 1}`), put = (w, j) => { const q = Math.min(h[w], d[j]); x[w * 3 + j] += q; h[w] -= q; d[j] -= q; }; [0, 1, 2].sort((a, b) => d[b] - d[a]).forEach((j) => { const w = C(0, j) <= C(1, j) ? 0 : 1; put(w, j); put(1 - w, j); }); return x; }, why: 'You served the largest shop first, from its cheaper warehouse. But the size of a shop does not tell where a detour costs the most.', fix: 'Let Solver look at all six ways at the same time.' },
        { plan: (v) => { const x = Array(6).fill(0); [0, 1, 2].forEach((j) => { x[(v(`c.${j + 1}`) <= v(`c.${j + 4}`) ? 0 : 3) + j] = v(`d.${j + 1}`); }); return x; }, why: 'You sent everything to each shop from its cheaper warehouse. But one warehouse does not have enough stock for this.', fix: 'Add the stock rule for both warehouses. Let Solver look at all six ways at the same time.' },
        { plan: (v) => [1, 2, 3, 1, 2, 3].map((j) => v(`d.${j}`) / 2), why: 'You sent half of each order from each warehouse. This rule does not look at the costs.', fix: 'Let Solver look at all six ways at the same time.' },
        { plan: (v) => [0, 1].flatMap((w) => [1, 2, 3].map((j) => (v(`d.${j}`) * v(`h.${w + 1}`)) / (v('h.1') + v('h.2')))), why: 'You shared each order between the warehouses by their stock. This rule does not look at the costs.', fix: 'Let Solver look at all six ways at the same time.' },
      ], goal: 'z', max: false, vars: 'x', names: W.flatMap((w) => Z.map((q) => `${w} to ${q}`)), rules: [{ l: '{o1}', op: '<=', r: '{h.1}', name: `Stock in ${W[0]}`, unit: 'pallets' }, { l: '{o2}', op: '<=', r: '{h.2}', name: `Stock in ${W[1]}`, unit: 'pallets' }, ...Z.map((q, i) => ({ l: `{i${i + 1}}`, op: '>=', r: `{d.${i + 1}}`, name: `Shop in ${q}`, unit: 'pallets' }))] },
      check: (v, q) => q.x.filter((t) => t > 0.5).length >= 4,
      answers: [{ label: 'Lowest total cost', of: 'z' }, ...Z.map((q, i) => ({ label: `Pallets from ${W[0]} to ${q}`, of: `x.${i + 1}`, how: 'Run Solver first. Then read the number from the plan it made.' }))],
      slips: [
        { id: 'z-max', at: 'z', wrong: 'SUM({x})*MAX({c})', why: 'You priced every pallet with the most expensive way of the table.', fix: 'Multiply the pallets on each way by the cost of this way, then add up.' },
        { id: 'z-cheap', at: 'z', wrong: '{d.1}*MIN({c.1},{c.4})+{d.2}*MIN({c.2},{c.5})+{d.3}*MIN({c.3},{c.6})', why: 'You priced every shop with its cheaper warehouse. But one warehouse does not have enough stock for this, so some pallets must take the other way.', fix: 'Multiply the pallets of your plan on each way by the cost of this way, then add up.' },
        { id: 'z-mean2', at: 'z', wrong: '{d.1}*({c.1}+{c.4})/2+{d.2}*({c.2}+{c.5})/2+{d.3}*({c.3}+{c.6})/2', why: 'You used the average cost of the two warehouses for each shop. The plan does not send half from each.', fix: 'Multiply the pallets of your plan on each way by the cost of this way, then add up.' },
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied all pallets by a plain average cost. But the ways do not cost the same, and the plan uses the cheap ones more.', fix: 'Multiply the pallets on each way by the cost of this way, then add up.' },
        { at: 'z', wrong: 'SUM({x})*SUM({c})', why: 'You multiplied all pallets by the sum of all six costs. Each pallet travels only one way.', fix: 'Multiply the pallets on each way by the cost of this way, then add up.' },
        { at: 'z', wrong: 'SUM({x})*MIN({c})', why: 'You priced every pallet with the cheapest way of the table. Not all pallets can take this way.', fix: 'Multiply the pallets on each way by the cost of this way, then add up.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{c})/SUM({x})', why: 'You divided by the number of pallets. That is the average cost of one pallet, not the total cost.', fix: 'Stop after pallets times cost, added up.' },
        { at: 'z', wrong: 'SUMPRODUCT({c.1}:{c.3},{x.1}:{x.3})', why: 'You counted only what the first warehouse sends.', fix: 'The formula must go over both rows of the table.' },
        { at: 'z', wrong: 'SUMPRODUCT({c.4}:{c.6},{x.4}:{x.6})', why: 'You counted only what the second warehouse sends.', fix: 'The formula must go over both rows of the table.' },
        { at: 'z', wrong: 'SUMPRODUCT({c.1}:{c.3},{x.4}:{x.6})+SUMPRODUCT({c.4}:{c.6},{x.1}:{x.3})', why: 'You crossed the warehouses: the pallets of one are multiplied by the costs of the other.', fix: 'Multiply the two tables cell by cell, row 1 with row 1 and row 2 with row 2.' },
        { at: 'z', wrong: 'SUM({x})', why: 'You counted the pallets, not the money.', fix: 'Multiply the pallets on each way by its cost, then add up.' },
        { at: 'z', wrong: 'SUMIF({x},">0",{c})', why: 'You added the costs per pallet of the ways you use, but you did not multiply them by the number of pallets.', fix: 'Multiply each cost by the pallets on this way first, then add up.' },
        { at: 'z', wrong: 'SUM({c})', why: 'You added the six costs per pallet without the number of pallets.', fix: 'Multiply each cost by the pallets on this way first.' },
        { at: 'o1', wrong: 'SUM({x.4}:{x.6})', why: 'You added the row of the other warehouse.', fix: 'Add the first row of the plan.' },
        { at: 'o1', wrong: 'SUM({x.1}:{x.2})', why: 'You left the third shop out of the row.', fix: 'Add all three shops of the first row.' },
        { at: 'o1', wrong: '{h.1}-SUM({x.1}:{x.3})', why: 'This is what stays in the warehouse, not what leaves it.', fix: 'Add the first row of the plan and nothing else.' },
        { at: 'o1', wrong: 'SUMPRODUCT({x.1}:{x.3},{c.1}:{c.3})', why: 'This is the cost of the row. The stock is counted in pallets.', fix: 'Add the pallets in the first row, without the costs.' },
        { at: 'o2', wrong: 'SUM({x.1}:{x.3})', why: 'You added the row of the other warehouse.', fix: 'Add the second row of the plan.' },
        { at: 'o2', wrong: 'SUM({x.4}:{x.5})', why: 'You left the third shop out of the row.', fix: 'Add all three shops of the second row.' },
        { at: 'o2', wrong: '{h.2}-SUM({x.4}:{x.6})', why: 'This is what stays in the warehouse, not what leaves it.', fix: 'Add the second row of the plan and nothing else.' },
        { at: 'o2', wrong: 'SUMPRODUCT({x.4}:{x.6},{c.4}:{c.6})', why: 'This is the cost of the row. The stock is counted in pallets.', fix: 'Add the pallets in the second row, without the costs.' },
        ...[1, 2, 3].flatMap((j) => [
          { at: `i${j}`, wrong: `{x.${j}}*{c.${j}}+{x.${j + 3}}*{c.${j + 3}}`, why: 'This is the cost for this shop. The need is counted in pallets.', fix: 'Add the pallets from both warehouses, without the costs.' },
          { at: `i${j}`, wrong: `{x.${j}}`, why: 'You counted only the pallets from the first warehouse. The shop can get pallets from both.', fix: 'Add both cells of the column.' },
          { at: `i${j}`, wrong: `{x.${j}}*{x.${j + 3}}`, why: 'You multiplied the pallets from the two warehouses. The shop gets both amounts.', fix: 'Add both cells of the column.' },
          { at: `i${j}`, wrong: `{x.${j}}-{x.${j + 3}}`, why: 'You subtracted the pallets of the second warehouse. The shop gets them too.', fix: 'Add both cells of the column.' },
          { at: `i${j}`, wrong: `{d.${j}}-{x.${j}}-{x.${j + 3}}`, why: 'This is what is still missing in the shop, not what arrives.', fix: 'Add the pallets from both warehouses and nothing else.' },
          { at: `i${j}`, wrong: `{x.${j + 3}}`, why: 'You counted only the pallets from the second warehouse. The shop can get pallets from both.', fix: 'Add both cells of the column.' },
        ]),
      ],
      meaning: (v) => { const far = Z.map((q, j) => { const i = c[0][j] > c[1][j] ? 0 : 1; return { q, i, j, k: v(`x.${i * 3 + j + 1}`), d: c[i][j] - c[1 - i][j] }; }).filter((t) => t.k > 0.5 && t.d > 0), a = far[0]; return `The cheapest plan costs ${n(v('z'), 0)}. The firm should send:<ul>${W.map((w, i) => `<li>From ${w}: ${Z.map((q, j) => [v(`x.${i * 3 + j + 1}`), q]).filter((t) => t[0] > 0.5).map((t) => `${s(t[0], 0)} to ${t[1]}`).join(', ')}.</li>`).join('')}</ul>${a ? `Not every shop gets everything from its cheapest warehouse. ${a.q} gets ${s(a.k, 0)} pallets from ${W[a.i]} for ${c[a.i][a.j]} each, although ${W[1 - a.i]} would cost only ${c[1 - a.i][a.j]}. The reason is that ${W[1 - a.i]} does not have enough pallets for all shops. ` : ''}What counts is the total cost, not each way alone.`; },
    };
  },
};

const months = {
  id: 'ip-production', title: 'Plan the production for four months', ch: 'Bigger plans',
  gen(r) {
    const f = firm(r), d = Array.from({ length: 4 }, () => r.step(60, 200, 10)), cap = Math.round((d.reduce((a, b) => a + b, 0) / 4) * r.pick([1.1, 1.2, 1.3]) / 10) * 10, c = Array.from({ length: 4 }, () => r.step(40, 70, 1)), h = r.int(2, 6), s0 = r.step(0, 40, 10), M = ['March', 'April', 'May', 'June'];
    return {
      text: `<p>${f} makes garden chairs. It can make at most <b>${cap}</b> a month. The cost per chair changes with the price of wood. A chair that is still in the store at the end of a month costs <b>${h}</b> that month. The firm starts with ${s0} chairs. All demand must be met on time.</p>${table(['', ...M], [['Demand', ...d], ['Cost per chair', ...c]])}<p>How many chairs should it make each month, and what is the lowest total cost?</p>`,
      how: 'The decisions are the chairs made each month. For every month you need the stock at the end: start stock plus everything made so far, minus everything sold so far. This stock must never be below 0. The total cost (making plus storage) must be as small as possible.',
      vars: `Demand ${d.join(', ')} · cost ${c.join(', ')} · limit ${cap} · storage ${h} per chair and month · start stock ${s0}`,
      data: [['Start stock', K('s0', s0)], ['Storage per chair', K('h', h)], ['Limit per month', K('cap', cap)], ['Month', 'Demand', 'Cost per chair', 'Make'], ...M.map((m, i) => [m, K(`d.${i + 1}`, d[i]), K(`c.${i + 1}`, c[i]), K(`x.${i + 1}`, 0)])],
      along: 'd',
      steps: [
        B('e', 4, 'Stock at the end of the month', (i) => `{$s0}+SUM({$x.1}:{x.${i}})-SUM({$d.1}:{d.${i}})`, 'start stock plus all made so far, minus all sold so far. The $ keeps the first month of each list fixed. The last month has no $, so it moves down, and each row adds one more month', 'num'),
        S('z1', 'Cost of making the chairs', 'SUMPRODUCT({x},{c})', 'chairs times cost in each month', 'num'), S('z2', 'Cost of storage', '{h}*SUM({e})', 'all end stocks times the storage cost', 'num'), S('z', 'Total cost', '{z1}+{z2}', 'the objective: making plus storage', 'num'),
      ],
      solver: { traps: [
        { plan: (v) => [v('d.1') - v('s0'), v('d.2'), v('d.3'), v('d.4')], why: 'You made in each month exactly what is sold in this month. That needs no storage, but it does not look at the limit and at the cheap months.', fix: 'Let Solver decide. It may make chairs early and keep them in the store.' },
        { plan: (v) => [1, 2, 3, 4].map((i) => v(`d.${i}`)), why: 'You simply copied the demand of each month. That forgets the start stock, the limit and the cheap months.', fix: 'Let Solver decide. It may make chairs early and keep them in the store.' },
        { plan: (v) => Array(4).fill((v('d.1') + v('d.2') + v('d.3') + v('d.4') - v('s0')) / 4), why: 'You made the same number of chairs every month. But the months have different costs and different demand.', fix: 'Let Solver change the four months one by one.' },
        { plan: (v) => Array(4).fill((v('d.1') + v('d.2') + v('d.3') + v('d.4')) / 4), why: 'You made the average demand every month. That forgets the start stock, and that the months have different costs and demand.', fix: 'Let Solver change the four months one by one.' },
        { plan: (v) => Array(4).fill(v('cap')), why: 'You made as many chairs as possible in every month. That is more than the firm can sell, and every extra chair costs money.', fix: 'The limit is only a maximum. Let Solver find how many are needed.' },
        { rules: (L) => L.map((r) => (r.name === `Stock at the end of ${M[3]}` ? { ...r, r: `${s0}` } : r)), why: 'Your plan wants the start stock back in the store at the end of the last month. The question does not ask for this, so these extra chairs only cost money.', fix: `The stock at the end of ${M[3]} may be 0. The rule for every month is only: stock at least 0.` },
        { plan: (v) => [1, 2, 3, 4].map((i) => Math.min(v('cap'), v(`d.${i}`) - (i === 1 ? v('s0') : 0))), why: 'You made what each month needs and cut it off at the limit. But then chairs are missing in a month with a high demand.', fix: 'Chairs for such a month must be made earlier. Let Solver change all four months at the same time.' },
        { over: { e: (i) => `SUM({$x.1}:{x.${i}})-SUM({$d.1}:{d.${i}})` }, why: 'The chairs that are in the store at the start are left out, so the plan makes too many.', fix: 'The stock at the end of a month begins with the start stock.' },
        { over: { z: '{z1}' }, why: 'The storage cost is left out of the total, so Solver keeps chairs in the store for free.', fix: 'The total cost is the cost of making the chairs plus the cost of storage.' },
      ], goal: 'z', max: false, vars: 'x', names: M, rules: [{ l: '{e}', op: '>=', r: '0', name: M.map((m) => `Stock at the end of ${m}`), unit: 'chairs' }, { l: '{x}', op: '<=', r: '{cap}', name: M.map((m) => `Limit in ${m}`), unit: 'chairs' }] },
      check: (v) => [1, 2, 3].some((i) => v(`e.${i}`) > 5),
      answers: [...M.map((m, i) => ({ label: `Make in ${m}`, of: `x.${i + 1}` })), { label: 'Total cost', of: 'z', how: 'Making the chairs plus storage. Read it from your sheet after Solver.' }],
      slips: [
        ...[1, 2, 3].map((k) => ({ id: `z2-only${k}`, at: 'z2', wrong: `{h}*{e.${k}}`, why: `You paid storage only for the chairs that are there at the end of ${M[k - 1]}. The chairs that stand in the store at the end of the other months cost storage too.`, fix: 'Add the end stocks of all four months first.' })),
        { id: 'z2-two', at: 'z2', wrong: '{h}*({e.1}+{e.2})', why: 'You paid storage only for the first two months. The later months cost storage too.', fix: 'Add the end stocks of all four months first.' },
        { id: 'z2-late', at: 'z2', wrong: '{h}*SUM({e.2}:{e.4})', why: 'You left out the stock at the end of the first month.', fix: 'Add the end stocks of all four months.' },
        { id: 'z2-year', at: 'z2', wrong: '{h}*SUM({e})*4', why: 'You multiplied by the four months again. The four end stocks are already one number for each month.', fix: 'Multiply the storage cost by the sum of the end stocks and stop there.' },
        { at: 'e', wrong: (i) => `SUM({$x.1}:{x.${i}})-SUM({$d.1}:{d.${i}})`, why: 'You left out the chairs that are in the store at the start.', fix: 'Begin with the start stock, add all made so far, subtract all sold so far.' },
        { at: 'e', wrong: (i) => `{$s0}+{x.${i}}-{d.${i}}`, why: 'You counted from the start stock again in every month. What is left from the month before gets lost.', fix: 'Add everything made so far and subtract everything sold so far.' },
        { at: 'e', wrong: (i) => `{x.${i}}-{d.${i}}`, why: 'You looked only at this one month. What is left from the months before is missing.', fix: 'Begin with the start stock, add all made so far, subtract all sold so far.' },
        { at: 'e', wrong: (i) => `{$s0}+SUM({$x.1}:{x.${i}})`, why: 'You forgot to take away the chairs that are sold.', fix: 'Subtract the demand of all months so far.' },
        { at: 'e', wrong: (i) => `{$s0}+SUM({$x.1}:{x.${i}})-{d.${i}}`, why: 'You subtracted only the demand of this month. The chairs sold in the months before are gone too.', fix: 'Subtract the demand of all months so far.' },
        { at: 'e', wrong: (i) => `{$s0}+{x.${i}}-SUM({$d.1}:{d.${i}})`, why: 'You added only the chairs made in this month. The chairs made before count too.', fix: 'Add the chairs made in all months so far.' },
        { at: 'e', wrong: (i) => `SUM({$d.1}:{d.${i}})-SUM({$x.1}:{x.${i}})-{$s0}`, why: 'You took demand minus chairs. Then a stock shows up as a minus number.', fix: 'Take start stock plus made minus sold.' },
        { at: 'e', wrong: (i) => `{cap}-{x.${i}}`, why: 'This is how many more chairs could be made in the month, not what is in the store.', fix: 'Take start stock plus all made so far minus all sold so far.' },
        { at: 'z1', wrong: 'SUM({c})', why: 'You added the costs per chair without the number of chairs.', fix: 'Multiply the chairs of each month by the cost of this month, then add up.' },
        { at: 'z1', wrong: 'SUM({x})', why: 'You counted the chairs, not the money.', fix: 'Multiply the chairs of each month by the cost of this month, then add up.' },
        { at: 'z1', wrong: 'SUM({x})*MIN({c})', why: 'You priced every chair with the cost of the cheapest month. Not all chairs are made in this month.', fix: 'Multiply the chairs of each month by the cost of this month, then add up.' },
        { at: 'z2', wrong: '{h}*SUM({e.1}:{e.3})', why: 'You left out the stock at the end of the last month.', fix: 'Add the end stocks of all four months.' },
        { at: 'z2', wrong: '{h}*{e.4}', why: 'You paid storage only for the last month.', fix: 'Add the end stocks of all four months first.' },
        { at: 'z2', wrong: '{h}*{s0}', why: 'You paid storage only for the start stock.', fix: 'Add the end stocks of all four months, then multiply by the storage cost.' },
        { at: 'z1', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied all chairs by the average cost. But the plan makes more chairs in the cheap months.', fix: 'Multiply the chairs of each month by the cost of this month, then add up.' },
        { at: 'z1', wrong: 'SUMPRODUCT({d},{c})', why: 'You priced the chairs that are sold in each month. The cost depends on the month in which a chair is made.', fix: 'Multiply the chairs made in each month by the cost of this month.' },
        { at: 'z1', wrong: 'SUM({x})*SUM({c})', why: 'You multiplied all chairs by the sum of the four costs. Each chair is made only once.', fix: 'Multiply the chairs of each month by the cost of this month, then add up.' },
        { at: 'z2', wrong: '{h}*SUM({x})', why: 'You paid storage for every chair you make. Only chairs that are still there at the end of a month cost storage.', fix: 'Multiply the storage cost by the sum of the end stocks.' },
        { at: 'z2', wrong: '{h}*SUM({x})/4', why: 'You took the average number of chairs made per month as the stock. A chair that is sold in the same month is not in the store at the end.', fix: 'Add the end stocks of all four months, then multiply by the storage cost.' },
        { at: 'z2', wrong: '{h}*AVERAGE({e})', why: 'You used the average stock. Storage is paid again every month.', fix: 'Add the end stocks of all four months, then multiply.' },
        { at: 'z2', wrong: '{h}*(SUM({e})+{s0})', why: 'You also paid storage for the start stock. The question only charges chairs that are there at the end of a month.', fix: 'Add only the four end stocks.' },
        { at: 'z2', wrong: '{h}*SUM({d})', why: 'You paid storage for every chair that is sold. Only chairs that are still there at the end of a month cost storage.', fix: 'Multiply the storage cost by the sum of the end stocks.' },
        { at: 'z', wrong: '{z1}-{z2}', why: 'You subtracted the storage cost. It is a cost too.', fix: 'Add it to the cost of making the chairs.' },
        { at: 'z', wrong: '{z1}+{h}', why: 'You added the storage cost of only one chair for one month.', fix: 'Add the storage cost times all end stocks.' },
        { at: 'z', wrong: '{z1}+SUM({e})', why: 'You added the number of chairs in the store, not what they cost.', fix: 'Multiply the end stocks by the storage cost first.' },
        { at: 'z2', wrong: 'SUM({e})', why: 'You counted the chairs in the store, but did not multiply by the storage cost.', fix: 'Multiply the sum of the end stocks by the storage cost per chair.' },
        { at: 'z', wrong: '{z1}', why: 'You left out the storage cost.', fix: 'Add the stock at the end of every month times the storage cost per chair.' },
      ],
      meaning: (v) => `The firm should make ${M.map((m, i) => `${s(v(`x.${i + 1}`), 0)} in ${m}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}. This costs ${n(v('z'), 0)}. ${M.map((m, i) => [m, v(`e.${i + 1}`)]).filter((t) => t[1] > 0.5).map(([m, k]) => `At the end of ${m}, ${s(k, 0)} chairs wait in the store for a later month.`).join(' ')} It pays to make chairs early when the later months are full, or when a chair gets more expensive by more than the storage cost.`,
    };
  },
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const staff = {
  id: 'ip-staffing', title: 'How many people do we need to hire?', ch: 'Whole numbers',
  gen(r) {
    const f = firm(r), d = DAYS.map((_, i) => (i > 3 && i < 6 ? r.int(14, 24) : r.int(8, 17))), w = r.step(4200, 5600, 100);
    return {
      text: `<p>A restaurant of ${f} is open every day. The number of waiters it needs:</p>${table(['', ...DAYS.map((q) => q.slice(0, 3))], [['Needed', ...d]])}<p>Everybody works <b>five days in a row</b> and then has two days off. Each waiter costs ${n(w, 0)} a week. How few waiters are enough, and what do they cost per week? (Whole people only.)</p>`,
      how: 'The trick is to choose the right decisions: not “how many work on Monday”, but “how many <b>start</b> their five days on Monday”. Who works on a given day? Everybody, except those who start tomorrow or the day after tomorrow, because they have their two days off now. Example: who starts on Tuesday works until Saturday and is free on Sunday and Monday.',
      vars: `Needed: ${d.join(', ')} · 7 decisions: people who start on each day · at work on Monday = all people − those who start on Tuesday − those who start on Wednesday (one formula like this for each day) · Solver: people hired as few as possible (Min), by changing the 7 start cells. Rules: at work ≥ needed on every day, start cells are whole numbers · cost per person = ${n(w, 0)}`,
      data: [['Cost per person', K('w', w)], ['Day', 'Needed', 'Start on this day'], ...DAYS.map((q, i) => [q, K(`d.${i + 1}`, d[i]), K(`x.${i + 1}`, 0)])],
      along: 'd',
      steps: [
        S('N', 'People hired', 'SUM({x})', 'everybody starts on exactly one day, so the starts added up are all people. This is the objective', 'num'),
        B('a', 7, 'At work on this day', (i) => `SUM({$x})-{x.${(i % 7) + 1}}-{x.${((i + 1) % 7) + 1}}`, 'everybody, minus those who start tomorrow or the day after. After Sunday comes Monday again, so the last two days go back to the top of the list. The first part is the same in all 7 formulas. The $ signs only show that it stays the same. Here you type every formula yourself, so the $ signs do not change the result', 'num', null, true),
        S('z', 'Cost per week', '{N}*{w}', 'people times cost', 'num'),
      ],
      solver: { traps: [
        { plan: (v) => [1, 2, 3, 4, 5, 6, 7].map((i) => v(`d.${i}`)), why: 'You let as many people start each day as the day needs. But those who started in the last four days are still at work, so far too many people come.', fix: 'For each day, work out in a new column who is at work: all people, minus those who start tomorrow, minus those who start the day after tomorrow. Then let Solver find the seven start numbers, with the rule: at work at least needed.' },
        { plan: (v) => { const x = []; for (let i = 0; i < 7; i++) x.push(Math.max(0, v(`d.${i + 1}`) - x.slice(Math.max(0, i - 4)).reduce((p, q) => p + q, 0))); return x; }, why: 'You went through the week from Monday on, and on each day you hired only the people who were still missing. But the week goes round: those who start on Friday, Saturday or Sunday still work on Monday or later. You hired people for the first days before you counted them.', fix: 'Do not fill the days one after the other. Let Solver change all seven start cells at the same time, with one rule for each day: at work at least needed.' },
        { rules: (L) => L.slice(0, 5), why: 'The two days of the weekend have no rule in Solver. So too few people work on Saturday and Sunday.', fix: 'The rule “at work at least needed” must stand there for all seven days.' },
        { plan: (v) => [1, 2, 3, 4, 5, 6, 7].map((i) => Math.ceil(v(`d.${i}`) / 5)), why: 'You divided the need of each day by five and rounded up. But who is at work on a day depends on the people who started on the days before, not on a share of this day.', fix: 'Let Solver change the seven cells, with one rule for each day: at work at least needed.' },
      ], goal: 'N', max: false, counts: 'people', vars: 'x', names: DAYS.map((q) => `Start on ${q}`), rules: [{ l: '{a}', op: '>=', r: '{d}', name: DAYS, unit: 'people' }, { l: '{x}', op: 'int' }] },
      answers: [{ label: 'Fewest waiters', of: 'N' }, { label: 'Cost per week', of: 'z', kind: 'money', how: 'The number of people from Solver times the cost per person.' }],
      slips: [
        { id: 'N-count', at: 'N', wrong: 'COUNT({x})', why: 'COUNT counts how many cells hold a number. So it counts the seven start days and not the people. A cell with 4 people in it counts only as 1.', fix: 'Add the people in the seven cells: use SUM, not COUNT.' },
        { id: 'N-countif', at: 'N', wrong: 'COUNTIF({x},">0")', why: 'You counted on how many days somebody starts. This is a number of days, not of people.', fix: 'Add the people in the seven cells with SUM.' },
        { id: 'N-week5', at: 'N', wrong: 'ROUNDUP(SUM({d.1}:{d.5})/5,0)', why: 'You took only Monday to Friday, divided their need by five and rounded up. The weekend is left out, although the restaurant is open then too. And an average does not look at the days off.', fix: 'Decide with Solver how many people start on each day. All seven days need their own rule.' },
        { id: 'N-week5b', at: 'N', wrong: 'SUM({d.1}:{d.5})/5', why: 'You took only Monday to Friday and divided their need by five. The weekend is left out, although the restaurant is open then too. And an average does not look at the days off.', fix: 'Decide with Solver how many people start on each day. All seven days need their own rule.' },
        { id: 'N-weekmax', at: 'N', wrong: 'MAX({d.1}:{d.5})', why: 'You took the busiest day from Monday to Friday. The weekend and the two days off of each person are left out.', fix: 'Decide with Solver how many people start on each day. All seven days need their own rule.' },
        { id: 'N-avg', at: 'N', wrong: 'AVERAGE({x})', why: 'You took the average number of people who start per day. The question asks for all people.', fix: 'Add the seven start cells with SUM.' },
        { id: 'N-max', at: 'N', wrong: 'MAX({x})', why: 'You took only the day with the most new people. The people who start on the other days are hired too.', fix: 'Add the seven start cells with SUM.' },
        { id: 'N-less', at: 'N', wrong: 'SUM({x.1}:{x.6})', why: 'Your range stops one row too early. The people who start on Sunday are left out.', fix: 'Add all seven start cells.' },
        { id: 'a-week', at: 'a.7', over: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`a.${i}`, `SUM({x.${Math.max(1, i - 4)}}:{x.${i}})`])), why: 'You added only the people who started earlier in the same week. But the week goes round: somebody who starts on Friday, Saturday or Sunday still works on the next Monday. These people are missing in your first days, so Solver hires too many.', fix: 'Count everybody and take off the two groups with a day off: those who start tomorrow and those who start the day after tomorrow.' },
        { id: 'z-month', at: 'z', wrong: '{N}*{w}*4', why: 'This is the cost of four weeks. The question asks for one week.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { id: 'z-year12', at: 'z', wrong: '{N}*{w}*52/12', why: 'This is the cost of one month. The question asks for one week.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { id: 'z-div', at: 'z', wrong: '{w}/{N}', why: 'You divided the cost of one person by the people. More people cost more, so you must multiply.', fix: 'Multiply the people hired by the cost per person.' },
        { id: 'z-plus', at: 'z', wrong: '{w}+{N}', why: 'You added the people to the cost of one person. Every person costs this much.', fix: 'Multiply the people hired by the cost per person.' },
        { at: 'N', wrong: 'ROUNDUP(AVERAGE({d}),0)', why: 'You took the average number of waiters needed per day. That is far too few: every waiter has two days off, and some days need more than the average.', fix: 'Add the people who start on each day, after Solver has filled in these cells.' },
        { at: 'N', wrong: 'AVERAGE({d})', why: 'You took the average number of waiters needed per day. That is far too few: every waiter has two days off, and some days need more than the average.', fix: 'Add the people who start on each day, after Solver has filled in these cells.' },
        { at: 'N', wrong: 'MAX({d})', why: 'You took the need of the busiest day. That would be enough only if nobody ever had a day off.', fix: 'Add the people who start on each day, after Solver has filled in these cells.' },
        { at: 'N', wrong: 'SUM({d})', why: 'You added the needs of all seven days. But one waiter works on five of these days, so you counted each person many times.', fix: 'Add the people who start on each day, after Solver has filled in these cells.' },
        { at: 'N', wrong: 'ROUND(SUM({d})/5,0)', why: 'You divided all shifts of the week by the five working days of one person and rounded. This only counts shifts. It forgets that five days in a row do not fit the needs of every day exactly, and rounding down can even leave shifts empty.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'ROUNDDOWN(SUM({d})/5,0)', why: 'You divided all shifts of the week by the five working days of one person and rounded down. This only counts shifts. Five days in a row do not fit the needs of every day exactly, and rounding down leaves shifts empty.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'MAX({d.1}:{d.5})+MAX({d.6}:{d.7})', why: 'You hired one team for Monday to Friday and another team only for the weekend. But everybody works five days in a row, so the same person can work on weekdays and on the weekend. Two separate teams are far too many people.', fix: 'Use one group of people. Decide with Solver how many of them start on each day.' },
        { at: 'N', wrong: 'MAX({d})+MIN({d})', why: 'You added the need of the busiest and of the quietest day. That does not look at the days off, and not at the other days.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'ROUNDUP(AVERAGE({d})*7/5,0)+1', why: 'You divided all shifts of the week by five days, rounded up, and added one person to be safe. An extra person is a guess, not a plan.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'ROUNDUP(SUM({d})/7,0)*2', why: 'You took the average need per day two times. Nobody needs two people for each shift: only the days off must be covered.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'ROUND(MAX({d})*7/5,0)', why: 'You took the busiest day and made it larger by seven divided by five. But on quiet days far fewer people are needed.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'ROUNDUP(SUM({d})/5,0)', why: 'You divided all working days by five. That is only a lower limit, because the days off do not fall exactly where few people are needed.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'SUM({d})/5', why: 'You divided all working days by five. That is only a lower limit, because the days off do not fall exactly where few people are needed.', fix: 'Decide with Solver how many whole people start on each day.' },
        { at: 'N', wrong: 'ROUNDUP(MAX({d})*7/5,0)', why: 'You took the busiest day and made it larger by seven divided by five. That is too many: on quiet days far fewer people are needed.', fix: 'Decide with Solver how many people start on each day.' },
        { at: 'N', wrong: 'SUM({a})', why: 'You added the people at work on all seven days. Then every person is counted five times.', fix: 'Add the people who start: everybody starts on exactly one day.' },
        { at: 'a.6', wrong: 'SUM({x})-{x.7}', why: 'After Sunday comes Monday again. People who start on Monday have their two days off on Saturday and Sunday, but you did not take them away on Saturday.', fix: 'For Saturday, subtract those who start on Sunday and those who start on Monday.' },
        { at: 'a.7', wrong: 'SUM({x})', why: 'After Sunday comes Monday again. On Sunday you did not take away the people who start on Monday and on Tuesday. They have their day off.', fix: 'For Sunday, subtract those who start on Monday and those who start on Tuesday.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${(i % 7) + 1}}-{x.${((i + 1) % 7) + 1}}-{x.${((i + 2) % 7) + 1}}`, why: 'You took away the people who start on the next three days. That gives everybody three days off and only four working days. But they work five days and have two days off, so your plan hires too many people.', fix: 'Subtract only two groups: those who start tomorrow and those who start the day after tomorrow.' },
        { at: 'a', wrong: (i) => `{x.${i}}+{x.${((i + 5) % 7) + 1}}+{x.${((i + 4) % 7) + 1}}+{x.${((i + 3) % 7) + 1}}`, why: 'You counted only the people who started today and on the three days before. But everybody works five days, so those who started four days ago are still at work.', fix: 'Take all people minus those who start tomorrow or the day after tomorrow.' },
        { at: 'a', wrong: (i) => `{x.${i}}+{x.${((i + 5) % 7) + 1}}+{x.${((i + 4) % 7) + 1}}`, why: 'You counted only the people who started today, yesterday and the day before. But everybody works five days, so those who started three or four days ago are still at work.', fix: 'Take all people minus those who start tomorrow or the day after tomorrow.' },
        { at: 'a', wrong: (i) => `{x.${i}}+{x.${((i + 5) % 7) + 1}}`, why: 'You counted only the people who started today and yesterday. But everybody works five days, so those who started up to four days ago are still at work.', fix: 'Take all people minus those who start tomorrow or the day after tomorrow.' },
        { at: 'a', wrong: (i) => `{x.${i}}`, why: 'You counted only the people who start on this day. Those who started in the last four days are at work too.', fix: 'Take all people minus those who start tomorrow or the day after tomorrow.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${((i + 5) % 7) + 1}}-{x.${(i % 7) + 1}}`, why: 'You took away those who started yesterday and those who start tomorrow. Those who started yesterday are at work today, on their second day.', fix: 'Subtract those who start tomorrow and those who start the day after tomorrow.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${((i + 1) % 7) + 1}}`, why: 'You took away only those who start the day after tomorrow. Those who start tomorrow have their second day off today.', fix: 'Subtract those who start tomorrow and those who start the day after tomorrow.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${(i % 7) + 1}}-{x.${((i + 1) % 7) + 1}}-{d.${i}}`, why: 'You also took away the number of people that the day needs. This cell must only say how many people are at work. Solver compares it with the need.', fix: 'Leave the need out of the formula. It stands on the other side of the constraint.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${(i % 7) + 1}}`, why: 'You gave everybody only one day off. They have two days off in a row.', fix: 'Subtract those who start tomorrow and those who start the day after tomorrow.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${i}}-{x.${(i % 7) + 1}}`, why: 'You also took away those who start today. They are at work today.', fix: 'Subtract those who start tomorrow and those who start the day after tomorrow.' },
        { at: 'a', wrong: (i) => `SUM({$x})-{x.${((i + 5) % 7) + 1}}-{x.${((i + 4) % 7) + 1}}`, why: 'You took away those who started yesterday and the day before. They are in the middle of their five working days.', fix: 'Those who have a day off today start again tomorrow or the day after. Subtract these.' },
        { at: 'a', wrong: (i) => `SUM({$x.1}:{x.${i}})`, why: 'You added everybody who has started so far this week. But people stop after five days, and those who started late last week still work.', fix: 'Take everybody and subtract those who start tomorrow and the day after tomorrow.' },
        { at: 'z', wrong: '{N}*{w}*5/7', why: 'You paid only five of seven days. But the cost per waiter is already for a whole week with its two days off.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { at: 'z', wrong: '{N}*{w}*7/5', why: 'You added pay for the days off. But the cost per waiter is already for a whole week with its two days off.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { at: 'z', wrong: '{N}*{w}*5', why: 'Your cost counts every waiter five times, once for each working day. This is also the number you get from the people at work on all seven days, added up. But the cost per waiter is already for a whole week, so each waiter counts only once.', fix: 'Multiply the people hired (all starts added up) by the cost per person and stop there.' },
        { at: 'z', wrong: '{N}*{w}*7', why: 'You multiplied by seven days. But the cost per waiter is already for a whole week.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { at: 'z', wrong: '{N}*{w}/7', why: 'This is the cost of one day. The question asks for the whole week.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { at: 'z', wrong: '{N}*{w}/5', why: 'You divided by the five working days. The question asks for the cost of the whole week.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { at: 'z', wrong: 'SUM({d})*{w}', why: 'You multiplied the needs of all seven days by the weekly cost. One waiter covers five of these days.', fix: 'Multiply the people hired by the cost per person.' },
        { at: 'z', wrong: 'MAX({d})*{w}', why: 'You paid only as many people as the busiest day needs. More people are hired, because of the days off.', fix: 'Multiply the people hired by the cost per person.' },
        { at: 'z', wrong: '{N}*{w}*52', why: 'This is the cost of a whole year. The question asks for one week.', fix: 'Multiply the people hired by the cost per person and stop there.' },
        { at: 'a', wrong: (i) => `SUM({$x})`, why: 'You counted everybody on every day. But each day some people have their day off.', fix: 'Subtract those who start tomorrow and those who start the day after tomorrow.' },
      ],
      meaning: (v) => `The restaurant needs at least ${n(v('N'), 0)} waiters. They cost ${n(v('z'), 0)} a week. There can be several plans with the same number of people. Your start days may look different from your friend’s, and both can be right. ${d.some((q, i) => v(`a.${i + 1}`) > q + 0.5) ? 'On some days more people come than needed. That is the price of the five-day rule.' : ''}`,
    };
  },
};

// for the solver traps: take projects one after the other, best rank first, as long as all rules hold
const pickFirst = (v, rank) => { const x = Array(5).fill(0), left = [v('b1'), v('b2')]; [1, 2, 3, 4, 5].sort((a, b) => rank(b) - rank(a)).forEach((i) => { if (v(`c.${i}`) > left[0] || v(`e.${i}`) > left[1] || (i === 1 && x[3]) || (i === 4 && x[0]) || (i === 3 && !x[4])) return; x[i - 1] = 1; left[0] -= v(`c.${i}`); left[1] -= v(`e.${i}`); }); return x; };
const budget = {
  id: 'ip-projects', title: 'Which projects fit into the budget?', ch: 'Yes or no',
  gen(r) {
    const f = firm(r), nm = ['New website', 'Second shop', 'Robot', 'App', 'Training'], c1 = nm.map(() => r.step(10, 60, 5)), c2 = nm.map(() => r.step(0, 40, 5)), v = c1.map((x, i) => Math.round((x + c2[i]) * r.step(0.3, 0.9, 0.05)) + 2), t = (a, k) => Math.round(a.reduce((p, q) => p + q, 0) * k / 5) * 5, b1 = t(c1, 0.55), b2 = t(c2, 0.6);
    return {
      text: `<p>${f} can choose from five projects. Each one is done fully or not at all. (All money in 1,000 DKK.)</p>${table(['', ...nm, 'Budget'], [['NPV', ...v, ''], ['Cost year 1', ...c1, b1], ['Cost year 2', ...c2, b2]])}<ul><li>The website and the app do the same job. The firm wants <b>at most one</b> of them.</li><li>The robot only works <b>if</b> the firm also does the training.</li></ul><p>The NPV is what a project is worth today, after all its costs. What is the highest total NPV? How many projects does the firm do, and what does it spend in year 1?</p>`,
      how: 'Give each project a cell with 1 (yes) or 0 (no). Total NPV and total costs are SUMPRODUCTs with these cells. The two extra rules become small formulas: website + app ≤ 1, and robot ≤ training. If the robot cell is 1, then the training cell must be 1 too.',
      vars: `NPV ${v.join(', ')} · year 1 budget ${b1} · year 2 budget ${b2} · Solver: total NPV as high as possible (Max), by changing the 5 yes/no cells. Rules: spent ≤ budget in both years, website + app ≤ 1, robot ≤ training, all 5 cells yes or no (0 or 1)`,
      data: [['', ...nm, 'Budget'], ['Do it? (0 or 1)', ...nm.map((_, i) => K(`x.${i + 1}`, 0))], ['NPV', ...v.map((q, i) => K(`v.${i + 1}`, q))], ['Cost year 1', ...c1.map((q, i) => K(`c.${i + 1}`, q)), K('b1', b1)], ['Cost year 2', ...c2.map((q, i) => K(`e.${i + 1}`, q)), K('b2', b2)]],
      steps: [
        S('z', 'Total NPV', 'SUMPRODUCT({x},{v})', 'the objective: only projects with a 1 count', 'num'), S('s1', 'Spent in year 1', 'SUMPRODUCT({x},{c})', 'yes/no cells times the costs, added up. It must fit into the budget', 'num'), S('s2', 'Spent in year 2', 'SUMPRODUCT({x},{e})', 'yes/no cells times the costs, added up. It must fit into the budget', 'num'),
        S('wa', 'Website and app together', '{x.1}+{x.4}', 'may be at most 1', 'num'), S('k', 'Number of projects', 'SUM({x})', 'all the 1s added up', 'num'),
      ],
      solver: { traps: [
        { rules: (L) => L.map((r) => (r.name === 'Robot (needs the training)' ? { ...r, l: r.r, r: r.l } : r)), why: 'The rule about the robot is the wrong way round. Your model says that the training needs the robot. But the robot needs the training.', fix: 'The constraint is robot at most training: the robot cell on the left, the training cell on the right.' },
        { rules: (L) => L.map((r) => (r.name === 'Robot (needs the training)' ? { ...r, op: '=' } : r)), why: 'Your model does the robot and the training always together. But the training can also be done without the robot.', fix: 'Use “at most” and not “equal”: robot at most training.' },
        { rules: (L) => L.map((r) => (r.name === 'Website and app together' ? { ...r, op: '=' } : r)), why: 'You read “at most one” as “exactly one”: your model must do the website or the app. But “at most one” also allows none of them, and here none is better.', fix: 'Write website + app ≤ 1 in the Solver window, not = 1.' },
        { over: { s1: 'SUMPRODUCT({x},{c})+SUMPRODUCT({x},{e})', b1: `${b1 + b2}` }, rules: (L) => L.filter((r) => r.name !== 'Budget in year 2'), why: 'You put the two budgets together into one. But money of year 2 cannot pay a bill in year 1.', fix: 'Use one rule for each year: spent in year 1 against the budget of year 1, and the same for year 2.' },
        { plan: (v) => pickFirst(v, (i) => v(`v.${i}`)), why: 'You took the projects with the highest NPV first, as long as the money was enough. But a large project can block two smaller ones that are worth more together.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, by: (v, i) => v(`v.${i}`) / (v(`c.${i}`) + v(`e.${i}`)), n: 5, plan: (v) => pickFirst(v, (i) => v(`v.${i}`) / (v(`c.${i}`) + v(`e.${i}`))), why: 'You ranked the projects by NPV per krone of cost and took the best ones first. This is a good first try, but it can leave money unused.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, by: (v, i) => v(`v.${i}`) / v(`c.${i}`), n: 5, plan: (v) => pickFirst(v, (i) => v(`v.${i}`) / v(`c.${i}`)), why: 'You ranked the projects by NPV per krone of cost in year 1 and took the best ones first, as long as they were allowed. This rule of thumb forgets the cost of year 2 and can leave money unused. A project that comes later in the ranking can fit better with the others.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, by: (v, i) => v(`v.${i}`) / v(`e.${i}`), n: 5, plan: (v) => pickFirst(v, (i) => v(`v.${i}`) / Math.max(0.01, v(`e.${i}`))), why: 'You ranked the projects by NPV per krone of cost in year 2 and took the best ones first. This forgets the cost of year 1 and can leave money unused.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, plan: (v) => pickFirst(v, (i) => -v(`c.${i}`)), why: 'You took the cheapest projects first. Many cheap projects are not always worth the most.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, plan: (v) => pickFirst(v, (i) => -i), why: 'You went through the projects from left to right and took each one that still fits. But the order in the table has no meaning. An early project can take the money away from a better pair.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, plan: (v) => pickFirst(v, (i) => i), why: 'You went through the projects from right to left and took each one that still fits. But the order in the table has no meaning.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, by: (v, i) => v(`c.${i}`) + v(`e.${i}`), n: 5, plan: (v) => pickFirst(v, (i) => -(v(`c.${i}`) + v(`e.${i}`))), why: 'You took the projects with the lowest cost of both years first. Many cheap projects are not always worth the most.', fix: 'Let Solver try all combinations of the five yes/no cells.' },
        { late: true, by: (v, i) => v(`v.${i}`) - v(`c.${i}`) - v(`e.${i}`), n: 5, plan: (v) => pickFirst(v, (i) => v(`v.${i}`) - v(`c.${i}`) - v(`e.${i}`)), why: 'You took the cost off the NPV once more and chose the best projects by this number. But an NPV already has the costs inside.', fix: 'Compare the NPV as it is, and let Solver try all combinations of the five yes/no cells.' },
        { plan: (v) => { const x = Array(5).fill(0), b = [1, 2, 3, 4, 5].filter((i) => i !== 3 && v(`c.${i}`) <= v('b1') && v(`e.${i}`) <= v('b2')).sort((p, q) => v(`v.${q}`) - v(`v.${p}`))[0]; x[b - 1] = 1; return x; }, why: 'Your plan has only one project, the best single one. “At most one of them” is only about the website and the app. All other projects can be done together, as long as the money is enough.', fix: 'The rule is only website + app at most 1. Let Solver change all five yes/no cells.' },
        { plan: (v) => { const x = Array(5).fill(0), b = [1, 2, 3, 4, 5].sort((p, q) => v(`v.${q}`) - v(`v.${p}`))[0]; x[b - 1] = 1; return x; }, why: 'Your plan has only one project, the one with the highest NPV. “At most one of them” is only about the website and the app. All other projects can be done together, as long as the money is enough.', fix: 'The rule is only website + app at most 1. Let Solver change all five yes/no cells.' },
        { rules: (L) => L.map((r) => (r.name === 'Robot (needs the training)' ? { ...r, r: '0' } : r)), why: 'Your model never allows the robot. But the robot is allowed, as long as the training is done too.', fix: 'The constraint is robot at most training.' },
      ], goal: 'z', vars: 'x', names: nm, rules: [{ l: '{s1}', op: '<=', r: '{b1}', name: 'Budget in year 1' }, { l: '{s2}', op: '<=', r: '{b2}', name: 'Budget in year 2' }, { l: '{wa}', op: '<=', r: '1', name: 'Website and app together' }, { l: '{x.3}', op: '<=', r: '{x.5}', name: 'Robot (needs the training)', tell: 'your plan does the robot, but not the training. The robot only works when the training is done too.', free: 'You chose the robot without the training. The robot only works when the firm also does the training, but no rule in your model asks for this.' }, { l: '{x}', op: 'bin' }] },
      check: (q) => q('k') >= 2 && q('k') <= 4,
      answers: [{ label: 'Highest total NPV', of: 'z' }, { label: 'Number of projects', of: 'k', how: 'Run Solver first. Then count the cells with a 1.' }, { label: 'Spent in year 1', of: 's1', how: 'Run Solver first. Then multiply the yes/no cells by the costs of year 1 and add up.' }],
      slips: [
        { id: 'k-3', at: 'k', wrong: '{x.1}+{x.2}+{x.3}+{x.4}', why: 'You left the last project out of the count.', fix: 'Add all five yes/no cells.' },
        { id: 's1-npv', at: 's1', wrong: '{b1}-{b2}', why: 'You compared the two budgets. The question asks for the money that the chosen projects cost.', fix: 'Multiply the yes/no cells by the costs of year 1 and add up.' },
        { id: 's1-last', at: 's1', wrong: 'SUMPRODUCT({x.1}:{x.4},{c.1}:{c.4})', why: 'Your ranges stop one column too early, so the cost of the training is left out.', fix: 'The ranges must go over all five projects.' },
        { id: 's1-first', at: 's1', wrong: 'SUMPRODUCT({x.2}:{x.5},{c.2}:{c.5})', why: 'Your ranges start one column too late, so the cost of the website is left out.', fix: 'The ranges must go over all five projects.' },
        { id: 's2-last', at: 's2', wrong: 'SUMPRODUCT({x.1}:{x.4},{e.1}:{e.4})', why: 'Your ranges stop one column too early, so the cost of the training is left out.', fix: 'The ranges must go over all five projects.' },
        { id: 'z-budget', at: 'z', wrong: 'SUMPRODUCT({x},{v})+{b1}', why: 'You added the budget to the NPV. The budget is a limit, not a gain.', fix: 'Add only the NPVs of the chosen projects.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{v})-SUMPRODUCT({x},{c})', why: 'You subtracted the cost of year 1. But NPV is already the value after all costs.', fix: 'Add only the NPVs of the chosen projects.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{v})-SUMPRODUCT({x},{c})-SUMPRODUCT({x},{e})', why: 'You subtracted the costs of both years. But NPV is already the value after all costs.', fix: 'Add only the NPVs of the chosen projects.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{v})-SUMPRODUCT({x},{e})', why: 'You subtracted the cost of year 2. But NPV is already the value after all costs.', fix: 'Add only the NPVs of the chosen projects.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{v})/SUM({x})', why: 'You divided by the number of projects. The question asks for the total, not for the average.', fix: 'Stop after adding the NPVs of the chosen projects.' },
        { at: 'z', wrong: 'SUMPRODUCT({x},{v})+SUMPRODUCT({x},{c})', why: 'You added the cost to the NPV. A cost is no gain, and the NPV already includes it.', fix: 'Add only the NPVs of the chosen projects.' },
        { at: 'z', wrong: 'MAX({v})', why: 'This is the NPV of the best single project. The firm can do more than one.', fix: 'Add the NPVs of all chosen projects.' },
        { at: 's1', wrong: 'SUMPRODUCT({x},{e})', why: 'You used the costs of year 2.', fix: 'Take the row with the costs of year 1.' },
        { at: 's1', wrong: 'SUMPRODUCT({x},{c})+SUMPRODUCT({x},{e})', why: 'You added the costs of both years. This cell is only about year 1.', fix: 'Take only the row with the costs of year 1.' },
        { at: 's1', wrong: '{b1}-SUMPRODUCT({x},{c})', why: 'This is what is left of the budget, not what is spent.', fix: 'Leave the budget out: chosen projects times their cost, added up.' },
        { at: 's1', wrong: '{b1}', why: 'You took the whole budget. The firm does not have to spend all of it.', fix: 'Add the costs of the chosen projects.' },
        { at: 's1', wrong: 'SUMPRODUCT({x},{v})', why: 'You used the NPVs. This cell is about the money spent.', fix: 'Take the row with the costs of year 1.' },
        { at: 's2', wrong: 'SUMPRODUCT({x},{c})', why: 'You used the costs of year 1.', fix: 'Take the row with the costs of year 2.' },
        { at: 's2', wrong: 'SUMPRODUCT({x},{c})+SUMPRODUCT({x},{e})', why: 'You added the costs of both years. Each year has its own budget.', fix: 'Take only the row with the costs of year 2.' },
        { at: 'wa', wrong: '{x.1}*{x.4}', why: 'You multiplied the two yes/no cells. Then the result is 1 only if both are chosen, and it does not count them.', fix: 'Add the two cells.' },
        { at: 'wa', wrong: '{x.1}-{x.4}', why: 'You subtracted one yes/no cell from the other. If both are chosen, this gives 0, and the rule does not see it.', fix: 'Add the two cells.' },
        { at: 's2', wrong: '{b2}-SUMPRODUCT({x},{e})', why: 'This is what is left of the budget, not what is spent.', fix: 'Leave the budget out: chosen projects times their cost, added up.' },
        { at: 's2', wrong: '{b2}', why: 'You took the whole budget. The firm does not have to spend all of it.', fix: 'Add the costs of the chosen projects.' },
        { at: 's2', wrong: 'SUMPRODUCT({x},{v})', why: 'You used the NPVs. This cell is about the money spent.', fix: 'Take the row with the costs of year 2.' },
        { at: 'k', wrong: '5-SUM({x})', why: 'You counted the projects that are not chosen.', fix: 'Add the yes/no cells and nothing else.' },
        { at: 'wa', wrong: '{x.1}+{x.2}', why: 'You added the website and the second shop. The rule is about the website and the app.', fix: 'Add the cells of the website and the app.' },
        { at: 'k', wrong: 'COUNT({x})', why: 'You counted all cells with a number. A cell with 0 is counted too, although it means no.', fix: 'Add the zeros and ones: SUM.' },
        { at: 'k', wrong: 'SUM({x})-{wa}', why: 'You left the website and the app out of the count.', fix: 'Add all five cells.' },
        { at: 'z', wrong: 'SUM({v})', why: 'You added the NPV of all projects.', fix: 'Only the chosen ones count: SUMPRODUCT(yes/no cells, NPV).' },
        { at: 's1', wrong: 'SUM({c})', why: 'You added the costs of all five projects.', fix: 'Only the chosen ones count: SUMPRODUCT(yes/no cells, cost of year 1).' },
        { at: 's2', wrong: 'SUM({e})', why: 'You added the costs of all five projects.', fix: 'Only the chosen ones count: SUMPRODUCT(yes/no cells, cost of year 2).' },
      ],
      meaning: (q) => { const on = nm.filter((_, i) => q(`x.${i + 1}`) > 0.5), top = Math.max(...v), best = nm.filter((_, i) => v[i] === top); return `The firm should do ${on.length} projects: ${on.map((t) => t.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Together they have an NPV of ${n(q('z'), 0)}. They use ${n(q('s1'), 0)} of ${b1} in year 1 and ${n(q('s2'), 0)} of ${b2} in year 2. ${best.some((t) => on.includes(t)) ? `No project has a higher NPV than “${best.find((t) => on.includes(t))}”, and here it is in the best plan. But this is not always so.` : `The project with the highest NPV (${best[0].toLowerCase()}) is not in the best plan, because the money and the rules allow a better set without it.`} Some smaller projects together can be worth more for the same money. So let Solver compare all sets.`; },
    };
  },
};

// for the solver traps: fill the hours product by product, best rank first
const fillFirst = (v, rank) => { const x = Array(6).fill(0); let left = v('H'); [1, 2, 3].sort((a, b) => rank(b) - rank(a)).forEach((i) => { const q = Math.min(v(`M.${i}`), left / v(`h.${i}`)); if (q > 1e-9) { x[i - 1] = q; x[i + 2] = 1; left -= q * v(`h.${i}`); } }); return x; };
const setup = {
  id: 'ip-fixed-cost', title: 'Which products should we start at all?', ch: 'Yes or no',
  gen(r) {
    const f = firm(r), nm = ['Soap', 'Shampoo', 'Hand cream'], m = nm.map(() => r.step(6, 20, 1)), h = nm.map(() => r.pick([1, 2, 3])), F = nm.map(() => r.step(400, 2400, 100)), M = nm.map(() => r.step(100, 400, 20)), H = Math.round(h.reduce((t, q, i) => t + q * M[i], 0) * r.pick([0.45, 0.55, 0.65]) / 20) * 20;
    return {
      text: `<p>${f} can make three products next month. To make a product at all, it must first pay a <b>set-up fee</b>. There are ${n(H, 0)} machine hours in total. The margin is what one box earns: price minus the cost of making it.</p>${table(['', ...nm], [['Margin per box', ...m], ['Hours per box', ...h], ['Set-up fee', ...F.map((x) => n(x, 0))], ['Most we can sell', ...M]])}<p>How many boxes of each should the firm make, and what is the profit after the set-up fees? (Parts of a box are fine, so do not round.)</p>`,
      how: 'Each product needs two decisions: how many boxes (x) and a yes or no (y). The fee is paid only if y = 1. The rule x ≤ (most we can sell) × y makes sure that nobody makes boxes without paying the fee.',
      vars: `Margin ${m.join(', ')} · hours ${h.join(', ')} · fees ${F.join(', ')} · most ${M.join(', ')} · hours available ${H}`,
      data: [['', ...nm], ['Boxes', ...[1, 2, 3].map((i) => K(`v.${i}`, 0))], ['Start it? (0 or 1)', ...[4, 5, 6].map((i) => K(`v.${i}`, 0))], ['Margin per box', ...m.map((q, i) => K(`m.${i + 1}`, q))], ['Hours per box', ...h.map((q, i) => K(`h.${i + 1}`, q))], ['Set-up fee', ...F.map((q, i) => K(`f.${i + 1}`, q))], ['Most we can sell', ...M.map((q, i) => K(`M.${i + 1}`, q))], ['Hours available', K('H', H)]],
      steps: [
        S('z', 'Profit after fees', 'SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.4}:{v.6},{f})', 'the objective: margins of all boxes, minus the fees of the products you start', 'n2'),
        S('u', 'Hours used', 'SUMPRODUCT({v.1}:{v.3},{h})', 'boxes times hours per box, added up. It must fit into the hours available', 'n2'),
        ...nm.map((q, i) => S(`l${i + 1}`, `Limit for ${q.toLowerCase()}`, `{M.${i + 1}}*{v.${i + 4}}`, 'the most you can sell if you start it, and 0 if not', 'num')),
      ],
      solver: { traps: [
        ...[0, 1, 2].map((i) => ({ plan: (v) => { const x = Array(6).fill(0); x[i] = Math.min(v(`M.${i + 1}`), v('H') / v(`h.${i + 1}`)); x[i + 3] = 1; return x; }, why: `Your plan starts only one product, ${nm[i].toLowerCase()}, and pays only one set-up fee. That saves a fee, but then hours stay unused or go to a product that is not the best use. A second product can earn more than its own fee, and then it pays to start it too.`, fix: 'Do not limit the plan to one fee. Let Solver change the boxes and all three yes/no cells at the same time' })),
        { over: { l1: '{M.1}', l2: '{M.2}', l3: '{M.3}' }, why: 'The boxes are not tied to the yes/no cells. So Solver makes boxes without paying the fee.', fix: 'The limit of each product is the most you can sell times its yes/no cell. With 0 the limit is 0.' },
        { over: { z: 'SUMPRODUCT({v.1}:{v.3},{m})' }, why: 'The set-up fees are not in the profit, so Solver starts products that do not earn their fee back.', fix: 'Subtract the fee of every product you start.' },
        { fixed: { 3: 1, 4: 1, 5: 1 }, why: 'You start all three products and pay all three fees. One of them does not earn its fee back.', fix: 'Let Solver also change the three yes/no cells.' },
        { rules: (L) => L.filter((r) => r.name !== 'Machine hours'), why: 'Nothing keeps the machine hours below what is available.', fix: 'Add the rule: hours used at most hours available.' },
        { first: true, when: (x, v, broken) => { const f = [(i) => v(`m.${i}`), (i) => v(`m.${i}`) / v(`h.${i}`), (i) => -v(`f.${i}`), (i) => v(`m.${i}`) * v(`M.${i}`) - v(`f.${i}`), (i) => v(`M.${i}`), (i) => -i].filter((q) => fillFirst(v, q).every((y, i) => Math.abs(y - x[i]) < 0.01 * Math.max(1, y))); return !broken.length && f.length > 0 && x[3] + x[4] + x[5] > 2.5; }, why: 'You started all three products. You filled two of them up to the most the firm can sell, and the last one only got the hours that were left. But then all three set-up fees are paid, and the few boxes of the last product do not earn enough for that.', fix: 'Do not fill the hours by hand, one product after the other. Let Solver change the boxes and the yes/no cells at the same time. A product that does not pay for its fee gets 0.' },
        { plan: (v) => { const o = [1, 2, 3].sort((a, b) => v(`f.${b}`) - v(`f.${a}`))[0], x = fillFirst(v, (i) => (i === o ? -1e9 : -v(`f.${i}`))); x[o - 1] = 0; x[o + 2] = 0; return x; }, why: 'You left out the product with the highest set-up fee and made only the other two. But a high fee can still pay off, when the margins of all its boxes together are much higher.', fix: 'Do not choose by the fee alone. Let Solver change the boxes and the yes/no cells at the same time.' },
        { plan: (v) => fillFirst(v, (i) => v(`m.${i}`)), why: 'You filled the hours by margin per box: the product with the highest margin first, then the next one. That forgets the hours per box and the set-up fees.', fix: 'Let Solver change the boxes and the yes/no cells at the same time.' },
        { plan: (v) => fillFirst(v, (i) => v(`m.${i}`) / v(`h.${i}`)), why: 'You filled the hours by margin per hour, the best product first. That is a good idea, but it forgets the set-up fees.', fix: 'Let Solver change the boxes and the yes/no cells at the same time.' },
        { plan: (v) => { const q = [1, 2, 3].map((i) => Math.min(v('H') / 3 / v(`h.${i}`), v(`M.${i}`))); return [...q, 1, 1, 1]; }, why: 'You gave every product one third of the hours. So all three set-up fees are paid, and the weakest product takes hours away from the better ones.', fix: 'Do not divide the hours yourself. Let Solver change the boxes and the yes/no cells at the same time. A product that does not earn its fee back gets 0.' },
        { plan: (v) => fillFirst(v, (i) => -v(`f.${i}`)), why: 'You filled the hours with the product with the lowest set-up fee first. But a high fee can still pay off when the margins of all boxes together are much higher.', fix: 'Let Solver change the boxes and the yes/no cells at the same time.' },
        { plan: (v) => fillFirst(v, (i) => v(`m.${i}`) * v(`M.${i}`) - v(`f.${i}`)), why: 'You ranked the products by the most they can earn after the fee and filled the hours in this order. That forgets how many hours each box needs.', fix: 'Let Solver change the boxes and the yes/no cells at the same time.' },
        { plan: (v) => fillFirst(v, (i) => v(`M.${i}`)), why: 'You filled the hours with the product that sells the most boxes first. But many boxes are not the same as much profit.', fix: 'Let Solver change the boxes and the yes/no cells at the same time.' },
        { plan: (v) => fillFirst(v, (i) => -i), why: 'You went through the products from left to right and filled the hours in this order. The order in the table has no meaning.', fix: 'Let Solver change the boxes and the yes/no cells at the same time.' },
      ], goal: 'z', vars: 'v', names: [...nm, ...nm.map((q) => `Start ${q.toLowerCase()}`)], rules: [{ l: '{u}', op: '<=', r: '{H}', name: 'Machine hours', unit: 'hours' }, ...nm.map((q, i) => ({ l: `{v.${i + 1}}`, op: '<=', r: `{l${i + 1}}`, name: `${q} (most we can sell, and 0 if you do not start it)`, unit: 'boxes' })), { l: '{v.4}:{v.6}', op: 'bin' }] },
      check: (v, q) => v('z') > 200 && q.x.slice(3).reduce((a, b) => a + b, 0) === 2 && onePlan(m, h, F, M, H),
      answers: [...nm.map((q, i) => ({ label: `Boxes of ${q.toLowerCase()}`, of: `v.${i + 1}` })), { label: 'Profit after the set-up fees', of: 'z', kind: 'money', how: 'Margins of all boxes minus the fees of the products you start.' }],
      slips: [
        ...[1, 2, 3].flatMap((i) => [
          { sure: true, id: `z-nofee${i}`, at: 'z', mark: `{v.${i}}*{m.${i}}`, wrong: `SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.4}:{v.6},{f})+{v.${i + 3}}*{f.${i}}`, why: `You did not take off the set-up fee of ${nm[i - 1].toLowerCase()}. The product is started, so its fee must be paid too.`, fix: `Subtract the fee of ${nm[i - 1].toLowerCase()} from its margins.` },
          { id: `z-twice${i}`, at: 'z', wrong: `SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.4}:{v.6},{f})-{v.${i + 3}}*{f.${i}}`, why: `You took off the set-up fee of ${nm[i - 1].toLowerCase()} twice. It is paid only once.`, fix: 'Subtract the fee of every started product once.' },
          ...[1, 2, 3].filter((j) => j !== i).map((j) => ({ id: `z-fee${i}${j}`, at: 'z', wrong: `SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.4}:{v.6},{f})+{v.${i + 3}}*({f.${i}}-{f.${j}})`, why: `For ${nm[i - 1].toLowerCase()} you took off the set-up fee of ${nm[j - 1].toLowerCase()}.`, fix: `Take the fee from the column of ${nm[i - 1].toLowerCase()}.` })),
        ]),
        { id: 'z-minfee', at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-MIN({f})', why: 'You took off only one fee, the lowest one. Every product that you start has its own fee.', fix: 'Subtract the fee of every product you start.' },
        { id: 'z-count', at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-SUM({v.4}:{v.6})', why: 'You took off the number of started products, not their fees.', fix: 'Multiply the yes/no cells by the fees first.' },
        { id: 'z-hours', at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.4}:{v.6},{f})-{u}', why: 'You also took the machine hours away from the money. Hours are not money.', fix: 'Subtract only the fees of the products you start.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.1}:{v.3},{f})', why: 'You paid the set-up fee again for every box. The fee is paid once for each product you start.', fix: 'Multiply the fees by the yes/no cells, not by the boxes.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})+SUMPRODUCT({v.4}:{v.6},{f})', why: 'You added the fees. They are a cost.', fix: 'Subtract the fee of every product you start.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-{v.1}*{f.1}/{M.1}-{v.2}*{f.2}/{M.2}-{v.3}*{f.3}/{M.3}', why: 'You spread each fee over the most the firm can sell and took off a small part for each box. But the whole fee must be paid as soon as you start a product, also when you sell less.', fix: 'Subtract the full fee of every product you start: fee times its yes/no cell.' },
        { at: 'z', wrong: 'SUM({v.1}:{v.3})*AVERAGE({m})-SUMPRODUCT({v.4}:{v.6},{f})', why: 'You multiplied all boxes by the average margin. The products do not have the same margin.', fix: 'Multiply the boxes of each product by its own margin.' },
        { at: 'z', wrong: 'SUM({v.1}:{v.3})-SUMPRODUCT({v.4}:{v.6},{f})', why: 'You counted the boxes, not the money they bring.', fix: 'Multiply the boxes of each product by its margin first.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m},{h})-SUMPRODUCT({v.4}:{v.6},{f})', why: 'You also multiplied by the hours per box. The margin is already the money for a whole box.', fix: 'Multiply the boxes by the margin only.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.4}:{v.6},{m})-SUMPRODUCT({v.4}:{v.6},{f})', why: 'You multiplied the margins by the yes/no cells. Then only one box of each product counts.', fix: 'Multiply the margins by the boxes. Only the fees go with the yes/no cells.' },
        { at: 'u', wrong: 'SUM({v.1}:{v.3})', why: 'You added the boxes, but did not multiply them by the hours per box. So the cell counts boxes and not hours.', fix: 'Multiply the boxes of each product by its hours per box, then add up.' },
        { at: 'u', wrong: 'SUM({v.1}:{v.3})*SUM({h})', why: 'You added the boxes, added the hours, and multiplied the two sums. That is far too much.', fix: 'Multiply the boxes of each product by its own hours first, then add up.' },
        { at: 'u', wrong: 'SUMPRODUCT({v.1}:{v.3},{f})', why: 'You used the set-up fees. This cell is about hours.', fix: 'Take the row with the hours per box.' },
        { at: 'u', wrong: 'SUMPRODUCT({v.1}:{v.2},{h.1}:{h.2})', why: 'You left the third product out. It needs hours too.', fix: 'The formula must go over all three products.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.2},{m.1}:{m.2})-SUMPRODUCT({v.4}:{v.6},{f})', why: 'You left the third product out of the margins.', fix: 'The formula must go over the boxes of all three products.' },
        { at: 'u', wrong: 'SUM({v.1}:{v.3})*AVERAGE({h})', why: 'You multiplied all boxes by the average hours. The products do not need the same time.', fix: 'Multiply the boxes of each product by its own hours.' },
        { at: 'u', wrong: 'SUMPRODUCT({v.4}:{v.6},{h})', why: 'You multiplied the hours by the yes/no cells. Then only one box of each product counts.', fix: 'Multiply the hours by the boxes.' },
        { at: 'u', wrong: '{H}-SUMPRODUCT({v.1}:{v.3},{h})', why: 'This is what is left of the hours, not what is used.', fix: 'Leave the available hours out.' },
        ...[1, 2, 3].flatMap((i) => [,
        { at: `l${i}`, wrong: `{M.${i}}`, why: 'You did not multiply by the yes/no cell. Then the product can be made without paying its fee.', fix: 'Multiply the most you can sell by the yes/no cell of the product.' },
        { at: `l${i}`, wrong: `{H}*{v.${i + 3}}`, why: 'You used the machine hours as the limit. This limit is about how many boxes can be sold.', fix: 'Multiply the most you can sell by the yes/no cell of the product.' },
        { at: `l${i}`, wrong: `{M.${i}}*(1-{v.${i + 3}})`, why: 'Your limit works the wrong way round: it allows boxes only when the product is not started.', fix: 'Multiply the most you can sell by the yes/no cell itself.' },
        ]),
        { at: 'z', wrong: 'SUMPRODUCT({v.4}:{v.6},{f})', why: 'These are only the fees.', fix: 'Take the margins of all boxes minus these fees.' },
        { at: 'u', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})', why: 'You used the margins. This cell is about hours.', fix: 'Take the row with the hours per box.' },
        { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})', why: 'You forgot the set-up fees.', fix: 'Subtract the fee of every product you start.' }, { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-SUM({f})', why: 'You paid all three fees.', fix: 'Only pay the fee of a product you really start: SUMPRODUCT(yes/no cells, fees).' },
      ],
      meaning: (q) => { const on = nm.map((t, i) => [t.toLowerCase(), q(`v.${i + 1}`), q(`v.${i + 4}`)]), o = on.findIndex((t) => t[2] < 0.5), t = on[o][0], all = m[o] * M[o], free = Math.max(0, H - q('u')), box = Math.min(M[o], free / h[o]);
        const why = all <= F[o] ? `Even if it sold the most it can (${M[o]} boxes), they would earn ${M[o]} × ${m[o]} = ${n(all, 0)}. That is not more than the fee of ${n(F[o], 0)}.` : box >= M[o] - 0.01 ? '' : `${free < 0.01 ? 'The other two products use all the hours.' : `The other two products leave only ${s(free, 2)} hours free. That is enough for about ${s(box, 1)} boxes of ${t}. They would earn about ${n(box * m[o], 0)}, less than the fee of ${n(F[o], 0)}.`} The firm could take hours away from the other products. But then it loses more there than ${t} brings after its fee.`;
        return `The firm should make ${on.filter((t) => t[2] > 0.5).map((t) => `${s(t[1], 2)} boxes of ${t[0]}`).join(' and ')}. After the fees it earns ${n(q('z'), 2)}. It should not start ${t} at all. ${why}`; },
    };
  },
};

const bank = [
  ['How do you write “at most one of A and B” with 0/1 cells?', [['A + B ≤ 1', 'Both at 1 would give 2, and that is not allowed.'], ['A + B = 1', 'This forces you to do exactly one of them.'], ['A × B ≤ 1', 'This is always true, and it is not linear.'], ['A ≤ B', 'This means: A only if B.']]],
  ['What does C ≤ D mean with 0/1 cells?', [['C only if D', 'If D is 0, then C must be 0 too.'], ['C and D together', 'D can be done without C.'], ['Never both', 'That would be C + D ≤ 1.'], ['D only if C', 'It is the other way round.']]],
  ['Solver without whole numbers gives 3.4 trucks. What do you do?', [['Add a whole-number constraint and solve again', 'This finds the best whole-number plan.'], ['Round to 3', 'Three trucks may be too few.'], ['Round to 4', 'It may be allowed, but it need not be the best plan.'], ['Report 3.4 trucks', 'Nobody can drive 0.4 of a truck.']]],
  ['In x ≤ M × y, what happens when y = 0?', [['x must be 0', 'So you cannot make the product without paying the fee.'], ['x is free', 'That is the case when y = 1.'], ['The fee is paid', 'The fee is paid when y = 1.'], ['The model has no solution', 'It just does not make this product.']]],
  ['In a transport model, what does the total of a column tell?', [['How much one shop gets', 'It must cover what the shop needs.'], ['How much one warehouse sends', 'That is the total of a row.'], ['The cost of one way', 'The cost comes from amounts times costs.'], ['The number of trucks', 'The table holds amounts, not trucks.']]],
  ['Adding a whole-number rule to a maximum problem makes the best profit', [['the same or lower', 'A rule can only take plans away.'], ['the same or higher', 'A rule never adds new plans.'], ['always lower', 'It stays the same if the plan was whole already.'], ['impossible to compare', 'You can always compare: fewer plans to choose from.']]],
];

// two plans that earn the same would make the answer unfair: fill the hours in every order and compare the best two plans
function onePlan(m, h, F, M, H) {
  const plans = new Map();
  [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach((order) => [1, 2, 3].forEach((many) => {
    const x = [0, 0, 0]; let left = H, z = 0;
    order.slice(0, many).forEach((i) => { x[i] = Math.min(M[i], left / h[i]); left -= x[i] * h[i]; if (x[i] > 0) z += x[i] * m[i] - F[i]; });
    plans.set(x.map((v) => v.toFixed(3)).join(), z);
  }));
  const [a, b] = [...plans.values()].sort((p, q) => q - p);
  return a - b > 1;
}

export default topic(8, 'Bigger plans and yes/no decisions', 'Transport · months · whole numbers · big-M', recap, [transport, months, staff, budget, setup, quiz('quiz-ip', 'Quick quiz: yes/no decisions', bank)]);
