// Topic 8: bigger plans and yes/no decisions with Solver.
import { n, s } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, topic, firm } from '../kit.js';

const recap = `
<h3>The same three parts, bigger tables</h3>
<div class="formulas"><div>Transport, production over several months, work schedules: they all look different, but the model is the same. Decisions, one objective, constraints. The only new thing is how you lay out the table.</div></div>
<h3>Transport</h3>
<div class="formulas">
  <div>The decisions are a <b>table</b>: how much goes from each warehouse (rows) to each shop (columns).</div>
  <div class="fx">Row total ≤ what the warehouse has &nbsp;·&nbsp; Column total ≥ what the shop needs</div>
  <div class="fx">Cost = SUMPRODUCT(table of amounts, table of costs)</div>
</div>
<h3>Several months</h3>
<div class="formulas">
  <div class="fx">Stock at the end = stock at the start + all production so far − all demand so far</div>
  <div>The rule is: stock at the end of every month ≥ 0. Then you never run out.</div>
</div>
<h3>Yes or no: binary decisions</h3>
<div class="formulas">
  <div>Some decisions are not “how much” but “do it or not”. Use a cell that may only be <b>1 (yes)</b> or <b>0 (no)</b>. In Solver, choose the constraint type “yes or no (0 or 1)”.</div>
</div>
${table(['Rule in words', 'Constraint'], [['At most one of A and B', 'A + B ≤ 1'], ['At least two of the four', 'A + B + C + D ≥ 2'], ['C only if we also do D', 'C ≤ D'], ['Stay inside the budget', 'SUMPRODUCT(yes/no, cost) ≤ budget']])}
<h3>A fixed cost you only pay if you start</h3>
<div class="formulas">
  <div>Making a product at all costs a set-up fee. Use two decisions: x = how much, y = yes or no.</div>
  <div class="fx">Profit = margin × x − set-up fee × y</div>
  <div class="fx">x ≤ M × y</div>
  <div>M is a large enough number, for example the most you could ever sell. If y = 0, then x must be 0 too. If y = 1, x is free up to M. This is called the <b>big-M</b> trick.</div>
</div>
<h3>Whole numbers</h3>
<div class="formulas"><div>You cannot hire 3.4 people. Add the constraint type “whole number”. <b>Do not just round</b> the normal answer: the rounded plan can break a rule or miss a better plan.</div></div>
<p class="tip">With whole numbers or yes/no decisions there is no sensitivity report. To test a change, change the input and run Solver again.</p>`;

const CITY = ['Aarhus', 'Odense', 'Aalborg', 'Esbjerg', 'Roskilde', 'Kolding', 'Vejle', 'Randers'];
const transport = {
  id: 'ip-transport', title: 'Send goods the cheapest way', ch: 'Bigger plans',
  gen(r) {
    const f = firm(r), T = r.shuffle(CITY), W = T.slice(0, 2), Z = T.slice(2, 5), c = [0, 1].map(() => [0, 1, 2].map(() => r.step(80, 400, 10))), need = [0, 1, 2].map(() => r.step(40, 120, 10)), tot = need.reduce((a, b) => a + b, 0), s1 = Math.round((tot * r.pick([0.4, 0.5, 0.6])) / 10) * 10, have = [s1, tot - s1 + r.step(10, 40, 10)];
    return {
      text: `<p>${f} sends pallets from two warehouses to three shops. The cost per pallet, in DKK:</p>${table(['From / to', ...Z, 'In stock'], [...c.map((q, i) => [W[i], ...q, have[i]]), ['Needed', ...need, '']])}<p>Which plan is cheapest? What does it cost in total?</p>`,
      how: 'Make a second table of the same shape for the pallets you send. Add up its rows (what leaves each warehouse) and its columns (what each shop gets). Then let Solver fill in the table.',
      vars: `Stock: ${have.join(', ')} · needed: ${need.join(', ')} · 6 decisions: one for each way`,
      data: [['Cost per pallet', ...Z], ...c.map((q, i) => [W[i], ...q.map((v, j) => K(`c.${i * 3 + j + 1}`, v))]), ['Pallets to send', ...Z, 'In stock'], ...W.map((w, i) => [w, ...[1, 2, 3].map((j) => K(`x.${i * 3 + j}`, 0)), K(`h.${i + 1}`, have[i])]), ['Needed', ...need.map((v, i) => K(`d.${i + 1}`, v))]],
      steps: [
        S('z', 'Total cost', 'SUMPRODUCT({c},{x})', 'the two tables multiplied cell by cell and added up', 'num'),
        S('o1', `Leaves ${W[0]}`, 'SUM({x.1}:{x.3})', 'the first row of the plan', 'num'), S('o2', `Leaves ${W[1]}`, 'SUM({x.4}:{x.6})', 'the second row of the plan', 'num'),
        ...Z.map((q, i) => S(`i${i + 1}`, `Arrives in ${q}`, `{x.${i + 1}}+{x.${i + 4}}`, 'one column of the plan', 'num')),
      ],
      solver: { goal: 'z', max: false, vars: 'x', names: W.flatMap((w) => Z.map((q) => `${w} to ${q}`)), rules: [{ l: '{o1}', op: '<=', r: '{h.1}', name: `Stock in ${W[0]}`, unit: 'pallets' }, { l: '{o2}', op: '<=', r: '{h.2}', name: `Stock in ${W[1]}`, unit: 'pallets' }, ...Z.map((q, i) => ({ l: `{i${i + 1}}`, op: '>=', r: `{d.${i + 1}}`, name: `Shop in ${q}`, unit: 'pallets' }))] },
      check: (v, q) => q.x.filter((t) => t > 0.5).length >= 4,
      answers: [{ label: 'Lowest total cost', of: 'z' }, ...Z.map((q, i) => ({ label: `Pallets from ${W[0]} to ${q}`, of: `x.${i + 1}`, how: 'Read it from the plan that Solver made.' }))],
      slips: [],
      meaning: `Notice that ${W[0]} does not always send to its cheapest shop. What counts is the total. Sometimes it is better to leave the cheap way to the other warehouse.`,
    };
  },
};

