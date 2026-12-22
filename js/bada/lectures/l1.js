// Topic 1: spreadsheet models.
import { n, s, p } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, topic, chart, firm } from '../kit.js';

const recap = `
<h3>What is a model?</h3>
<div class="formulas">
  <div>A <b>model</b> is a small copy of a business problem in a spreadsheet. You change a number, and the model shows what happens to the result.</div>
  <div>Every model has three parts. <b>Inputs</b> are numbers you know or guess, such as a rent. <b>Decisions</b> are numbers you can choose, such as a price. <b>Outputs</b> are the results you care about, such as the profit.</div>
  <div><b>Golden rule:</b> type each input once, in its own cell, with a label next to it. All other cells are formulas that point to those cells. Then one change updates everything.</div>
</div>
<h3>The profit model</h3>
<div class="formulas">
  <div class="fx">Revenue = price × units sold</div>
  <div class="fx">Total cost = fixed cost + variable cost per unit × units sold</div>
  <div class="fx">Profit = revenue − total cost</div>
  <div><b>Fixed cost</b> stays the same whatever you sell (rent). <b>Variable cost</b> comes with each unit (coffee beans).</div>
  <div class="fx">Unit margin = price − variable cost per unit</div>
  <div>The <b>unit margin</b> is what one more sale leaves to pay the fixed cost. After that it is profit.</div>
</div>
<h3>Break-even</h3>
<div class="formulas">
  <div class="fx">Break-even units = fixed cost ÷ unit margin</div>
  <div>Sell fewer and you lose money. Sell more and you earn money.</div>
  <div class="fx">Safety margin = (planned units − break-even units) ÷ planned units</div>
  <div>The <b>safety margin</b> says how many percent your sales can fall below the plan before you lose money.</div>
</div>
${chart({ x: 'units sold', y: 'DKK', series: [{ pts: [[0, 0], [500, 25000]], c: 'sage', name: 'revenue', at: 1, dx: -34, dy: 2 }, { pts: [[0, 9000], [500, 19000]], c: 'clay', name: 'total cost', at: 1, dx: -4, dy: 22 }], marks: [[300, 15000, 'break-even: 300', 8, 18]] })}
<h3>Small example</h3>
<div class="formulas">
  <div>A stand sells juice for 50. One juice costs 20 to make. The stand costs 9,000 a month.</div>
  <div>Unit margin = 50 − 20 = 30. Break-even = 9,000 ÷ 30 = <b>300 juices</b>. With 400 juices the profit is 400 × 30 − 9,000 = <b>3,000</b>. If you plan 400 juices, the safety margin is (400 − 300) ÷ 400 = <b>25%</b>.</div>
</div>
<h3>What-if and Goal Seek</h3>
<div class="formulas">
  <div><b>What-if:</b> change one input and look at the output. A list of what-ifs in a table is called a <b>data table</b>.</div>
  <div><b>Goal Seek</b> works backwards. You say which profit you want, and Excel finds the input that gives it. In Excel: Data &gt; What-If Analysis &gt; Goal Seek. In simple models you can also turn the formula around yourself.</div>
  <div><b>Solver</b> is a different Excel tool. It looks for the best result, such as the largest profit. You learn it in Topic 7.</div>
  <div><b>$ signs:</b> when you fill a formula down, B1 becomes B2, B3 and so on. <code>$B$1</code> stays B1 in every row. Use it for an input that all rows share, such as the rent.</div>
</div>
<h3>Quantity discounts</h3>
<div class="formulas">
  <div>Often the price per unit falls when you buy more. Put the steps in a table and let <code>VLOOKUP(quantity, table, 2)</code> find the price. It takes the last row that is not above your quantity. The 2 means “the second column”, where the prices stand.</div>
  <div>Example: 1 to 99 pens cost 5 each, and from 100 pens all pens cost 4 each. Then 90 pens cost 90 × 5 = 450, but 100 pens cost only 100 × 4 = 400. So compare the total costs before you order.</div>
</div>
<p class="tip">Before you type a formula, say it in words first: “profit is what comes in minus what goes out”. Then write exactly that.</p>`;