const months = {
  id: 'ip-production', title: 'Plan the production for four months', ch: 'Bigger plans',
  gen(r) {
    const f = firm(r), d = Array.from({ length: 4 }, () => r.step(60, 200, 10)), cap = Math.round((d.reduce((a, b) => a + b, 0) / 4) * r.pick([1.1, 1.2, 1.3]) / 10) * 10, c = Array.from({ length: 4 }, () => r.step(40, 70, 1)), h = r.int(2, 6), s0 = r.step(0, 40, 10), M = ['March', 'April', 'May', 'June'];
    return {
      text: `<p>${f} makes garden chairs. It can make at most <b>${cap}</b> a month. The cost per chair changes with the price of wood. A chair that is still in the store at the end of a month costs <b>${h}</b> that month. The firm starts with ${s0} chairs. All demand must be met on time.</p>${table(['', ...M], [['Demand', ...d], ['Cost per chair', ...c]])}<p>How many chairs should it make each month, and what is the lowest total cost?</p>`,
      how: 'The decisions are the chairs made each month. For every month you need the stock at the end: start stock plus everything made so far, minus everything sold so far. This stock must never be below 0.',
      vars: `Demand ${d.join(', ')} · cost ${c.join(', ')} · limit ${cap} · storage ${h} per chair and month · start stock ${s0}`,
      data: [['Start stock', K('s0', s0)], ['Storage per chair', K('h', h)], ['Limit per month', K('cap', cap)], ['Month', 'Demand', 'Cost per chair', 'Make'], ...M.map((m, i) => [m, K(`d.${i + 1}`, d[i]), K(`c.${i + 1}`, c[i]), K(`x.${i + 1}`, 0)])],
      along: 'd',
      steps: [
        B('e', 4, 'Stock at the end of the month', (i) => `{$s0}+SUM({$x.1}:{x.${i}})-SUM({$d.1}:{d.${i}})`, 'start stock plus all made so far, minus all sold so far', 'num'),
        S('z1', 'Cost of making the chairs', 'SUMPRODUCT({x},{c})', 'chairs times cost in each month', 'num'), S('z2', 'Cost of storage', '{h}*SUM({e})', 'all end stocks times the storage cost', 'num'), S('z', 'Total cost', '{z1}+{z2}', 'the objective', 'num'),
      ],
      solver: { goal: 'z', max: false, vars: 'x', names: M, rules: [{ l: '{e}', op: '>=', r: '0', name: M.map((m) => `Stock at the end of ${m}`), unit: 'chairs' }, { l: '{x}', op: '<=', r: '{cap}', name: M.map((m) => `Limit in ${m}`), unit: 'chairs' }] },
      check: (v) => [1, 2, 3].some((i) => v(`e.${i}`) > 5),
      answers: [...M.map((m, i) => ({ label: `Make in ${m}`, of: `x.${i + 1}` })), { label: 'Total cost', of: 'z', how: 'Making the chairs plus storage. Read it from your sheet after Solver.' }],
      slips: [{ at: 'z', wrong: '{z1}', why: 'You left out the storage cost.', fix: 'Add the stock at the end of every month times the storage cost per chair.' }],
      meaning: 'It pays to make chairs early when the later months are full, or when wood gets more expensive by more than the storage cost.',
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
      how: 'The trick is to choose the right decisions: not “how many work on Monday”, but “how many <b>start</b> their five days on Monday”. Who works on a given day? Everybody, except those who start tomorrow or the day after tomorrow.',
      vars: `Needed: ${d.join(', ')} · 7 decisions: people who start on each day · cost per person = ${n(w, 0)}`,
      data: [['Cost per person', K('w', w)], ['Day', 'Needed', 'Start on this day'], ...DAYS.map((q, i) => [q, K(`d.${i + 1}`, d[i]), K(`x.${i + 1}`, 0)])],
      along: 'd',
      steps: [
        S('N', 'People hired', 'SUM({x})', 'everybody starts on exactly one day', 'num'),
        B('a', 7, 'At work on this day', (i) => `SUM({$x})-{x.${(i % 7) + 1}}-{x.${((i + 1) % 7) + 1}}`, 'everybody, minus those who start tomorrow or the day after. After Sunday comes Monday again.', 'num', null, true),
        S('z', 'Cost per week', '{N}*{w}', 'people times cost', 'num'),
      ],
      solver: { goal: 'N', max: false, vars: 'x', names: DAYS.map((q) => `Start on ${q}`), rules: [{ l: '{a}', op: '>=', r: '{d}', name: DAYS, unit: 'people' }, { l: '{x}', op: 'int' }] },
      answers: [{ label: 'Fewest waiters', of: 'N' }, { label: 'Cost per week', of: 'z', kind: 'money', how: 'People times cost per person.' }],
      slips: [],
      meaning: 'There can be several plans with the same number of people. Your start days may look different from your friend’s, and both can be right. On some days a few more people come than needed. That is the price of the five-day rule.',
    };
  },
};