const profitModel = {
  id: 'profit-model', title: 'Build a profit model', ch: 'Models',
  gen(r) {
    const f = firm(r), price = r.step(40, 240, 5), vc = Math.round(price * r.step(0.3, 0.6, 0.05)), fc = r.step(20, 90, 5) * 1000, q = r.step(900, 2600, 50);
    return {
      text: `<p>${f} sells lunch boxes at a market. One box is sold for ${n(price, 0)} DKK. The food and packing for one box cost ${n(vc, 0)} DKK. Rent and pay for the staff are ${n(fc, 0)} DKK a month, whatever is sold. Next month the firm expects to sell ${n(q, 0)} boxes.</p><p>Build the profit model for next month.</p>`,
      how: 'Money in minus money out. Money in is the <b>revenue</b> (price × units). Money out has two parts: the <b>fixed cost</b>, and the <b>variable cost</b> for every unit.',
      vars: `Price = ${n(price, 0)} · variable cost per box = ${n(vc, 0)} (food and packing) · fixed cost = ${n(fc, 0)} (rent and staff) · units = ${n(q, 0)}`,
      data: [['Price per box', K('p', price)], ['Food and packing per box', K('v', vc)], ['Rent and staff per month', K('f', fc)], ['Boxes sold', K('q', q)]],
      steps: [
        S('rev', 'Revenue', '{p}*{q}', 'price times units sold', 'money'),
        S('cost', 'Total cost', '{f}+{v}*{q}', 'fixed cost plus the variable cost of all units', 'money'),
        S('prof', 'Profit', '{rev}-{cost}', 'revenue minus total cost', 'money'),
        S('mar', 'Unit margin', '{p}-{v}', 'price minus variable cost of one unit', 'money'),
      ],
      answers: [{ label: 'Revenue', of: 'rev', kind: 'money' }, { label: 'Total cost', of: 'cost', kind: 'money', how: 'Add two things: the cost that is always there, and the cost of each box times the number of boxes.' }, { label: 'Profit', of: 'prof', kind: 'money', how: 'Take the total cost away from the revenue.' }, { label: 'Unit margin (per box)', of: 'mar', kind: 'money', how: 'Look at one single box. What is left of its price when its own food and packing are paid?' }],
      slips: [
        { at: 'cost', wrong: '{v}*{q}', why: 'You left out the rent and staff.', fix: 'They must be paid whatever is sold, so add them once to the cost of the boxes.' },
        { at: 'cost', wrong: '({f}+{v})*{q}', why: 'You multiplied the rent and staff by the number of boxes too.', fix: 'The fixed cost is paid once a month. Only the cost per box is multiplied by the boxes.' },
        { at: 'cost', wrong: '{f}+{v}', why: 'You counted the food and packing for one box only.', fix: 'Multiply the cost per box by the number of boxes, then add the fixed cost.' },
        { at: 'prof', wrong: '{rev}-{v}*{q}', why: 'You took away the food and packing, but not the rent and staff.', fix: 'Subtract the total cost: fixed cost plus variable cost.' },
        { at: 'prof', wrong: '{rev}-{f}', why: 'You took away the rent and staff, but not the food and packing.', fix: 'Subtract the total cost: fixed cost plus variable cost.' },
        { at: 'mar', wrong: '{prof}/{q}', why: 'This is the average profit per box, after the fixed cost.', fix: 'The unit margin looks at one more box only: price minus the variable cost of that box.' },
      ],
      meaning: (v) => `${v('prof') < 0 ? `The profit is negative, so ${f} loses money with this plan. It must sell more boxes or change the price or the costs.` : `${f} earns ${n(v('prof'), 0)} DKK next month if it sells ${n(q, 0)} boxes.`} Every extra box adds ${n(v('mar'), 0)} DKK to the result, because the rent and staff cost the same with one more box.`,
    };
  },
};

const breakEven = {
  id: 'break-even', title: 'Break-even and safety margin', ch: 'Models',
  gen(r) {
    const f = firm(r), v = r.step(20, 120, 5), m = r.step(20, 90, 5), be = r.step(300, 1200, 10), fc = m * be, q = Math.round(be * r.step(1.1, 1.6, 0.05) / 10) * 10;
    return {
      text: `<p>${f} plans evening classes. A ticket costs ${n(v + m, 0)} DKK. Each guest costs the firm ${n(v, 0)} DKK in materials. The hall and the teacher cost ${n(fc, 0)} DKK for the season. The firm hopes to sell ${n(q, 0)} tickets.</p><p>How many tickets must it sell to earn exactly zero? How much profit does the plan give? And by how many percent can sales fall below the plan before the firm loses money?</p>`,
      how: 'At <b>break-even</b> the profit is zero. Each ticket leaves a unit margin (price minus cost per guest). Count how many of those margins you need to pay the fixed cost.',
      vars: `Price = ${n(v + m, 0)} · variable cost = ${n(v, 0)} per guest · fixed cost = ${n(fc, 0)} · planned sales = ${n(q, 0)}`,
      data: [['Ticket price', K('p', v + m)], ['Materials per guest', K('v', v)], ['Hall and teacher', K('f', fc)], ['Planned tickets', K('q', q)]],
      steps: [
        S('mar', 'Unit margin', '{p}-{v}', 'what one ticket leaves after its own cost. This money pays the hall and the teacher.', 'money'),
        S('be', 'Break-even tickets', '{f}/{mar}', 'fixed cost divided by the unit margin', 'num'),
        S('prof', 'Profit of the plan', '{mar}*{q}-{f}', 'margin on all tickets minus the fixed cost', 'money'),
        S('safe', 'Safety margin', '({q}-{be})/{q}', 'the part of the planned sales you can lose. Planned tickets minus break-even tickets, as a share of the plan.', 'pct'),
      ],
      answers: [{ label: 'Break-even tickets', of: 'be' }, { label: 'Profit of the plan', of: 'prof', kind: 'money', how: 'Use the unit margin again. All tickets together earn margin × tickets. Then pay the fixed cost once.' }, { label: 'How far sales can fall (in % of the plan)', of: 'safe', kind: 'pct', how: 'Take the distance from the plan down to break-even. Write it as a share of the plan.' }],
      slips: [
        { at: 'be', wrong: '{f}/{p}', why: 'You divided by the full price.', fix: 'Part of each ticket goes to materials. Only the unit margin (price minus materials) can pay the hall and teacher.' },
        { at: 'be', wrong: '{f}/{v}', why: 'You divided by the materials cost.', fix: 'Divide the fixed cost by the unit margin: price minus materials.' },
        { at: 'prof', wrong: '{mar}*{q}', why: 'You forgot to pay the hall and the teacher.', fix: 'Subtract the fixed cost once.' },
        { at: 'safe', wrong: '({q}-{be})/{be}', why: 'You divided by the break-even number.', fix: 'The question asks for a share of the plan, so divide by the planned tickets.' },
        { at: 'safe', wrong: '{be}/{q}', why: 'This is the share of the plan you need to reach.', fix: 'The question asks how much you can lose: 1 minus this number.' },
      ],
      meaning: (v2) => `The first ${s(v2('be'), 0)} tickets only pay the costs. If sales end more than ${p(v2('safe'), 1)} below the plan, the firm loses money. So the plan is safe only if ${f} is quite sure to sell at least ${s(v2('be'), 0)} tickets.`,
    };
  },
};