const budget = {
  id: 'ip-projects', title: 'Which projects fit into the budget?', ch: 'Yes or no',
  gen(r) {
    const f = firm(r), nm = ['New website', 'Second shop', 'Robot', 'App', 'Training'], c1 = nm.map(() => r.step(10, 60, 5)), c2 = nm.map(() => r.step(0, 40, 5)), v = c1.map((x, i) => Math.round((x + c2[i]) * r.step(0.3, 0.9, 0.05)) + 2), t = (a, k) => Math.round(a.reduce((p, q) => p + q, 0) * k / 5) * 5, b1 = t(c1, 0.55), b2 = t(c2, 0.6);
    return {
      text: `<p>${f} can choose from five projects. Each one is done fully or not at all. (All money in 1,000 DKK.)</p>${table(['', ...nm, 'Budget'], [['NPV', ...v, ''], ['Cost year 1', ...c1, b1], ['Cost year 2', ...c2, b2]])}<ul><li>The website and the app do the same job. The firm wants <b>at most one</b> of them.</li><li>The robot only works <b>if</b> the firm also does the training.</li></ul><p>What is the highest total NPV? How many projects does the firm do, and what does it spend in year 1?</p>`,
      how: 'Give each project a cell with 1 (yes) or 0 (no). Total NPV and total costs are SUMPRODUCTs with these cells. The two extra rules become small formulas: website + app ≤ 1, and robot ≤ training.',
      vars: `NPV ${v.join(', ')} · year 1 budget ${b1} · year 2 budget ${b2}`,
      data: [['', ...nm, 'Budget'], ['Do it? (0 or 1)', ...nm.map((_, i) => K(`x.${i + 1}`, 0))], ['NPV', ...v.map((q, i) => K(`v.${i + 1}`, q))], ['Cost year 1', ...c1.map((q, i) => K(`c.${i + 1}`, q)), K('b1', b1)], ['Cost year 2', ...c2.map((q, i) => K(`e.${i + 1}`, q)), K('b2', b2)]],
      steps: [
        S('z', 'Total NPV', 'SUMPRODUCT({x},{v})', 'the objective: only projects with a 1 count', 'num'), S('s1', 'Spent in year 1', 'SUMPRODUCT({x},{c})', 'must fit into the budget', 'num'), S('s2', 'Spent in year 2', 'SUMPRODUCT({x},{e})', 'must fit into the budget', 'num'),
        S('wa', 'Website and app together', '{x.1}+{x.4}', 'may be at most 1', 'num'), S('k', 'Number of projects', 'SUM({x})', 'the ones added up', 'num'),
      ],
      solver: { goal: 'z', vars: 'x', names: nm, rules: [{ l: '{s1}', op: '<=', r: '{b1}', name: 'Budget in year 1' }, { l: '{s2}', op: '<=', r: '{b2}', name: 'Budget in year 2' }, { l: '{wa}', op: '<=', r: '1', name: 'Website and app together' }, { l: '{x.3}', op: '<=', r: '{x.5}', name: 'Robot (needs the training)' }, { l: '{x}', op: 'bin' }] },
      check: (q) => q('k') >= 2 && q('k') <= 4,
      answers: [{ label: 'Highest total NPV', of: 'z' }, { label: 'Number of projects', of: 'k', how: 'Count the ones in the plan that Solver made.' }, { label: 'Spent in year 1', of: 's1', how: 'Multiply the plan by the costs of year 1 and add up.' }],
      slips: [{ at: 'z', wrong: 'SUM({v})', why: 'You added the NPV of all projects.', fix: 'Only the chosen ones count: SUMPRODUCT(yes/no cells, NPV).' }],
      meaning: 'Picking the project with the highest NPV first does not always give the best set. Two smaller ones can be worth more together for the same money.',
    };
  },
};