const targetPrice = {
  id: 'target-profit', title: 'Which price reaches the target? (Goal Seek)', ch: 'Models',
  gen(r) {
    const who = person(r), v = r.step(60, 300, 10), q = r.step(200, 900, 20), fc = r.step(10, 60, 2) * 1000, now = Math.round((v + (fc / q)) * 1.1 / 5) * 5, goal = Math.round(((now - v) * q - fc + r.step(0.06, 0.18, 0.02) * now * q) / 1000) * 1000;
    return {
      text: `<p>${who} runs a small bike repair shop. A service costs ${n(v, 0)} DKK in parts. The shop costs ${n(fc, 0)} DKK a month. ${who} does ${n(q, 0)} services a month and thinks this number stays the same if the price changes a little. The price today is ${n(now, 0)} DKK.</p><p>What is the profit today? Which price gives a profit of ${n(goal, 0)} DKK a month? How much is that above today's price, in percent?</p>`,
      how: 'Start with today’s numbers. Each service leaves a unit margin: price minus parts. Multiply it by the number of services and take away the shop cost. (In the next box you work backwards from the target, as <b>Goal Seek</b> does.)',
      vars: `Parts = ${n(v, 0)} per service · fixed cost = ${n(fc, 0)} · services = ${n(q, 0)} · target profit = ${n(goal, 0)} · price today = ${n(now, 0)}`,
      data: [['Price today', K('p', now)], ['Parts per service', K('v', v)], ['Shop cost per month', K('f', fc)], ['Services per month', K('q', q)], ['Target profit', K('g', goal)]],
      steps: [
        S('prof', 'Profit today', '({p}-{v})*{q}-{f}', 'unit margin times services, minus the shop cost', 'money'),
        S('need', 'Money that must come in', '{f}+{v}*{q}+{g}', 'all costs plus the target profit', 'money'),
        S('price', 'Price needed', '{need}/{q}', 'shared over the services. Each service must bring in the same part of the money.', 'money'),
        S('up', 'Price increase', '{price}/{p}-1', 'new price divided by the old price, minus 1. The 1 is the old price itself (100%), so only the increase is left.', 'pct'),
      ],
      answers: [{ label: 'Profit today', of: 'prof', kind: 'money' }, { label: 'Price that reaches the target', of: 'price', kind: 'money', how: 'Work backwards. How much money must come in to pay all costs <b>and</b> leave the target? Costs plus target profit is the money that must come in. Divide it by the number of services.' }, { label: 'Increase from today (%)', of: 'up', kind: 'pct', how: 'Compare the new price with the old one: new ÷ old − 1. The 1 stands for the old price (100%). Take it away, and only the increase is left.' }],
      slips: [
        { at: 'prof', wrong: '{p}*{q}-{f}', why: 'You left out the parts.', fix: 'Each service costs parts. Use price minus parts as the margin per service.' },
        { at: 'need', wrong: '{f}+{g}', why: 'This leaves out the parts for all services.', fix: 'Add parts × services. The price must pay for them too.' },
        { at: 'need', wrong: '{v}*{q}+{g}', why: 'You left out the monthly shop cost.', fix: 'Add the shop cost to the parts and the target profit.' },
        { at: 'need', wrong: '{f}+{v}*{q}', why: 'This price only reaches break-even, with zero profit.', fix: 'Add the target profit to the costs before you divide.' },
        { at: 'up', wrong: '({price}-{p})/{price}', why: 'You divided by the new price.', fix: 'A change in percent is always measured from the old number. Divide by today’s price.' },
      ],
      meaning: (v) => `${who} must raise the price from ${n(now, 0)} to about ${n(v('price'), 2)} DKK to earn ${n(goal, 0)} DKK a month. This only works if the number of services really stays the same. In real life a higher price often means fewer customers. You study that in Topic 9.`,
    };
  },
};

const discount = {
  id: 'quantity-discount', title: 'Quantity discount with VLOOKUP', ch: 'Models',
  gen(r) {
    const f = firm(r), b2 = r.step(300, 500, 50), b3 = b2 * 2, c1 = r.step(40, 90, 2), c2 = c1 - r.step(3, 6, 1), c3 = c2 - r.step(3, 6, 1), q = b3 - r.step(20, 60, 10);
    return {
      text: `<p>${f} buys boxes for its web shop. The supplier gives a lower price for <b>all</b> boxes in the order when the order is bigger:</p>${table(['Order size from', 'Price per box'], [[1, n(c1, 0)], [n(b2, 0), n(c2, 0)], [n(b3, 0), n(c3, 0)]])}<p>The firm needs ${n(q, 0)} boxes. What does that order cost? What would an order of ${n(b3, 0)} boxes cost? How much does the firm save (or lose) in total by ordering ${n(b3, 0)}?</p>`,
      how: 'Find the right row in the price table first. The rule is: take the <b>last</b> row where “order size from” is not above your order. <code>VLOOKUP(order, table, 2)</code> does this for you. Then multiply by the number of boxes.',
      vars: `Order you need = ${n(q, 0)} · bigger order = ${n(b3, 0)} · the price steps start at 1, ${n(b2, 0)} and ${n(b3, 0)}`,
      data: [['Order size from', 'Price per box'], [K('t.1', 1), K('c.1', c1)], [K('t.2', b2), K('c.2', c2)], [K('t.3', b3), K('c.3', c3)], ['Boxes needed', K('q', q)], ['Bigger order', K('big', b3)]],
      steps: [
        S('p1', 'Price for the order you need', 'VLOOKUP({q},{t.1}:{c.3},2)', 'VLOOKUP takes the last row that is not above the order', 'money'),
        S('k1', 'Cost of the order you need', '{p1}*{q}', 'price times boxes', 'money'),
        S('p2', 'Price for the bigger order', 'VLOOKUP({big},{t.1}:{c.3},2)', 'now the order reaches the last step', 'money'),
        S('k2', 'Cost of the bigger order', '{p2}*{big}', 'price times boxes', 'money'),
        S('save', 'Saved by ordering more', '{k1}-{k2}', 'first cost minus second cost. Above 0 means that the bigger order is cheaper.', 'money'),
      ],
      answers: [{ label: `Cost of ${n(q, 0)} boxes`, of: 'k1', kind: 'money' }, { label: `Cost of ${n(b3, 0)} boxes`, of: 'k2', kind: 'money', how: 'Do the same again for the bigger order. It reaches the next price step.' }, { label: 'Saving with the bigger order (minus if it costs more)', of: 'save', kind: 'money', how: 'Cost of the small order minus cost of the big one.' },
        { make: (v) => choose('What should the firm do, if it has no use for the extra boxes but can store them for free?', [['Order the bigger number', v('save') > 0 ? 'More boxes for less money.' : 'The bigger order costs more in total, and the firm has no use for the extra boxes.'], [`Order exactly ${n(q, 0)}`, v('save') > 0 ? 'The bigger order costs less in total, and you even get more boxes.' : 'The lower price per box does not make up for the extra boxes you pay for.']], v('save') > 0 ? 0 : 1, { how: 'Look at the saving. If it is above 0, the bigger order costs less in total, and you even get more boxes. If it is below 0, you pay more for boxes you do not need.' }), kind: 'choice' }],
      slips: [
        { at: 'p1', wrong: '{c.3}', why: 'You used the lowest price, but the order is just below that step.', fix: `The price ${n(c3, 0)} starts at ${n(b3, 0)} boxes. For ${n(q, 0)} boxes use the row above it.` },
        { at: 'p1', wrong: '{c.1}', why: 'You used the first price.', fix: `The order is above ${n(b2, 0)} boxes, so all boxes get the price of the second row.` },
        { at: 'k1', wrong: '{c.1}*({t.2}-1)+{c.2}*({q}-{t.2}+1)', why: 'You used the lower price only for the boxes above the step.', fix: 'Here the lower price counts for all boxes in the order.' },
        { at: 'save', wrong: '{k2}-{k1}', why: 'The size is right, but the sign is the wrong way round.', fix: 'A saving is the old cost minus the new cost.' },
      ],
      meaning: (v) => `${v('save') > 0 ? `Order ${n(b3, 0)} boxes. That costs ${n(v('save'), 0)} DKK less, and the firm gets ${b3 - q} extra boxes.` : v('save') < 0 ? `Order exactly ${n(q, 0)} boxes. The bigger order costs ${n(-v('save'), 0)} DKK more, and the firm does not need the ${b3 - q} extra boxes.` : `Both orders cost the same in total. There is nothing to save, so order exactly the ${n(q, 0)} boxes the firm needs.`} Always compare the total cost, not only the price per box.`,
    };
  },
};

const whatIf = {
  id: 'price-table', title: 'What-if table: try five prices', ch: 'Models',
  gen(r) {
    const f = firm(r), b = r.step(4, 12, 1), c = r.step(20, 60, 5), p0 = c + r.step(10, 20, 5), st = r.pick([5, 10]), top = 2 * (p0 + r.pick([1, 2, 3]) * st) - c + r.pick([-2, 0, 2]), a = b * top, fc = r.step(2, 9, 1) * 500;
    const ps_ = [0, 1, 2, 3, 4].map((i) => p0 + i * st);
    return {
      text: `<p>${f} sells phone covers online. From old data the firm knows how the price moves the sales: <b>units sold per week = ${n(a, 0)} − ${b} × price</b>. One cover costs ${c} DKK to buy, and the web shop costs ${n(fc, 0)} DKK a week.</p><p>Make a table with the profit at the prices ${ps_.join(', ')}. What is the profit at the first price? Which of the five prices is best, and what profit does it give?</p>`,
      how: 'Make one row for each price. In each row, first work out the <b>units sold</b> from the rule, then the <b>profit</b>. When the first row is right, fill it down. Use $ signs for the inputs, so they stay in place.',
      vars: `Units = ${n(a, 0)} − ${b} × price · cost per cover = ${c} · fixed cost per week = ${n(fc, 0)}`,
      data: [['Units at price 0', K('a', a)], ['Units lost per 1 DKK', K('b', b)], ['Cost per cover', K('c', c)], ['Web shop per week', K('f', fc)], ['Price', ''], ...ps_.map((x, i) => [K(`p.${i + 1}`, x), ''])],
      along: 'p',
      check: (v) => [1, 2, 3, 4, 5].filter((i) => v(`pr.${i}`) === v('best')).length === 1 && v('best') > 0 && v('q.5') > 0,
      steps: [
        B('q', 5, 'Units sold', (i) => `{$a}-{$b}*{p.${i}}`, `the rule from the text. For each 1 DKK in the price, the firm sells ${b} units less.`, 'num'),
        B('pr', 5, 'Profit', (i) => `({p.${i}}-{$c})*{q.${i}}-{$f}`, 'unit margin times units, minus the web shop', 'money'),
        S('best', 'Best profit', 'MAX({pr})', 'the largest number in the profit column', 'money'),
        S('bp', 'Best price', 'INDEX({p},MATCH({best},{pr},0))', 'the price in the same row', 'num'),
      ],
      answers: [{ label: `Profit at the price ${p0}`, of: 'pr.1', kind: 'money' }, { label: 'Best profit in the table', of: 'best', kind: 'money', how: 'Fill both columns down for all five prices. Then look for the largest profit, by eye or with MAX.' }, { label: 'Best of the five prices', of: 'bp', how: 'Find the row with the largest profit and read its price.' }],
      slips: [
        { at: 'pr', wrong: (i) => `{p.${i}}*{q.${i}}-{$f}`, why: 'You left out what the covers cost to buy.', fix: 'Use price minus cost per cover as the margin on each one.' },
        { at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{q.${i}}`, why: 'You left out the weekly cost of the web shop.', fix: 'Subtract it once in every row.' },
        { at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{$a}-{$f}`, why: 'You used the same number of units for every price.', fix: 'The units fall when the price goes up. Work them out from the rule in each row.' },
        { at: 'bp', wrong: 'MAX({p})', why: 'You took the highest price.', fix: 'The highest price is not always the best, because fewer people buy. Find the row with the largest profit.' },
      ],
      meaning: (v) => `At a low price you sell a lot but earn little on each one. At a high price it is the other way round. In this table ${s(v('bp'), 0)} DKK is the best balance, so choose that price. It gives ${n(v('best'), 0)} DKK a week.${v('pr.1') < 0 ? ` At ${p0} DKK the profit is negative: the firm loses money.` : ''}`,
    };
  },
};