const setup = {
  id: 'ip-fixed-cost', title: 'Which products should we start at all?', ch: 'Yes or no',
  gen(r) {
    const f = firm(r), nm = ['Soap', 'Shampoo', 'Hand cream'], m = nm.map(() => r.step(6, 20, 1)), h = nm.map(() => r.pick([1, 2, 3])), F = nm.map(() => r.step(400, 2400, 100)), M = nm.map(() => r.step(100, 400, 20)), H = Math.round(h.reduce((t, q, i) => t + q * M[i], 0) * r.pick([0.45, 0.55, 0.65]) / 20) * 20;
    return {
      text: `<p>${f} can make three products next month. To make a product at all, it must first pay a <b>set-up fee</b>. There are ${H} machine hours in total.</p>${table(['', ...nm], [['Margin per box', ...m], ['Hours per box', ...h], ['Set-up fee', ...F.map((x) => n(x, 0))], ['Most we can sell', ...M]])}<p>How many boxes of each should the firm make, and what is the profit after the set-up fees?</p>`,
      how: 'Each product needs two decisions: how many boxes (x) and a yes or no (y). The fee is paid only if y = 1. The rule x ≤ (most we can sell) × y makes sure that nobody makes boxes without paying the fee.',
      vars: `Margin ${m.join(', ')} · hours ${h.join(', ')} · fees ${F.join(', ')} · most ${M.join(', ')} · hours available ${H}`,
      data: [['', ...nm], ['Boxes', ...[1, 2, 3].map((i) => K(`v.${i}`, 0))], ['Start it? (0 or 1)', ...[4, 5, 6].map((i) => K(`v.${i}`, 0))], ['Margin per box', ...m.map((q, i) => K(`m.${i + 1}`, q))], ['Hours per box', ...h.map((q, i) => K(`h.${i + 1}`, q))], ['Set-up fee', ...F.map((q, i) => K(`f.${i + 1}`, q))], ['Most we can sell', ...M.map((q, i) => K(`M.${i + 1}`, q))], ['Hours available', K('H', H)]],
      steps: [
        S('z', 'Profit after fees', 'SUMPRODUCT({v.1}:{v.3},{m})-SUMPRODUCT({v.4}:{v.6},{f})', 'margins minus the fees of the products you start', 'n2'),
        S('u', 'Hours used', 'SUMPRODUCT({v.1}:{v.3},{h})', 'must fit into the hours available', 'n2'),
        ...nm.map((q, i) => S(`l${i + 1}`, `Limit for ${q.toLowerCase()}`, `{M.${i + 1}}*{v.${i + 4}}`, 'the most you can sell if you start it, and 0 if not', 'num')),
      ],
      solver: { goal: 'z', vars: 'v', names: [...nm, ...nm.map((q) => `Start ${q.toLowerCase()}`)], rules: [{ l: '{u}', op: '<=', r: '{H}', name: 'Machine hours', unit: 'hours' }, ...nm.map((q, i) => ({ l: `{v.${i + 1}}`, op: '<=', r: `{l${i + 1}}`, name: `${q} (most we can sell, and 0 if you do not start it)`, unit: 'boxes' })), { l: '{v.4}:{v.6}', op: 'bin' }] },
      check: (v, q) => v('z') > 200 && q.x.slice(3).reduce((a, b) => a + b, 0) === 2,
      answers: [...nm.map((q, i) => ({ label: `Boxes of ${q.toLowerCase()}`, of: `v.${i + 1}` })), { label: 'Profit after the set-up fees', of: 'z', kind: 'money', how: 'Margins of all boxes minus the fees of the products you start.' }],
      slips: [{ at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})', why: 'You forgot the set-up fees.', fix: 'Subtract the fee of every product you start.' }, { at: 'z', wrong: 'SUMPRODUCT({v.1}:{v.3},{m})-SUM({f})', why: 'You paid all three fees.', fix: 'Only pay the fee of a product you really start: SUMPRODUCT(yes/no cells, fees).' }],
      meaning: 'One product is not started at all. Its margin looks fine, but the fee eats it up, or the hours bring more somewhere else.',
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

export default topic(8, 'Bigger plans and yes/no decisions', 'Transport · months · whole numbers · big-M', recap, [transport, months, staff, budget, setup, quiz('quiz-ip', 'Quick quiz: yes/no decisions', bank)]);