const bank = [
  ['What is an input in a model?', [['A number you know or guess, typed in its own cell', 'Right. Everything else is built on the inputs.'], ['The final result, such as the profit', 'That is an output.'], ['A formula that uses other cells', 'Formulas are calculations. An input is typed.'], ['A cell with a colour', 'Colours help the reader, but they do not make an input.']]],
  ['Why should the price stand in its own cell, and not inside many formulas?', [['One change then updates the whole model', 'And nobody has to hunt for hidden numbers.'], ['Excel cannot calculate with typed numbers', 'It can, but the model is hard to change and check.'], ['It makes the file smaller', 'The size does not matter here.'], ['Formulas may only hold cell names', 'There is no such rule. It is just a good habit.']]],
  ['A firm sells one more unit. By how much does the profit change?', [['By the unit margin', 'Price minus variable cost. The fixed cost is already there.'], ['By the full price', 'The unit also costs something to make.'], ['By the average profit per unit', 'The average has the fixed cost in it, and that does not change.'], ['It does not change', 'It does, as long as price and variable cost differ.']]],
  ['The rent goes up. What happens to the break-even number of units?', [['It goes up', 'There is more fixed cost to pay with the same unit margin.'], ['It goes down', 'More cost can never make break-even easier.'], ['It stays the same', 'Rent is a fixed cost, and fixed cost is in the formula.'], ['It doubles', 'It rises, but only as much as the fixed cost does.']]],
  ['What does Goal Seek do?', [['It finds the input that gives the output you want', 'It works backwards through your model.'], ['It finds the largest possible profit', 'That is a job for Solver.'], ['It draws a chart of the model', 'No, it only changes one number.'], ['It checks your formulas for mistakes', 'No. If the model is wrong, Goal Seek gives a wrong answer too.']]],
  ['You fill the formula =A2*B1 down one row, and it turns into =A3*B2. But B1 is the price for all rows. What do you write instead?', [['=A2*$B$1', 'The $ signs lock the cell while you fill down.'], ['=A2*B1*1', 'B1 would still move.'], ['=$A$2*B1', 'This locks the wrong cell.'], ['=A2+B1', 'That changes the calculation, not the cell.']]],
  ['Which of these is a decision in a model for a café?', [['The price of a cup of coffee', 'The owner can choose it.'], ['The rent in the contract', 'This is an input. It is given.'], ['The weather', 'Nobody can choose it. It is uncertain.'], ['The profit', 'This is an output.']]],
];

export default topic(1, 'Spreadsheet models: from question to answer', 'Inputs, decisions, outputs · break-even · what-if', recap, [profitModel, breakEven, targetPrice, discount, whatIf, quiz('quiz-models', 'Quick quiz: models', bank)]);
