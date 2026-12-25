// Topic 1: spreadsheet models.
import { n, s, p } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, talk, pick, quiz, topic, chart, firm } from '../kit.js';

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
  <div>Sell fewer and you lose money. Sell more and you earn money. You cannot sell half a ticket, so <b>round up</b>: 512.4 means 513 tickets. In Excel: <code>ROUNDUP(number,0)</code>.</div>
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
  <div><b>What-if:</b> change one input and look at the output. A list of what-ifs is a <b>what-if table</b>. You can build it with formulas that you fill down. Excel can also make it for you: Data &gt; What-If Analysis &gt; Data Table. It puts each number of a list into one input cell and writes down the result.</div>
  <div><b>Goal Seek</b> works backwards. You say which profit you want, and Excel finds the input that gives it. In Excel: Data &gt; What-If Analysis &gt; Goal Seek. In the sheet here: Data &gt; Goal Seek. Fill in three boxes. <b>Set cell:</b> the cell with the profit formula. <b>To value:</b> the profit you want, typed as a number. <b>By changing cell:</b> the price cell. It must hold a typed number, not a formula. Goal Seek writes over this number, so copy the old one first. In simple models you can also turn the formula around yourself.</div>
  <div><b>Solver</b> is a different Excel tool. It looks for the best result, such as the largest profit. You learn it in Topic 7.</div>
  <div><b>$ signs:</b> when you fill a formula down, B1 becomes B2, B3 and so on. <code>$B$1</code> stays B1 in every row. Use it for an input that all rows share, such as the rent.</div>
</div>
<h3>A price for the profit you want</h3>
<div class="formulas">
  <div class="fx">Price = (fixed cost + variable cost × units + profit you want) ÷ units</div>
  <div>The juice stand wants 5,000 profit with 400 juices: (9,000 + 20 × 400 + 5,000) ÷ 400 = <b>55</b>.</div>
</div>
<h3>When the price changes the sales</h3>
<div class="formulas">
  <div>“Units = 100 − 2 × price” means: each extra 1 DKK loses 2 customers. At 20 DKK you sell 100 − 2 × 20 = 60.</div>
  <div>Make one row for each price: units, then profit. <code>MAX</code> finds the best profit. <code>INDEX</code> and <code>MATCH</code> read the price in that row: <code>=INDEX(prices,MATCH(best profit,profits,0))</code>.</div>
</div>
<h3>Quantity discounts</h3>
<div class="formulas">
  <div>Often the price per unit falls when you buy more. Put the steps in a table and let <code>VLOOKUP(quantity, table, 2)</code> find the price. It takes the last row that is not above your quantity. The 2 means “the second column”, where the prices stand. The first column must go from small to large. Leave the fourth part out, or write TRUE. With FALSE, Excel looks only for exactly your quantity and often shows #N/A.</div>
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
      near: () => [{ v: fc / q, f: 'B3/B4', name: 'The rent and staff for one box (rent and staff divided by the boxes)', why: 'The gap looks small, but it is multiplied by all boxes. So the total cost is off by much more.', fix: 'Let the cell divide the rent and staff by the boxes, without rounding. Even simpler: do not go through one box at all. Total cost = rent and staff + food and packing per box × boxes.' }, { v: vc + fc / q, f: 'B2+B3/B4', name: 'The full cost of one box', why: 'The gap looks small, but it is multiplied by all boxes. So the total cost is off by much more.', fix: 'Let the cell work out the cost of one box without rounding. Even simpler: total cost = rent and staff + food and packing per box × boxes.' }],
      data: [['Price per box', K('p', price)], ['Food and packing per box', K('v', vc)], ['Rent and staff per month', K('f', fc)], ['Boxes sold', K('q', q)]],
      steps: [
        S('rev', 'Revenue', '{p}*{q}', 'price times units sold', 'money'),
        S('cost', 'Total cost', '{f}+{v}*{q}', 'fixed cost plus the variable cost of all units', 'money'),
        S('prof', 'Profit', '{rev}-{cost}', 'revenue minus total cost', 'money'),
        S('mar', 'Unit margin', '{p}-{v}', 'price minus variable cost of one unit', 'money'),
      ],
      answers: [{ label: 'Revenue', of: 'rev', kind: 'money' }, { label: 'Total cost', of: 'cost', kind: 'money', how: 'Add two things: the cost that is always there, and the cost of each box times the number of boxes.' }, { label: 'Profit', of: 'prof', kind: 'money', how: 'Take the total cost away from the revenue.' }, { label: 'Unit margin (per box)', of: 'mar', kind: 'money', how: 'Look at one single box. What is left of its price when its own food and packing are paid?' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 5
          // four weeks, each with its share of the boxes and of the monthly cost
          { alt: { ...Object.fromEntries([1, 2, 3, 4].flatMap((i) => [['M' + i, fill('{q}/4')], ['N' + i, fill(`{f}/4+{v}*M${i}`)]])), [at.cost]: '=SUM(N1:N4)' },
            names: { ...Object.fromEntries([1, 2, 3, 4].flatMap((i) => [['M' + i, `Boxes in week ${i}: a quarter of the month`], ['N' + i, `Cost of week ${i}: a quarter of the rent and staff plus the food and packing of this week`]])), [at.cost]: 'Total cost: the cost of the four weeks added up' },
            lib: [
              { id: 'week-rent', step: 'N1', over: Object.fromEntries([1, 2, 3, 4].map((i) => ['N' + i, fill(`{f}+{v}*M${i}`)])), why: 'You put the rent and staff of the whole month into every week. So they are counted four times in the total.', fix: 'Give each week only a quarter of the monthly rent and staff. You can also add the monthly amount once at the end.' },
              { id: 'week-norent', step: 'N1', over: Object.fromEntries([1, 2, 3, 4].map((i) => ['N' + i, fill(`{v}*M${i}`)])), why: 'The weeks have only the food and packing. The rent and staff are missing.', fix: 'Add the rent and staff of the month once: a quarter of them in each week.' },
              { id: 'week-all', step: 'N1', over: Object.fromEntries([1, 2, 3, 4].map((i) => ['N' + i, fill('{f}/4+{v}*{q}')])), why: 'You counted the boxes of the whole month in every week. So the food and packing are counted four times.', fix: 'Use only the boxes of that week.' } ] },
          { alt: { M1: fill('{v}*{q}'), [at.cost]: fill('{f}+M1') },
            names: { M1: 'Food and packing for all boxes: cost per box times boxes sold' },
            lib: [
              { id: 'food-one', step: 'M1', wrong: fill('{v}'), why: 'This is the food and packing for one box only. The step “times the boxes sold” is missing.', fix: 'Multiply it by the boxes sold.' },
              { id: 'food-price', step: 'M1', wrong: fill('{p}*{q}'), why: 'You used the price per box instead of the food and packing.', fix: 'Multiply the food and packing per box by the boxes sold.' },
              { id: 'food-minus', step: at.cost, wrong: fill('M1-{f}'), why: 'You subtracted the rent and staff.', fix: 'They are a cost too, so add them.' } ] },
          { alt: { M2: fill('{p}-{v}'), [at.prof]: fill('M2*{q}-{f}') }, names: { M2: 'Unit margin: price minus food and packing of one box', [at.prof]: 'Profit: unit margin times boxes sold, minus rent and staff' },
            lib: [
              { id: 'unit-plus', step: 'M2', wrong: fill('{p}+{v}'), why: 'You added the food and packing to the price. But they cost money, so a box leaves less than its price, not more.', fix: 'Take the price minus the food and packing.' },
              { id: 'unit-turn', step: 'M2', wrong: fill('{v}-{p}'), why: 'You subtracted the wrong way round.', fix: 'Take the price minus the food and packing.' },
              { id: 'unit-share', step: 'M2', wrong: fill('({p}-{v})/{p}'), why: 'You made the margin a share of the price. But the boxes must be multiplied by an amount in DKK.', fix: 'Stop after price minus food and packing.' },
              { id: 'unit-nofix', step: at.prof, wrong: fill('M2*{q}'), why: 'The unit margin of all boxes must still pay the rent and staff. This step is missing.', fix: 'Subtract the rent and staff once.' },
              { id: 'unit-one', step: at.prof, wrong: fill('M2-{f}'), why: 'You took the rent and staff of the month off the margin of one box.', fix: 'Multiply the unit margin by the boxes first. Then subtract the rent and staff.' } ] },
          { alt: { M1: fill('({p}-{v})*{q}'), [at.prof]: fill('M1-{f}') },
            names: { M1: 'Margin on all boxes: unit margin times boxes sold', [at.prof]: 'Profit: margin on all boxes minus rent and staff' },
            lib: [
              { id: 'margin-plus', step: at.prof, wrong: fill('M1+{f}'), why: 'You added the rent and staff.', fix: 'They are a cost, so subtract them from the margin on all boxes.' },
              { id: 'margin-cost', step: at.prof, wrong: fill('M1-{f}/{q}'), why: 'You took off only the rent and staff of one box.', fix: 'Subtract the full rent and staff of the month.' } ] },
        ];
      },
      slips: [
        { id: 'cost-30', at: 'cost', wrong: '({f}/30+{v})*{q}', why: 'You shared the rent and staff over 30 days, and then you multiplied by the number of boxes. But days and boxes do not belong together. The rent and staff are counted far too often now.', fix: 'The rent and staff are paid once a month. So add the full amount once to the food and packing of all boxes.' },
        // round 6
        { id: 'cost-z1', at: 'cost', wrong: '{f}/{q}+{v}*{q}', why: 'You divided the rent and staff by the boxes. That is the rent and staff for one box, but the food and packing are counted for all boxes.', fix: 'Add the full rent and staff of the month to the food and packing of all boxes.' },
        { id: 'cost-z2', at: 'cost', wrong: '{f}+{v}+{q}', why: 'You only added the numbers of the question. A cost per box and a number of boxes must be multiplied, not added.', fix: 'Multiply the food and packing per box by the boxes. Then add the rent and staff once.' },
        { id: 'cost-z3', at: 'cost', wrong: '({f}/{q}+{v})*{p}', why: 'You worked out the cost of one box well, but then you multiplied it by the price. The price says what a box brings in, not how many boxes there are.', fix: 'Multiply the cost of one box by the boxes sold.' },
        { id: 'cost-z4', at: 'cost', wrong: '({f}+{v}*{q})/2', why: 'You took the average of the two costs. But the firm must pay both of them in full.', fix: 'Add the rent and staff and the food and packing of all boxes.' },
        { id: 'prof-z5', at: 'prof', wrong: '{f}/({p}-{v})', why: 'This is the break-even formula. It tells how many boxes pay the rent and staff. It is not the profit.', fix: 'Take the revenue minus the total cost.' },
        { id: 'prof-z6', at: 'prof', wrong: '({p}-{v})*{q}-{f}/{q}', why: 'You took off only the rent and staff of one box. But the margin is the one of all boxes.', fix: 'Subtract the full rent and staff of the month.' },
        { id: 'mar-z7', at: 'mar', wrong: '{p}-{cost}', why: 'You took the cost of the whole month off the price of one box. The unit margin looks at one box only.', fix: 'Take the price of one box minus the food and packing of one box.' },
        { id: 'mar-z8', at: 'mar', wrong: '{p}-{f}/{q}', why: 'You took off the rent and staff of one box, but not its food and packing. The unit margin is about the cost that comes with each extra box.', fix: 'Take the price minus the food and packing per box.' },
        { id: 'mar-z9', at: 'mar', wrong: '{v}/{p}', why: 'This is the part of the price that goes to food and packing. It is a share, not an amount in DKK.', fix: 'Subtract: price minus food and packing per box.' },
        // round 5
        { id: 'cost-4rent', at: 'cost', wrong: '4*{f}+{v}*{q}', why: 'You counted the rent and staff four times, once for every week. But the amount in the question is for the whole month.', fix: 'Add the rent and staff only once.' },
        { id: 'cost-week', at: 'cost', wrong: '{f}/4+{v}*{q}', why: 'You used only a quarter of the rent and staff, as for one week. But the boxes are the sales of a whole month.', fix: 'Add the full monthly amount once.' },
        { id: 'rev-week', at: 'rev', wrong: '{p}*{q}/4', why: 'This is the money of one week. The question asks for the whole month.', fix: 'Multiply the price by all boxes of the month.' },
        { id: 'cost-2rent', at: 'cost', wrong: '2*{f}+{v}*{q}', why: 'You counted the rent and staff twice.', fix: 'They are paid once a month, so add them only once.' },
        { id: 'prof-2v', at: 'prof', wrong: '({p}-2*{v})*{q}-{f}', why: 'You took off the food and packing twice. Once inside the margin or the revenue, and once more in the total cost.', fix: 'Take the full revenue (price times boxes) minus the total cost.' },
        { id: 'prof-perbox', at: 'prof', wrong: '{p}-{v}-{f}/{q}', why: 'This is the profit of one box. The question asks for the whole month.', fix: 'Take the revenue of all boxes minus the total cost.' },
        // more (round 8)
        ...[...String(q)].map((_, i, a) => (i && a[i] !== a[i - 1] ? +[...a.slice(0, i - 1), a[i], a[i - 1], ...a.slice(i + 1)].join('') : 0)).filter((x) => x > 99).flatMap((x) => [
          { id: 'rev-copy' + x, at: 'rev', wrong: `${price}*${x}`, why: `The formula is fine, but it works with a wrong number. In your copy of the boxes sold two digits have changed places: ${x} must be ${q}.`, fix: 'Point to the cell with the boxes sold instead of typing the number again.' },
          { id: 'cost-copy' + x, at: 'cost', wrong: `${fc}+${vc}*${x}`, why: `The formula is fine, but it works with a wrong number. In your copy of the boxes sold two digits have changed places: ${x} must be ${q}.`, fix: 'Point to the cell with the boxes sold instead of typing the number again.' },
          { id: 'prof-copy' + x, at: 'prof', wrong: `(${price}-${vc})*${x}-${fc}`, why: `The formula is fine, but it works with a wrong number. In your copy of the boxes sold two digits have changed places: ${x} must be ${q}.`, fix: 'Point to the cell with the boxes sold instead of typing the number again.' },
          { id: 'rev-typo' + x, at: 'rev', wrong: `{p}*${x}`, why: 'You typed the number of boxes with two digits changed round.', fix: 'Point to the cell with the boxes sold instead of typing the number.' },
          { id: 'cost-typo' + x, at: 'cost', wrong: `{f}+{v}*${x}`, why: 'You typed the number of boxes with two digits changed round.', fix: 'Point to the cell with the boxes sold instead of typing the number.' },
          { id: 'prof-typo' + x, at: 'prof', wrong: `({p}-{v})*${x}-{f}`, why: 'You typed the number of boxes with two digits changed round. The formulas are fine, but they work with a wrong number.', fix: 'Point to the cell with the boxes sold instead of typing the number.' }]),
        { id: 'rev-n1', at: 'rev', wrong: '{p}*{q}*12', why: 'You worked out the money of a whole year. The model is for next month only.', fix: 'Leave the 12 out: price times the boxes of one month.' },
        { id: 'rev-n2', at: 'rev', wrong: '{p}/{q}', why: 'You divided the price by the boxes. But every box brings in the full price.', fix: 'Multiply the price by the boxes sold.' },
        { id: 'cost-n1', at: 'cost', wrong: '{v}*{q}-{f}', why: 'You took the rent and staff off the food and packing, as if they brought money in.', fix: 'Both are money that goes out, so add them.' },
        { id: 'cost-n2', at: 'cost', wrong: '({f}+{v})/{q}', why: 'You shared the costs over the boxes. The question asks for the cost of the whole month.', fix: 'Add the rent and staff to the food and packing for all boxes.' },
        { id: 'cost-n3', at: 'cost', wrong: '{f}+({p}-{v})*{q}', why: 'You used the unit margin as the cost of a box. The margin is what is left after that cost.', fix: 'Multiply the food and packing per box by the boxes, then add the rent and staff.' },
        { id: 'cost-n4', at: 'cost', wrong: '{f}*{q}+{v}', why: 'You mixed up the two kinds of cost: you multiplied the monthly cost by the boxes, and counted the cost per box once.', fix: 'The cost per box is paid for every box. The rent and staff are paid once.' },
        { id: 'prof-n1', at: 'prof', wrong: '({p}-{v})*{q}-{f}*12', why: 'You took off the rent and staff of a whole year. But the boxes are the sales of one month.', fix: 'Subtract the rent and staff once: the amount is for one month.' },
        { id: 'prof-n2', at: 'prof', wrong: '({p}-{v})*{q}-{f}/12', why: 'You took off only a twelfth of the rent and staff. The amount is for one month already.', fix: 'Subtract the full amount.' },
        { id: 'prof-n3', at: 'prof', wrong: '{rev}/{cost}', why: 'You divided the revenue by the cost. This says how many times the cost comes back, not how much money is left.', fix: 'Subtract the total cost from the revenue.' },
        { id: 'prof-n4', at: 'prof', wrong: '({p}-{v})*{q}+{f}', why: 'You added the rent and staff to the margin on all boxes, as if they were income.', fix: 'They are a cost, so subtract them.' },
        { id: 'mar-n3', at: 'mar', wrong: '{p}/{v}', why: 'You divided the price by the cost. This is a ratio, not an amount in DKK.', fix: 'Subtract the food and packing from the price.' },
        { id: 'mar-n4', at: 'mar', wrong: '{prof}/{rev}', why: 'This is the share of the revenue that ends as profit, with the rent and staff taken off.', fix: 'The unit margin is an amount in DKK for one box: price minus food and packing.' },
        { at: 'cost', wrong: '{v}*{q}', why: 'You left out the rent and staff.', fix: 'They must be paid whatever is sold, so add them once to the cost of the boxes.' },
        { at: 'cost', wrong: '({f}+{v})*{q}', why: 'You multiplied the rent and staff by the number of boxes too.', fix: 'The fixed cost is paid once a month. Only the cost per box is multiplied by the boxes.' },
        { at: 'cost', wrong: '{f}+{v}', why: 'You counted the food and packing for one box only.', fix: 'Multiply the cost per box by the number of boxes, then add the fixed cost.' },
        { at: 'prof', wrong: '{rev}-{v}*{q}', why: 'You took away the food and packing, but not the rent and staff.', fix: 'Subtract the total cost: fixed cost plus variable cost.' },
        { at: 'prof', wrong: '{rev}-{f}', why: 'You took away the rent and staff, but not the food and packing.', fix: 'Subtract the total cost: fixed cost plus variable cost.' },
        { at: 'mar', wrong: '{prof}/{q}', why: 'This is the average profit per box, after the fixed cost.', fix: 'The unit margin looks at one more box only: price minus the variable cost of that box.' },
        // more (round 7)
        { id: 'rev-m1', at: 'rev', wrong: '({p}-{v})*{q}', why: price === 2 * vc ? 'You did not multiply the boxes by the full price. The food and packing do not belong in the revenue at all.' : 'You took the food and packing off already. Then the cost is taken off twice later.', fix: 'Revenue is all the money that comes in: price times boxes.' },
        { id: 'rev-m2', at: 'rev', wrong: '{p}*{q}-{f}', why: 'You took the rent and staff off already.', fix: 'Revenue is all the money that comes in, before any cost: price times boxes.' },
        { id: 'rev-m3', at: 'rev', wrong: '{v}*{q}', why: 'You used the cost of a box, not its price.', fix: 'Multiply the price per box by the boxes sold.' },
        { id: 'rev-m4', at: 'rev', wrong: '{p}+{q}', why: 'You added the price and the boxes.', fix: 'Every box brings in the price, so multiply.' },
        { id: 'cost-m1', at: 'cost', wrong: '{f}/12+{v}*{q}', why: 'You divided the rent and staff by 12. The number is already for one month.', fix: 'Use the full amount once.' },
        { id: 'cost-m2', at: 'cost', wrong: '{f}*12+{v}*{q}', why: 'You took the rent and staff for a whole year. The model is for one month.', fix: 'Use the monthly amount once.' },
        { id: 'cost-m3', at: 'cost', wrong: '{f}', why: 'These are only the rent and staff.', fix: 'Add the food and packing for all boxes.' },
        { id: 'cost-m4', at: 'cost', wrong: '{f}+{p}*{q}', why: 'You used the price instead of the cost per box.', fix: 'Multiply the food and packing per box by the boxes sold.' },
        { id: 'cost-m5', at: 'cost', wrong: '{f}/{q}+{v}', why: 'This is the cost of one box.', fix: 'The question asks for all boxes together: fixed cost plus cost per box times boxes.' },
        { id: 'cost-m6', at: 'cost', wrong: '{f}-{v}*{q}', why: 'You subtracted the food and packing from the rent and staff.', fix: 'Both are costs, so add them.' },
        { id: 'prof-m1', at: 'prof', wrong: '{rev}+{cost}', why: 'You added the cost.', fix: 'Profit is what is left: revenue minus total cost.' },
        { id: 'prof-m2', at: 'prof', wrong: '{cost}-{rev}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take revenue minus total cost.' },
        { id: 'prof-m3', at: 'prof', wrong: '({p}-{v})*{q}-{cost}', why: 'You took off the food and packing twice.', fix: 'Start from the full revenue and subtract the total cost once.' },
        { id: 'prof-m4', at: 'prof', wrong: '{rev}-{cost}-{f}', why: 'You took off the rent and staff twice. They are already in the total cost.', fix: 'Subtract the total cost only once.' },
        { id: 'prof-m5', at: 'prof', wrong: '{rev}-{f}-{v}', why: 'You took off the food and packing for one box only.', fix: 'Subtract the total cost, with the food and packing for all boxes.' },
        { id: 'prof-m6', at: 'prof', wrong: '({rev}-{cost})/{q}', why: 'This is the profit for one box.', fix: 'The question asks for the profit of the whole month.' },
        { id: 'prof-m7', at: 'prof', wrong: '({rev}-{cost})/{rev}', why: 'This is the profit as a share of the revenue.', fix: 'The question asks for the profit in DKK: revenue minus total cost.' },
        { id: 'mar-m1', at: 'mar', wrong: '({p}-{v})/{p}', why: 'This is the margin as a share of the price.', fix: 'The question asks for DKK per box, so stop after price minus cost per box.' },
        { id: 'mar-m2', at: 'mar', wrong: '({p}-{v})/{v}', why: 'This is the margin as a share of the cost.', fix: 'The question asks for DKK per box, so stop after price minus cost per box.' },
        { id: 'mar-m3', at: 'mar', wrong: '({p}-{v})*{q}', why: 'This is the margin on all boxes together.', fix: 'Look at one box only: price minus food and packing.' },
        { id: 'mar-m4', at: 'mar', wrong: '{v}-{p}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the price minus the food and packing.' },
        { id: 'mar-m5', at: 'mar', wrong: '{p}-{v}-{f}', why: 'You took the whole rent and staff off one box.', fix: 'The unit margin has only the cost of that one box in it.' },
        { id: 'mar-m6', at: 'mar', wrong: '{p}+{v}', why: 'You added the cost to the price.', fix: 'The margin is what is left: price minus cost.' },
      ],
      meaning: (v) => `${v('prof') < 0 ? `The profit is negative, so ${f} loses money with this plan. It must sell more boxes or change the price or the costs.` : `${f} earns ${n(v('prof'), 0)} DKK next month if it sells ${n(q, 0)} boxes.`} Every extra box adds ${n(v('mar'), 0)} DKK to the result, because the rent and staff cost the same with one more box.`,
    };
  },
};

const breakEven = {
  id: 'break-even', title: 'Break-even and safety margin', ch: 'Models',
  gen(r) {
    const f = firm(r), v = r.step(20, 120, 5), m = r.step(20, 90, 5), be = r.step(300, 1200, 10), fc = Math.round((m * be) / 500) * 500, q = Math.round(be * r.step(1.1, 1.6, 0.05) / 10) * 10;
    return {
      text: `<p>${f} plans evening classes. A ticket costs ${n(v + m, 0)} DKK. Each guest costs the firm ${n(v, 0)} DKK in materials. The hall and the teacher cost ${n(fc, 0)} DKK for the season. The firm hopes to sell ${n(q, 0)} tickets.</p><p>How many tickets must it sell so that it does not lose money? How much profit does the plan give? And by how many percent can sales fall below the plan before the firm loses money?</p>`,
      how: 'At <b>break-even</b> the profit is zero. Each ticket leaves a unit margin (price minus cost per guest). Count how many of those margins you need to pay the fixed cost. You cannot sell a part of a ticket, so round up.',
      vars: `Price = ${n(v + m, 0)} · variable cost = ${n(v, 0)} per guest · fixed cost = ${n(fc, 0)} · planned sales = ${n(q, 0)}`,
      data: [['Ticket price', K('p', v + m)], ['Materials per guest', K('v', v)], ['Hall and teacher', K('f', fc)], ['Planned tickets', K('q', q)]],
      steps: [
        S('mar', 'Unit margin', '{p}-{v}', 'what one ticket leaves after its own cost. This money pays the hall and the teacher.', 'money'),
        S('be', 'Break-even tickets', '{f}/{mar}', 'fixed cost divided by the unit margin. Keep this exact number for the safety margin.', 'num'),
        S('beu', 'Tickets to sell', 'ROUNDUP({be},0)', 'rounded up. With one ticket less the firm still loses a little.', 'num'),
        S('prof', 'Profit of the plan', '{mar}*{q}-{f}', 'margin on all tickets minus the fixed cost', 'money'),
        S('safe', 'Safety margin', '({q}-{be})/{q}', 'the part of the planned sales you can lose. Planned tickets minus break-even tickets, as a share of the plan.', 'pct'),
      ],
      answers: [{ label: 'Tickets to sell, so that it does not lose money', of: 'beu', dp: 0, mistakes: fc % m ? [{ value: fc / m, msg: 'This is the exact break-even. But nobody buys a part of a ticket. Round up to the next whole ticket: ROUNDUP(number,0).' }, { value: Math.floor(fc / m), msg: 'You rounded down. With this many tickets the firm still loses a little. Round up.' }] : [] }, { label: 'Profit of the plan', of: 'prof', kind: 'money', how: 'Use the unit margin again. All tickets together earn margin × tickets. Then pay the fixed cost once.' }, { label: 'How far sales can fall (in % of the plan)', of: 'safe', kind: 'pct', how: 'Take the distance from the plan down to the exact break-even (before you round it). Write it as a share of the plan.' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 5
          { alt: { P1: fill('{q}'), [at.prof]: fill('{mar}*P1-{f}') }, names: { P1: 'Tickets sold in the plan' },
            lib: [
              { id: 'sold-be', step: 'P1', wrong: fill('{be}'), why: 'You took the break-even tickets as the tickets sold. With this number the profit is always zero.', fix: 'The plan is to sell more. Use the planned tickets.' },
              { id: 'sold-above', step: 'P1', wrong: fill('{q}-{be}'), why: 'These are only the tickets above break-even. You still subtract the hall and teacher later, so this cost is paid twice.', fix: 'Use all planned tickets here.' } ] },
          { alt: { P2: fill('{q}-{be}'), [at.safe]: fill('P2/{q}') }, names: { P2: 'Tickets you can lose: planned tickets minus break-even tickets' },
            lib: [
              { id: 'dist-turn', step: 'P2', wrong: fill('{be}-{q}'), why: 'You subtracted the wrong way round.', fix: 'Take planned tickets minus break-even tickets.' },
              { id: 'dist-be', step: 'P2', wrong: fill('{be}'), why: 'These are the tickets you must sell, not the ones you can lose.', fix: 'Take planned tickets minus break-even tickets.' } ] },
          { alt: { M1: fill('{f}/{q}'), M2: fill('M1+{v}'), M3: fill('{p}-M2'), [at.prof]: fill('M3*{q}') },
            names: { M1: 'Share of the hall and teacher in one planned ticket: fixed cost divided by planned tickets', M2: 'Full cost of one planned ticket: its share of the hall and teacher plus its materials', M3: 'Profit on one planned ticket: price minus full cost', [at.prof]: 'Profit of the plan: profit on one ticket times planned tickets' },
            lib: [
              { id: 'share-be', step: 'M1', wrong: fill('{f}/{be}'), why: 'You shared the hall and teacher over the break-even tickets. But the plan has more tickets, so each one carries a smaller share.', fix: 'Divide by the planned tickets.' },
              { id: 'share-nomat', step: 'M3', wrong: fill('{p}-M1'), why: 'You took only the share of the hall and teacher off the price. The materials of the guest are missing.', fix: 'Take the full cost of the ticket off the price.' },
              { id: 'share-timesbe', step: at.prof, wrong: fill('M3*{be}'), why: 'You multiplied by the break-even tickets. But the profit on one ticket was worked out for the plan.', fix: 'Multiply by the planned tickets.' },
              { id: 'share-one', step: at.prof, wrong: '=M3', why: 'This is the profit on one ticket only.', fix: 'Multiply it by the planned tickets.' },
              { id: 'share-twice', step: at.prof, wrong: fill('M3*{q}-{f}'), why: 'You took off the hall and teacher twice. Each ticket has already paid its share.', fix: 'Multiply the profit on one ticket by the planned tickets and stop there.' } ] },
          { alt: { M1: fill('({p}-{v})/{p}'), M2: fill('{f}/M1'), [at.be]: fill('M2/{p}') },
            names: { M1: 'Margin as a share of the price: price minus materials, divided by the price', M2: 'Break-even revenue: fixed cost divided by this share', [at.be]: 'Break-even tickets: break-even revenue divided by the ticket price' },
            lib: [
              { id: 'rev-as-tickets', step: at.be, wrong: '=M2', why: 'This is the revenue at break-even in DKK. The last step is missing.', fix: 'Divide it by the ticket price to get the number of tickets.' },
              { id: 'cost-share', step: 'M1', wrong: fill('{v}/{p}'), why: 'This is the share of the price that goes to the materials.', fix: 'You need the share that is left: price minus materials, divided by the price.' },
              { id: 'rev-over-margin', step: at.be, wrong: fill('M2/{mar}'), why: 'You divided the break-even revenue by the unit margin.', fix: 'One ticket brings in the full ticket price, so divide the revenue by the price.' },
              { id: 'share-times', step: 'M2', wrong: fill('{f}*M1'), why: 'You multiplied the fixed cost by the share.', fix: 'Divide the fixed cost by the share. The revenue must be larger than the fixed cost.' } ] },
          { alt: { M1: fill('{p}*{q}'), M2: fill('{v}*{q}'), M3: fill('{f}+M2'), [at.prof]: '=M1-M3' },
            names: { M1: 'Revenue of the plan: price times planned tickets', M2: 'Materials for all guests: materials per guest times planned tickets', M3: 'Total cost of the plan: hall and teacher plus materials', [at.prof]: 'Profit of the plan: revenue minus total cost' },
            lib: [
              { id: 'cost-be', step: 'M3', wrong: fill('{f}+{v}*{be}'), why: 'You counted the materials for the break-even tickets only. But the profit is about the plan, and in the plan more guests come.', fix: 'Multiply the materials per guest by the planned tickets. Then add the hall and teacher.' },
              { id: 'one-guest', step: 'M3', wrong: fill('{f}+{v}'), why: 'You counted the materials for one guest only.', fix: 'Multiply the materials by the planned tickets, then add the hall and teacher.' },
              { id: 'mat-be', step: 'M2', wrong: fill('{v}*{be}'), why: 'You used the break-even tickets for the materials.', fix: 'The plan has more guests. Use the planned tickets.' },
              { id: 'rev-be', step: 'M1', wrong: fill('{p}*{be}'), why: 'You used the break-even tickets for the revenue.', fix: 'Use the planned tickets.' } ] },
        ];
      },
      slips: [
        // round 6
        { id: 'be-z1', at: 'be', wrong: '{f}/({p}+{v})', why: 'You added the materials to the price. But the materials cost money, so a ticket leaves less than its price.', fix: 'Divide the hall and teacher by the price minus the materials.' },
        { id: 'prof-z2', at: 'prof', wrong: '({q}-{be})*{mar}-{f}', why: 'You counted only the tickets above break-even. The first tickets have already paid the hall and teacher, so you took this cost off twice.', fix: 'Multiply the tickets above break-even by the unit margin and stop there. You can also take the margin on all tickets minus the hall and teacher.' },
        { id: 'prof-z3', at: 'prof', wrong: '({q}-{be})*{v}', why: 'You multiplied the tickets above break-even by the materials. But each of these tickets earns the unit margin.', fix: 'Multiply by the price minus the materials.' },
        { id: 'safe-z4', at: 'safe', wrong: '({q}-{be})/100', why: 'You divided by 100. That does not turn tickets into a share of the plan.', fix: 'Divide the tickets you can lose by the planned tickets. Then show the result as a percent.' },
        // round 5
        { id: 'mar-price', at: 'mar', wrong: '{p}', why: 'This is only the ticket price. The materials that each guest uses are not taken off yet.', fix: 'Take the materials per guest off the ticket price.' },
        { id: 'mar-mat', at: 'mar', wrong: '{v}', why: 'This is only what one guest costs. The margin is what is left of the ticket price after that.', fix: 'Take the materials per guest off the ticket price.' },
        { id: 'mar-turn', at: 'mar', wrong: '{v}-{p}', why: 'You subtracted the wrong way round.', fix: 'Take the ticket price minus the materials.' },
        { id: 'mar-share', at: 'mar', wrong: '{p}-{v}-{f}/{q}', why: 'You also took off a share of the hall and teacher. But the margin is there to pay this cost, so it would count twice later.', fix: 'Take only the materials off the ticket price.' },
        { id: 'mar-markup', at: 'mar', wrong: '({p}-{v})/{v}', why: 'You divided by the materials. This is the extra as a share of the cost, not an amount in DKK.', fix: 'Stop after ticket price minus materials.' },
        { id: 'mar-allf', at: 'mar', wrong: '{p}-{v}-{f}', why: 'You took the whole hall and teacher off one single ticket.', fix: 'Take only the materials of one guest off the ticket price.' },
        { id: 'mar-ratio', at: 'mar', wrong: '{p}/{v}', why: 'You divided the price by the materials. This is a ratio, not an amount in DKK.', fix: 'Subtract the materials from the ticket price.' },
        // round 3 of the repairs
        { id: 'be-full', at: 'be', wrong: '{f}/({f}/{q}+{v})', why: 'You divided by the full cost of one ticket: its share of the hall and teacher plus its materials. But what pays the hall and teacher is the money that a ticket leaves, not what a ticket costs.', fix: 'Divide the hall and teacher by the unit margin: ticket price minus materials.' },
        { id: 'be-aftershare', at: 'be', wrong: '{f}/({p}-{v}-{f}/{q})', why: 'You took a share of the hall and teacher off each ticket first, and then let the rest pay the hall and teacher again. So this cost is counted twice.', fix: 'Take only the materials off the ticket price. Then divide the hall and teacher by what is left.' },
        { id: 'be-share', at: 'be', wrong: '({f}+{v}*{q})/{q}', why: 'This is the cost of one planned ticket in DKK, not a number of tickets.', fix: 'Divide the hall and teacher by the unit margin: ticket price minus materials.' },
        // more (round 8)
        { id: 'be-n1', at: 'be', wrong: '({f}+{v})/{p}', why: 'You counted the materials once for the whole season. But they are paid again for every guest.', fix: 'Take the materials off the price of each ticket first. Then divide the hall and teacher by what is left.' },
        { id: 'be-n3', at: 'be', wrong: '{f}/({p}+{v})', why: 'You added the materials to the price, as if the guest paid both to you.', fix: 'The materials go out of the ticket money. Divide by price minus materials.' },
        { id: 'be-n4', at: 'be', wrong: '{mar}/{f}', why: 'The division is the wrong way round.', fix: 'Ask how many margins you need to pay the fixed cost: fixed cost divided by the unit margin.' },
        { id: 'be-n5', at: 'be', wrong: '{f}/{mar}/12', why: 'You divided by 12. But the hall and teacher cost is for the whole season, and so are the tickets.', fix: 'Leave the 12 out.' },
        { id: 'be-n6', at: 'be', wrong: '{f}/({mar}*{q})', why: 'This is the share of the plan that you need to sell to earn zero, not a number of tickets.', fix: 'Divide the fixed cost by the margin of one ticket.' },
        { id: 'prof-n1', at: 'prof', wrong: '{mar}*({q}-{be})-{f}', why: 'You paid the hall and teacher twice. The tickets up to break-even have paid them already, so the tickets above it are pure profit.', fix: 'Do only one of the two: all planned tickets minus the fixed cost, which is the same as only the tickets above break-even without it.' },
        { id: 'prof-n2', at: 'prof', wrong: '{q}-{be}', why: 'This is the number of tickets above break-even. It is not money yet.', fix: 'Each of these tickets earns the unit margin, so multiply by it.' },
        { id: 'prof-n5', at: 'prof', wrong: '({mar}-{f})*{q}', why: 'You took the whole hall and teacher cost off every single ticket.', fix: 'Pay it once: margin times tickets, then subtract the fixed cost.' },
        { id: 'safe-n1', at: 'safe', wrong: '{q}-{be}', why: 'This is the number of tickets you can lose. The question asks for a share of the plan.', fix: 'Divide this number by the planned tickets.' },
        { id: 'safe-n2', at: 'safe', wrong: '1-{q}/{be}', why: 'You compared the plan with break-even the wrong way round, so break-even counts as 100%.', fix: 'The plan is 100% here: 1 minus break-even tickets divided by planned tickets.' },
        { id: 'safe-n3', at: 'safe', wrong: '{prof}/{q}', why: 'This is the profit per planned ticket in DKK, not a share of the tickets.', fix: 'Take planned minus break-even tickets, and divide by the planned tickets.' },
        { id: 'safe-n4', at: 'safe', wrong: '({q}-{be})/({q}+{be})', why: 'You divided by both numbers added together. The question asks for a share of the plan alone.', fix: 'Divide by the planned tickets.' },
        { id: 'safe-n5', at: 'safe', wrong: '({q}-{be})/(({q}+{be})/2)', why: 'You divided by the middle of the plan and break-even. The question asks for a share of the plan.', fix: 'Divide by the planned tickets.' },
        { id: 'be-down', at: 'beu', wrong: 'ROUNDDOWN({be},0)', why: 'You rounded down. With this many tickets the firm still loses a little.', fix: 'Round up to the next whole ticket.' },
        { at: 'be', wrong: '{f}/{p}', why: 'You divided by the full price.', fix: 'Part of each ticket goes to materials. Only the unit margin (price minus materials) can pay the hall and teacher.' },
        { at: 'be', wrong: '{f}/{v}', why: 'You divided by the materials cost.', fix: 'Divide the fixed cost by the unit margin: price minus materials.' },
        { at: 'prof', wrong: '{mar}*{q}', why: 'You forgot to pay the hall and the teacher.', fix: 'Subtract the fixed cost once.' },
        { at: 'safe', wrong: '({q}-{be})/{be}', why: 'You divided by the break-even number.', fix: 'The question asks for a share of the plan, so divide by the planned tickets.' },
        { at: 'safe', wrong: '{be}/{q}', why: 'This is the share of the plan you need to reach.', fix: 'The question asks how much you can lose: 1 minus this number.' },
        // more (round 7)
        { id: 'mar-m1', at: 'mar', wrong: '({p}-{v})/{p}', why: 'You made the margin a share of the price. Then the next steps give money (revenue), not a number of tickets.', fix: 'Keep the unit margin in DKK per ticket: price minus materials.' },
        { id: 'mar-m2', at: 'mar', wrong: '{p}+{v}', why: 'You added the materials to the price.', fix: 'The materials are a cost, so take them off the price.' },
        { id: 'be-m1', at: 'be', wrong: '{f}/(({p}-{v})/{p})', why: 'This is the revenue in DKK at break-even, not the number of tickets.', fix: 'Divide the fixed cost by the margin in DKK per ticket.' },
        { id: 'be-m2', at: 'be', wrong: '({f}+{v}*{q})/{p}', why: 'You divided all costs of the plan by the price. But the materials of the plan are for more guests than you need at break-even.', fix: 'Let each ticket pay its own materials first. Then only the hall and teacher are left to pay with the unit margin.' },
        { id: 'be-m3', at: 'be', wrong: '{f}/{q}', why: 'This is the fixed cost for each planned ticket.', fix: 'Break-even asks for a number of tickets: divide the fixed cost by the unit margin.' },
        { id: 'be-m4', at: 'be', wrong: '{prof}/{mar}', why: 'This is the number of tickets above break-even in the plan.', fix: 'For break-even, divide the fixed cost by the unit margin.' },
        { id: 'be-m5', at: 'be', wrong: '{f}*{mar}', why: 'You multiplied the fixed cost by the unit margin.', fix: 'You want to know how often the margin fits into the fixed cost, so divide.' },
        { id: 'be-m6', at: 'be', wrong: '({f}-{v})/{p}', why: 'You took the materials of one guest off the fixed cost.', fix: 'Every guest has materials. Take them off the price of the ticket.' },
        { id: 'prof-m1', at: 'prof', wrong: '{p}*{q}', why: 'This is the revenue. No cost is taken off yet.', fix: 'Subtract the materials of all guests and the hall and teacher.' },
        { id: 'prof-m2', at: 'prof', wrong: '{p}*{q}-{f}', why: 'You left out the materials for the guests.', fix: 'Use the unit margin (price minus materials) for every ticket.' },
        { id: 'prof-m3', at: 'prof', wrong: '{p}*{q}-{v}-{f}', why: 'You took off the materials for one guest only.', fix: 'Every guest needs materials. Multiply them by the planned tickets too.' },
        { id: 'prof-m4', at: 'prof', wrong: '{mar}*{q}-{v}*{q}-{f}', why: 'You took off the materials twice. They are already out of the unit margin.', fix: 'Take the margin times the tickets and subtract only the fixed cost.' },
        { id: 'prof-m5', at: 'prof', wrong: '{f}-{mar}*{q}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Start with the money that comes in and subtract the fixed cost.' },
        { id: 'prof-m6', at: 'prof', wrong: '{mar}*{q}+{f}', why: 'You added the hall and teacher.', fix: 'They are a cost, so subtract them.' },
        { id: 'prof-m7', at: 'prof', wrong: '{mar}*{be}-{f}', why: 'You used the break-even tickets. The profit is always zero there.', fix: 'Use the planned tickets.' },
        { id: 'prof-m8', at: 'prof', wrong: '{p}*({q}-{be})', why: 'You counted the full price for each ticket above break-even.', fix: 'These tickets still have their materials cost. Use the unit margin for them.' },
        { id: 'safe-m1', at: 'safe', wrong: '{prof}/({p}*{q})', why: 'This is the profit as a share of the revenue. It does not say how far the sales can fall.', fix: 'Take the planned tickets minus the break-even tickets, and divide by the planned tickets.' },
        { id: 'safe-m2', at: 'safe', wrong: '{prof}/{f}', why: 'This is the profit as a share of the fixed cost.', fix: 'Compare tickets with tickets: planned minus break-even, divided by planned.' },
        { id: 'safe-m3', at: 'safe', wrong: '{q}/{be}', why: 'You divided the plan by break-even.', fix: 'Take the difference between the two, and divide it by the planned tickets.' },
        { id: 'safe-m4', at: 'safe', wrong: '({be}-{q})/{q}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the planned tickets minus the break-even tickets.' },
        { id: 'safe-m5', at: 'safe', wrong: '{mar}/{p}', why: 'This is the unit margin as a share of the price.', fix: 'The question is about tickets: planned minus break-even, divided by planned.' },
        // round 5
        { id: 'be-copyplan', at: 'be', wrong: '({f}+{prof})/{mar}', why: 'You added the profit of the plan to the fixed cost. This only gives back the planned tickets. At break-even the profit is zero.', fix: 'Divide only the fixed cost by the unit margin.' },
        { id: 'prof-share', at: 'prof', wrong: '{mar}*{q}-{f}/{q}', why: 'You took off the share of the hall and teacher of only one ticket.', fix: 'All tickets are in the margin, so subtract the full fixed cost once.' },
        { id: 'prof-perguest', at: 'prof', wrong: '{mar}-{f}/{q}', why: 'This is the profit on one ticket. The question asks for the whole plan.', fix: 'Take the unit margin times all planned tickets, then subtract the fixed cost.' },
        { id: 'safe-money', at: 'safe', wrong: '{prof}/({mar}*{q}+{f})', why: 'You divided the profit by margin and cost added together. The question asks how many tickets of the plan you can lose.', fix: 'Take planned minus break-even tickets, and divide by the planned tickets.' },
        { id: 'safe-one', at: 'safe', wrong: '({q}-{be}-1)/{q}', why: 'You took off one ticket too many. The distance from the plan to break-even is just planned minus break-even tickets.', fix: 'Leave out the extra 1.' },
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
      also: (at) => `<b>The same with Goal Seek.</b> First copy the price of today to a free cell, because Goal Seek writes over it. Then open Data &gt; Goal Seek (in Excel: Data &gt; What-If Analysis &gt; Goal Seek). <b>Set cell:</b> ${at.prof}. <b>To value:</b> ${goal}. <b>By changing:</b> ${at.p}. Cell ${at.p} then shows ${s((fc + v * q + goal) / q, 2)}.`,
      more: (at, fill) => { // other layouts (round 7)
        return [
          { alt: { M1: fill('{g}-{prof}'), M2: fill('M1/{q}'), [at.price]: fill('{p}+M2'), [at.up]: fill('M2/{p}') },
            names: { M1: 'Profit that is still missing: target minus profit today', M2: 'Extra money per service: missing profit shared over the services', [at.price]: 'Price needed: price today plus the extra per service', [at.up]: 'Price increase: extra money per service as a share of the price today' },
            lib: [
              { id: 'extra-margin', step: 'M2', wrong: fill('M1/({p}-{v})'), why: 'You divided the missing profit by the unit margin of today. That gives a number of extra services, not an amount per service.', fix: 'Share the missing profit over the services of the month.' },
              { id: 'extra-parts', step: at.up, wrong: fill('M2/{v}'), why: 'You compared the extra money with the parts cost. But the question asks how much the price goes up.', fix: 'Divide the extra money by the price of today.' },
              { id: 'extra-new', step: at.up, wrong: fill('M2/{price}'), why: 'You divided by the new price. A change in percent is always measured from the old number.', fix: 'Divide the extra money by the price of today.' } ] },
          { alt: { M1: fill('{g}-{prof}'), M2: fill('M1/{q}'), [at.price]: fill('{p}+M2') },
            names: { M1: 'Profit that is still missing: target minus profit today', M2: 'Extra money per service: missing profit shared over the services', [at.price]: 'Price needed: price today plus the extra per service' },
            lib: [
              { id: 'whole-target', step: 'M2', wrong: fill('{g}/{q}'), why: 'You shared the whole target profit over the services. A part of it is there already with the price of today.', fix: 'Take only the profit that is still missing: target minus profit today.' },
              { id: 'miss-plus', step: 'M1', wrong: fill('{g}+{prof}'), why: 'You added the profit of today to the target.', fix: 'Subtract it. Only the rest is still missing.' },
              { id: 'miss-sign', step: 'M1', wrong: fill('{prof}-{g}'), why: 'The subtraction is the wrong way round.', fix: 'Take the target minus the profit of today.' },
              { id: 'extra-on-parts', step: at.price, wrong: fill('{v}+M2'), why: 'You added the extra money to the parts cost.', fix: 'Add it to the price of today.' } ] },
          { alt: { M3: fill('({f}+{g})/{q}'), [at.price]: fill('{v}+M3') },
            names: { M3: 'Margin needed per service: shop cost plus target profit, shared over the services', [at.price]: 'Price needed: parts plus the margin needed' },
            lib: [
              { id: 'only-shop', step: 'M3', wrong: fill('{f}/{q}'), why: 'This margin only pays the shop. The target profit is missing.', fix: 'Add the target profit to the shop cost before you divide.' },
              { id: 'only-target', step: 'M3', wrong: fill('{g}/{q}'), why: 'This margin only gives the target profit. The shop cost is missing.', fix: 'Add the shop cost to the target profit before you divide.' },
              { id: 'on-today', step: at.price, wrong: fill('{p}+M3'), why: 'You added the needed margin to the price of today.', fix: 'Add it to the parts cost. The margin is what stays above the parts.' },
              { id: 'from-parts', step: at.up, wrong: fill('{price}/{v}-1'), why: 'You compared the new price with the parts cost.', fix: 'Compare it with the price of today.' } ] },
        ];
      },
      slips: [
        { id: 'need-minf', at: 'need', wrong: '{v}*{q}+{g}-{f}', why: 'You subtracted the shop cost. But the money from the customers must pay the shop too. So the shop cost makes the needed amount larger, not smaller.', fix: 'Add the shop cost to the parts and the target profit.' },
        // round 6
        { id: 'price-z1', at: 'price', wrong: '({f}+{g})/({p}-{v})', why: 'You used the break-even formula. It gives the number of services needed at the price of today. But the number of services stays the same here, and the price is what you look for.', fix: 'Share the shop cost and the target profit over the services. Then add the parts per service.' },
        { id: 'price-z2', at: 'price', wrong: '({f}+{g})/{q}-{v}', why: 'You took the parts off. But the customer must pay them on top of the shop cost and the profit.', fix: 'Add the parts per service.' },
        { id: 'price-z3', at: 'price', wrong: '{p}+({g}-{prof})/({p}-{v})', why: 'You divided the missing profit by the unit margin of today. That gives a number of extra services, not an amount per service.', fix: 'Share the missing profit over the services of the month, then add it to the price of today.' },
        { id: 'up-z4', at: 'up', wrong: '({price}-{p})/{v}', why: 'You compared the increase with the parts cost. But the question asks how much the price goes up.', fix: 'Divide the increase by the price of today.' },
        // more (round 8)
        { id: 'need-n1', at: 'need', wrong: '{f}+{v}*{q}+{g}/12', why: 'You divided the target profit by 12. But the target is already a profit per month, just like the other numbers.', fix: 'Use the full target profit.' },
        { id: 'need-n2', at: 'need', wrong: '{f}+{v}*{q}+{g}*12', why: 'You used the target profit of a whole year. But the services and the shop cost are for one month.', fix: 'Use the target profit once.' },
        { id: 'need-n3', at: 'need', wrong: '{f}/12+{v}*{q}+{g}', why: 'You divided the shop cost by 12. It is already the cost of one month.', fix: 'Use the full shop cost.' },
        { id: 'need-n4', at: 'need', wrong: '{f}*12+{v}*{q}+{g}', why: 'You used the shop cost of a whole year. But the services are for one month.', fix: 'Use the shop cost once.' },
        { id: 'need-n5', at: 'need', wrong: '{g}-{f}-{v}*{q}', why: 'You took the costs off the target profit. But the money that comes in must pay the costs and leave the target on top.', fix: 'Add the costs and the target profit.' },
        { id: 'need-n6', at: 'need', wrong: '{g}', why: 'You counted only the target profit. The customers must also pay the parts and the shop.', fix: 'Add the parts for all services and the shop cost.' },
        { id: 'price-n1', at: 'price', wrong: '({g}-{prof})/{q}', why: 'This is only the extra money needed per service. The price of today is not in it yet.', fix: 'Add it to the price of today.' },
        { id: 'price-n2', at: 'price', wrong: '({f}+{g})/{q}', why: 'This is the margin each service must leave. The customer must also pay the parts.', fix: 'Add the parts per service.' },
        { id: 'price-n3', at: 'price', wrong: '{g}/{q}', why: 'You shared only the target profit over the services. The price must also pay the parts and the shop.', fix: 'Share all costs plus the target over the services.' },
        { id: 'price-n4', at: 'price', wrong: '{g}/{q}+{v}', why: 'Your price pays the parts and the target profit, but not the shop cost.', fix: 'Add the shop cost to the target before you share it over the services.' },
        { id: 'price-n5', at: 'price', wrong: '{p}+({g}-{prof})/{f}', why: 'You divided the missing profit by the shop cost. But the services must bring it in.', fix: 'Divide the missing profit by the number of services.' },
        { id: 'prof-n1', at: 'prof', wrong: '({p}-{v})*{q}-{f}/12', why: 'You divided the shop cost by 12. It is already the cost of one month.', fix: 'Subtract the full shop cost.' },
        { id: 'prof-n2', at: 'prof', wrong: '({p}-{v})*{q}-{f}*12', why: 'You took off the shop cost of a whole year, but the services are for one month.', fix: 'Subtract the shop cost once.' },
        { id: 'prof-n3', at: 'prof', wrong: '({p}+{v})*{q}-{f}', why: 'You added the parts to the price. But the shop pays for them.', fix: 'Take the parts off the price.' },
        { id: 'prof-n4', at: 'prof', wrong: '{v}*{q}+{f}', why: 'This is the total cost of the month. The money from the customers is missing.', fix: 'Take price times services minus these costs.' },
        { id: 'up-n1', at: 'up', wrong: '({p}-{price})/{p}', why: 'You took the new price off the old one, so a rise comes out as a fall.', fix: 'Take new price minus old price, then divide by the old price.' },
        { id: 'up-n2', at: 'up', wrong: '({p}-{price})/{price}', why: 'Two things are turned round: you took the new price off the old one, and you divided by the new price.', fix: 'Take new price minus old price, then divide by the old price.' },
        { id: 'up-n3', at: 'up', wrong: '{p}/{price}', why: 'You divided the old price by the new one. The old price must be the 100%.', fix: 'Divide the new price by the old one and subtract 1.' },
        { id: 'up-n4', at: 'up', wrong: '({price}-{p})/(({price}+{p})/2)', why: 'You divided by the middle of the two prices. The question asks for the rise from the price of today.', fix: 'Divide by the price of today.' },
        { at: 'prof', wrong: '{p}*{q}-{f}', why: 'You left out the parts.', fix: 'Each service costs parts. Use price minus parts as the margin per service.' },
        { at: 'need', wrong: '{f}+{g}', why: 'This leaves out the parts for all services.', fix: 'Add parts × services. The price must pay for them too.' },
        { at: 'need', wrong: '{v}*{q}+{g}', why: 'You left out the monthly shop cost.', fix: 'Add the shop cost to the parts and the target profit.' },
        { at: 'need', wrong: '{f}+{v}*{q}', why: 'You left out the target profit. This money only pays all the costs, so the shop earns nothing: it just breaks even.', fix: 'Add the target profit to the costs. The money that comes in must pay for both.' },
        { at: 'up', wrong: '({price}-{p})/{price}', why: 'You divided by the new price.', fix: 'A change in percent is always measured from the old number. Divide by today’s price.' },
        // more (round 7)
        { id: 'prof-m1', at: 'prof', wrong: '{p}*{q}', why: 'This is the revenue. No cost is taken off yet.', fix: 'Subtract the parts for all services and the shop cost.' },
        { id: 'prof-m2', at: 'prof', wrong: '{p}*{q}-{v}-{f}', why: 'You took off the parts for one service only.', fix: 'Every service needs parts. Multiply them by the number of services.' },
        { id: 'prof-m3', at: 'prof', wrong: '({p}-{v})*{q}', why: 'You forgot the monthly cost of the shop.', fix: 'Subtract it once at the end.' },
        { id: 'prof-m4', at: 'prof', wrong: '{p}-{v}-{f}/{q}', why: 'This is the profit for one service.', fix: 'The question asks for the whole month: margin times services, minus the shop cost.' },
        { id: 'prof-m5', at: 'prof', wrong: '({p}-{v})*{q}+{f}', why: 'You added the shop cost.', fix: 'It is a cost, so subtract it.' },
        { id: 'prof-m6', at: 'prof', wrong: '({p}-{v})*{q}-{f}-{g}', why: 'You took the target profit off too. This is how far you are from the target.', fix: 'The profit today is the margin times services minus the shop cost.' },
        { id: 'prof-m7', at: 'prof', wrong: '({p}-{v}-{f})*{q}', why: 'You took the shop cost off for every single service.', fix: 'It is paid once a month. Multiply the margin by the services first, then subtract it once.' },
        { id: 'need-m1', at: 'need', wrong: '{f}+{v}+{g}', why: 'You counted the parts for one service only.', fix: 'Multiply the parts by the number of services first.' },
        { id: 'need-m2', at: 'need', wrong: '{f}+{v}*{q}+{g}-{prof}', why: 'You took off the profit of today.', fix: 'The money that comes in must pay all costs and leave the full target profit.' },
        { id: 'need-m3', at: 'need', wrong: '{f}+{v}*{q}+{g}+{prof}', why: 'You added the profit of today on top of the target.', fix: 'The target is the whole profit you want. Add only the costs and the target.' },
        { id: 'need-m4', at: 'need', wrong: '{f}+{v}*{q}-{g}', why: 'You subtracted the target profit.', fix: 'More money must come in to leave this profit, so add it.' },
        { id: 'need-m5', at: 'need', wrong: '{f}*{q}+{v}*{q}+{g}', why: 'You multiplied the shop cost by the services too.', fix: 'The shop cost is paid once a month. Only the parts are multiplied.' },
        { id: 'price-m1', at: 'price', wrong: '{p}+{g}/{q}', why: 'You added the whole target profit to the price of today. But the price of today already gives a part of this profit.', fix: 'Add only the profit that is still missing, shared over the services.' },
        { id: 'price-m2', at: 'price', wrong: '{p}*{g}/{prof}', why: 'You scaled the price in the same way as the profit. But the costs do not grow with the price, so a smaller increase is enough.', fix: 'Add up all costs and the target profit, and share them over the services.' },
        { id: 'price-m3', at: 'price', wrong: '{p}*{need}/({f}+{v}*{q})', why: 'You scaled the price of today up with the costs.', fix: 'Take the money that must come in and divide it by the services.' },
        { id: 'price-m4', at: 'price', wrong: '{need}', why: 'This is the money for all services together.', fix: 'Divide it by the number of services to get one price.' },
        { id: 'price-m5', at: 'price', wrong: '{need}/{q}+{v}', why: 'You added the parts again. They are already in the money that must come in.', fix: 'Only divide the money that must come in by the services.' },
        { id: 'price-m6', at: 'price', wrong: '{need}/{v}', why: 'You divided by the parts cost.', fix: 'Share the money over the number of services.' },
        { id: 'up-m1', at: 'up', wrong: '{price}-{p}', why: 'This is the increase in DKK.', fix: 'Divide it by the price of today to get a percentage.' },
        { id: 'up-m2', at: 'up', wrong: '{price}/{p}', why: 'This is the new price as a share of the old one.', fix: 'Subtract 1 to get only the increase.' },
        { id: 'up-m3', at: 'up', wrong: '({g}-{prof})/{prof}', why: 'This is how much the profit must grow, not the price.', fix: 'Compare the new price with the price of today.' },
        { id: 'up-m4', at: 'up', wrong: '(({f}+{g})/{q})/({p}-{v})-1', why: 'This is how much the margin per service must grow, not the price.', fix: 'Divide the new price by the price of today, and subtract 1.' },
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
      // the wrong price of the table stands in a cell of its own (typed or picked by hand): name that cell and not the cost after it
      ways: ({ ai, at, val, text, own, mine }) => { const prices = [c1, c2, c3], C = ['c.1', 'c.2', 'c.3'].map((k) => at[k]), big = ai === 1, need = at.big, right = c3; if (!big) return null; // the order you need has its own slips
        const hit = mine.filter((c) => { const t = text(c), v = val(c); return prices.includes(v) && v !== right && (/^=?[\d.]+$/.test(t) || C.some((k) => t === `=${k}`)) && mine.some((d) => text(d) === `=${c}*${need}` || text(d) === `=${need}*${c}`) && !mine.some((d) => text(d).includes(c) && text(d).includes(at.q)); }); if (hit.length !== 1) return null;
        const c = hit[0], i = prices.indexOf(val(c)), from = [1, b2, b3];
        return [{ cell: c, why: `${/[A-Z]/.test(text(c)) ? 'You took' : 'You typed'} ${val(c)} there. That is the price of the row “from ${n(from[i], 0)} boxes”. But this order is ${n(b3, 0)} boxes. “From ${n(b3, 0)}” means that the price ${right} starts exactly at ${n(b3, 0)} boxes, so this order already gets it.`, fix: 'Take the price of the last row where “order size from” is not above the order. VLOOKUP finds this row for you. The cost cell can stay as it is.', f: `=VLOOKUP(${need},A2:B4,2)` }]; },
      data: [['Order size from', 'Price per box'], [K('t.1', 1), K('c.1', c1)], [K('t.2', b2), K('c.2', c2)], [K('t.3', b3), K('c.3', c3)], ['Boxes needed', K('q', q)], ['Bigger order', K('big', b3)]],
      steps: [
        S('p1', 'Price for the order you need', 'VLOOKUP({q},{t.1}:{c.3},2)', 'VLOOKUP takes the last row that is not above the order', 'money'),
        S('k1', 'Cost of the order you need', '{p1}*{q}', 'price times boxes', 'money'),
        S('p2', 'Price for the bigger order', 'VLOOKUP({big},{t.1}:{c.3},2)', 'now the order reaches the last step', 'money'),
        S('k2', 'Cost of the bigger order', '{p2}*{big}', 'price times boxes', 'money'),
        S('save', 'Saved by ordering more', '{k1}-{k2}', 'first cost minus second cost. Above 0 means that the bigger order is cheaper.', 'money'),
      ],
      check: (v) => Math.abs(v('save')) > 1, // a tie has no best order
      answers: [{ label: `Cost of ${n(q, 0)} boxes`, of: 'k1', kind: 'money' }, { label: `Cost of ${n(b3, 0)} boxes`, of: 'k2', kind: 'money', how: 'Do the same again for the bigger order. It reaches the next price step.' }, { label: 'Saving with the bigger order (minus if it costs more)', of: 'save', kind: 'money', how: 'Cost of the small order minus cost of the big one.' },
        { make: (v) => choose('What should the firm do, if it has no use for the extra boxes but can store them for free?', [['Order the bigger number', v('save') > 0 ? 'More boxes for less money.' : 'The bigger order costs more in total, and the firm has no use for the extra boxes.'], [`Order exactly ${n(q, 0)}`, v('save') > 0 ? 'The bigger order costs less in total, and you even get more boxes.' : 'The lower price per box does not make up for the extra boxes you pay for.']], v('save') > 0 ? 0 : 1, { how: 'Look at the saving. If it is above 0, the bigger order costs less in total, and you even get more boxes. If it is below 0, you pay more for boxes you do not need.' }), kind: 'choice' }],
      more: (at, fill) => [ // the prices read from the table by eye, without VLOOKUP
        { alt: { [at.p1]: fill('{c.2}'), [at.p2]: fill('{c.3}') },
          names: { [at.p1]: 'Price for the order you need: the price in the last row that is not above the order', [at.p2]: 'Price for the bigger order: this order reaches the last step' },
          lib: [] },
      ],
      slips: [
        { id: 'p2-pct', at: 'p2', wrong: '{c.3}/100*{c.2}', why: 'You used the price in the last row as a percentage of the price above it. But the table gives the price of one box in DKK, not a percentage.', fix: 'Use the price of the last row as it is.' },
        { id: 'p1-pct', at: 'p1', wrong: '{c.2}/100*{c.1}', why: 'You used the price in the second row as a percentage of the price above it. But the table gives the price of one box in DKK, not a percentage.', fix: 'Use the price of the second row as it is.' },
        // round 6
        { id: 'k1-z1', at: 'k1', wrong: '{q}*{c.3}', why: 'You used the price of the last row for the order you need. But this order is still too small for that row.', fix: 'Use the price of the last row whose order size is not above your order.' },
        { id: 'p1-z2', at: 'p1', wrong: 'VLOOKUP({q},{t.1}:{c.3},1)', why: 'You read the first column of the table. It holds the order sizes, not the prices.', fix: 'The last number in VLOOKUP must be 2, because the prices stand in the second column.' },
        // round 5
        { id: 'p2-old', at: 'p2', wrong: '{c.2}', why: 'You kept the price of the middle row. But the bigger order reaches the last step of the table.', fix: 'Use the price of the last row.' },
        { id: 'p2-avg', at: 'p2', wrong: 'AVERAGE({c.1}:{c.3})', why: 'You took the average of the three prices. But all boxes of one order get one price.', fix: 'Use the price of the last row.' },
        { id: 'p2-mid', at: 'p2', wrong: '({c.2}+{c.3})/2', why: 'You took the middle of two prices. But all boxes of one order get one price.', fix: 'Use the price of the last row.' },
        { id: 'p2-sum', at: 'p2', wrong: '{c.2}+{c.3}', why: 'You added two prices. Only one of them counts for an order.', fix: 'Use the price of the last row.' },
        { id: 'p2-per', at: 'p2', wrong: '{c.3}/{big}', why: 'You divided the price by the boxes. But the table gives the price of one box already.', fix: 'Use the price of the last row as it is.' },
        { id: 'p1-diff', at: 'p1', wrong: '{c.1}-{c.2}', why: 'This is only the discount of the second row, not the price you pay.', fix: 'Use the price of the last row that is not above your order.' },
        { id: 'p1-step', at: 'p1', wrong: '{t.2}', why: 'You read the first column of the table, the order size. The prices stand in the second column.', fix: 'In VLOOKUP the last number must be 2.' },
        { id: 'p2-step', at: 'p2', wrong: 'VLOOKUP({big},{t.1}:{c.3},1)', why: 'You read the first column of the table, the order size. The prices stand in the second column.', fix: 'In VLOOKUP the last number must be 2.' },
        { id: 'save-extra', at: 'save', wrong: '{k1}-{k2}+({big}-{q})*{p2}', why: 'You added a value for the extra boxes. The question compares only what the firm pays.', fix: 'Take the first cost minus the second cost.' },
        // more (round 8)
        { id: 'k2-n1', at: 'k2', wrong: '{c.2}*{big}', why: 'You used the price of the middle row for the bigger order. But “order size from” means that the lowest price starts exactly at this number of boxes.', fix: 'Use the price of the last row for the bigger order. If this price has a cell of its own, correct it there too.' },
        { id: 'k2-n2', at: 'k2', wrong: '{c.1}*{big}', why: 'You used the first price of the table for the bigger order. But this order is large enough for the lowest price.', fix: 'Use the price of the last row.' },
        { id: 'k2-n3', at: 'k2', wrong: '{c.1}*({t.2}-1)+{c.2}*({t.3}-{t.2})+{c.3}', why: 'You gave each part of the order its own price, like tax bands. Here one price counts for all boxes in the order.', fix: 'Multiply all boxes by the price of the last row.' },
        { id: 'k2-n4', at: 'k2', wrong: '{c.1}*{t.2}+{c.2}*({t.3}-{t.2})', why: 'You gave each part of the order its own price, like tax bands. Here one price counts for all boxes in the order.', fix: 'Multiply all boxes by the price of the last row.' },
        ...[`{c.1}*${b2 - 1}+{c.2}*({q}-${b2 - 1})`, `{c.1}*${b2 - 1}+{c.2}*${q - b2 + 1}`].map((wrong, i) => ({ id: 'k1-parts' + i, at: 'k1', wrong, why: 'You gave each part of the order its own price: the first boxes the high price, the next ones the lower price. But here one price counts for all boxes in the order.', fix: 'Find the price step that the whole order reaches. Then multiply all boxes by this one price.' })),
        ...[`{c.1}*${b2 - 1}+{c.2}*${b3 - b2}+{c.3}*1`, `{c.1}*${b2 - 1}+{c.2}*(${b3 - 1}-${b2 - 1})+{c.3}*({big}-${b3 - 1})`].map((wrong, i) => ({ id: 'k2-parts' + i, at: 'k2', wrong, why: 'You gave each part of the order its own price: the first boxes the high price, the next ones a lower price. But here one price counts for all boxes in the order.', fix: 'The bigger order reaches the last price step. Multiply all its boxes by the lowest price.' })),
        { id: 'k1-n1', at: 'k1', wrong: '{c.1}*{q}', why: 'You used the first price of the table. But the order has already reached the second step.', fix: 'Use the price of the last row that is not above the order.' },
        { id: 'k1-n2', at: 'k1', wrong: '({c.1}+{c.2})/2*{q}', why: 'You took the middle of the first two prices. But there is one price for the whole order.', fix: 'Use the price of the last row that is not above the order.' },
        { id: 'k1-n3', at: 'k1', wrong: '{c.3}*{q}', why: 'You used the lowest price, but the order is just too small for it.', fix: 'Use the price of the row above.' },
        { id: 'save-n1', at: 'save', wrong: '({p1}-{p2})*{q}', why: 'You multiplied the price gap by the boxes the firm needs. This is only what these boxes get cheaper. The bigger order also has extra boxes, and the firm must pay for them too.', fix: 'Compare the two total costs: the cost of the smaller order minus the cost of the bigger order.' },
        { id: 'save-n2', at: 'save', wrong: '({k1}-{k2})/{q}', why: 'You divided by the number of boxes. This is the saving per box, but the question asks for the total.', fix: 'Stop after first cost minus second cost.' },
        { id: 'save-n3', at: 'save', wrong: '({k1}-{k2})/{big}', why: 'You divided by the number of boxes. This is the saving per box, but the question asks for the total.', fix: 'Stop after first cost minus second cost.' },
        { id: 'save-n4', at: 'save', wrong: '({k1}-{k2})/{k2}', why: 'This is the saving as a share of a cost. The question asks for DKK.', fix: 'Stop after first cost minus second cost.' },
        { id: 'save-n5', at: 'save', wrong: '({p1}-{p2})*({big}-{q})', why: 'You gave the discount only to the extra boxes. But the lower price counts for all boxes, and the extra boxes cost money.', fix: 'Compare the two total costs.' },
        { id: 'save-n8', at: 'save', wrong: '{c.1}*{q}-{k2}', why: 'You compared with the first price of the table. But the smaller order already gets the second price.', fix: 'Use the cost of the smaller order that you worked out first.' },
        { id: 'p1-n1', at: 'p1', wrong: '({c.1}+{c.2})/2', why: 'You took the average of the first two prices. But there is one price for the whole order: the one of the step you have reached.', fix: 'Take the price in the last row where “order size from” is not above your order.' },
        { at: 'p1', wrong: '{c.3}', why: 'You used the lowest price, but the order is just below that step.', fix: `The price ${n(c3, 0)} starts at ${n(b3, 0)} boxes. For ${n(q, 0)} boxes use the row above it.` },
        { at: 'p1', wrong: '{c.1}', why: 'You used the first price.', fix: `The order is above ${n(b2, 0)} boxes, so all boxes get the price of the second row.` },
        { at: 'k1', wrong: '{c.1}*({t.2}-1)+{c.2}*({q}-{t.2}+1)', why: 'You used the lower price only for the boxes above the step.', fix: 'Here the lower price counts for all boxes in the order.' },
        { at: 'save', wrong: '{k2}-{k1}', why: 'The size is right, but the sign is the wrong way round.', fix: 'A saving is the old cost minus the new cost.' },
        // more (round 7)
        { id: 'p1-m1', at: 'p1', wrong: '{c.2}-({c.2}-{c.3})*({q}-{t.2})/({t.3}-{t.2})', why: 'You drew a straight line between two price steps. The price does not fall little by little.', fix: 'It stays the same until the order reaches the next step. Take the price of the last row that is not above the order.' },
        { id: 'p1-m2', at: 'p1', wrong: '({c.2}+{c.3})/2', why: 'You took the middle of two prices.', fix: 'Only one price counts: the last row that is not above the order.' },
        { id: 'p1-m3', at: 'p1', wrong: 'AVERAGE({c.1}:{c.3})', why: 'You took the average of the three prices.', fix: 'Only one price counts: the last row that is not above the order.' },
        { id: 'k1-m1', at: 'k1', wrong: '{p1}*{big}', why: 'You used the number of boxes of the bigger order.', fix: 'Multiply this price by the boxes the firm needs.' },
        { id: 'k1-m2', at: 'k1', wrong: '{c.1}*{t.2}+{c.2}*({q}-{t.2})', why: 'You used the lower price only for the boxes above the step.', fix: 'Here the lower price counts for all boxes in the order.' },
        { id: 'k1-m3', at: 'k1', wrong: '{p1}*({big}-{q})', why: 'You paid only for the extra boxes.', fix: 'Multiply the price by all boxes the firm needs.' },
        { id: 'k1-m4', at: 'k1', wrong: '{p1}*{t.2}', why: 'You used the order size where the price step starts.', fix: 'Multiply the price by the boxes the firm needs.' },
        { id: 'p2-m1', at: 'p2', wrong: '{c.1}', why: 'You used the first price.', fix: 'The bigger order reaches the last step, so it gets the lowest price.' },
        { id: 'p2-m2', at: 'p2', wrong: '{c.2}-{c.3}', why: 'This is the difference between two prices.', fix: 'Use the lowest price itself. The bigger order reaches the last step.' },
        { id: 'k2-m1', at: 'k2', wrong: '{k1}+{c.3}*({big}-{q})', why: 'You gave only the extra boxes the lower price.', fix: 'When the order reaches the step, all boxes get the lower price.' },
        { id: 'k2-m2', at: 'k2', wrong: '{p2}*{q}', why: 'You used the right price, but the smaller number of boxes.', fix: 'Multiply it by all boxes of the bigger order.' },
        { id: 'k2-m3', at: 'k2', wrong: '{p2}*({big}-{q})', why: 'You paid only for the extra boxes.', fix: 'Multiply the price by all boxes of the bigger order.' },
        { id: 'k2-m4', at: 'k2', wrong: '{p2}*({big}+{q})', why: 'You added the two orders.', fix: 'The bigger order replaces the smaller one. Use only the bigger number.' },
        { id: 'save-m1', at: 'save', wrong: '{k1}-{k2}-({big}-{q})*{p2}', why: 'You took off the extra boxes twice. They are already in the cost of the bigger order.', fix: 'Take only the cost of the small order minus the cost of the big order.' },
        { id: 'save-m2', at: 'save', wrong: '{k1}+{k2}', why: 'You added the two orders.', fix: 'The firm makes only one of them. Subtract the cost of the big order from the cost of the small one.' },
        { id: 'save-m3', at: 'save', wrong: '{p1}-{p2}', why: 'This is the difference for one box.', fix: 'Compare the total cost of the two orders.' },
        { id: 'save-m4', at: 'save', wrong: '({k1}-{k2})/{k1}', why: 'This is the saving as a share of the cost.', fix: 'The question asks for DKK, so stop after the subtraction.' },
        { id: 'save-m5', at: 'save', wrong: '({p1}-{p2})*{big}', why: 'You compared both prices for the bigger number of boxes.', fix: 'Without the bigger order the firm buys fewer boxes. Take the cost of the small order minus the cost of the big one.' },
        { id: 'save-m6', at: 'save', wrong: '({c.1}-{c.3})*{big}', why: 'You compared with the first price.', fix: 'Compare the two orders: the cost of the small one minus the cost of the big one.' },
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
      answers: [{ label: `Profit at the price ${p0}`, of: 'pr.1', kind: 'money' }, { label: 'Best profit in the table', of: 'best', kind: 'money', how: 'Fill both columns down for all five prices. Then look for the largest profit, by eye or with MAX.' }, { label: 'Best of the five prices', of: 'bp', how: 'Find the row with the largest profit and read its price.' },
        { kind: 'talk', make: (V) => talk('Tell the boss which price to choose, and what could change your advice', ['the price with the highest profit in the table', 'the profit it gives, and how close the next best price comes', 'the rule for the sales is only a guess from old data', 'one thing that could change it: the cost per cover, a competitor, or a price between the five'], `Take ${n(V('bp'), 0)} DKK. It gives the highest profit of the five prices, ${n(V('best'), 0)} DKK a week. The next best price gives ${n([1, 2, 3, 4, 5].map((i) => V(`pr.${i}`)).sort((x, y) => y - x)[1], 0)}. The rule for the sales comes from old data. If customers now react more strongly to the price, a lower price can be better. I would also test a price between two rows.`) }],
      more: (at, fill) => { // other layouts (round 7)
        const R = [1, 2, 3, 4, 5], y = +at['p.1'].slice(1) - 1, col = (c, f) => Object.fromEntries(R.map((i) => [c + (y + i), fill(f(i))])), nm = (c, t) => Object.fromEntries(R.map((i) => [c + (y + i), t.replace('#', i)]));
        const pr = (f) => Object.fromEntries(R.map((i) => [at[`pr.${i}`], fill(f(i, y + i))]));
        return [
          // round 5
          { alt: { ...col('N', (i) => `{$c}*{q.${i}}+{$f}`), ...pr((i, w) => `{p.${i}}*{q.${i}}-N${w}`) },
            names: nm('N', 'Total cost, row #: cost of the covers plus the web shop'),
            lib: [
              { id: 'shop-in-total', step: at['pr.1'], over: pr((i, w) => `{p.${i}}*{q.${i}}-N${w}-{$f}`), why: 'You subtracted the web shop twice. It is already inside your total cost, and then you took it off once more.', fix: 'Take the revenue minus the total cost, and stop there. Correct the other rows in the same way.' },
              { id: 'covers-in-total', step: at['pr.1'], over: pr((i, w) => `({p.${i}}-{$c})*{q.${i}}-N${w}`), why: 'You paid for the covers twice. You took their cost off the price already, and it is in the total cost again.', fix: 'Take the full revenue (price times units) minus the total cost. Correct the other rows in the same way.' } ] },
          { id: 'q-chain', step: at['q.3'], over: Object.fromEntries(R.map((i) => [at[`q.${i}`], fill(i === 1 ? '{$a}-{$b}*{p.1}' : `{q.${i - 1}}-{$b}*{p.${i}}`)])), why: 'From the second row on you started from the units of the row above. So the units lost at the earlier prices are taken off again and again.', fix: 'Every row is its own plan. Start each row from the units at price 0.' },
          ...ps_.flatMap((pp, k) => { const u = (i) => a - b * ps_[i], ds = [...String(u(k))]; return ds.map((_, i) => (i && ds[i] !== ds[i - 1] ? +[...ds.slice(0, i - 1), ds[i], ds[i - 1], ...ds.slice(i + 1)].join('') : 0)).filter(Boolean).map((x) => ({ id: `q-typo${k}-${x}`, step: at[`pr.${k + 1}`], over: { ...Object.fromEntries(ps_.map((_, i) => [at[`q.${i + 1}`], `=${i === k ? x : u(i)}`])), [at[`pr.${k + 1}`]]: fill(`({p.${k + 1}}-{$c})*${x}-{$f}`) }, why: `You typed the units sold as numbers. In the row with the price ${pp} two digits have changed places: ${x} must be ${u(k)}.`, fix: 'Do not type the units. Let the sheet work out the units with the rule from the text: units at price 0 minus units lost per 1 DKK times the price.' })); }),

          { alt: { ...col('M', (i) => `{p.${i}}*{q.${i}}`), ...col('N', (i) => `{$c}*{q.${i}}+{$f}`), ...pr((i, w) => `M${w}-N${w}`) },
            names: { ...nm('M', 'Revenue, row #: price times units'), ...nm('N', 'Total cost, row #: cost of the covers plus the web shop') },
            lib: [
            { id: 'rev-choice', step: at.best, wrong: `=INDEX(${at['pr.1']}:${at['pr.5']},MATCH(MAX(M${y + 1}:M${y + 5}),M${y + 1}:M${y + 5},0))`, why: 'You chose the price with the highest revenue. But a high revenue can also have high costs, so this is not the price with the highest profit.', fix: 'Look for the largest number in the profit column.' },
            { id: 'rev-choice-p', step: at.bp, wrong: `=INDEX(${at['p.1']}:${at['p.5']},MATCH(MAX(M${y + 1}:M${y + 5}),M${y + 1}:M${y + 5},0))`, why: 'You chose the price with the highest revenue. But the covers cost money too, so the highest profit can be at another price.', fix: 'Look for the largest number in the profit column, and read the price in that row.' },
            { id: 'rev-max', step: at.best, wrong: `=MAX(M${y + 1}:M${y + 5})`, why: 'This is the highest revenue. No cost is taken off yet.', fix: 'Take the largest number of the profit column.' },

              { id: 'no-shop', step: 'N' + (y + 2), over: col('N', (i) => `{$c}*{q.${i}}`), why: 'This is only the cost of the covers. The web shop is missing.', fix: 'Add the weekly cost of the web shop in every row.' },
              { id: 'cost-price0', step: 'N' + (y + 2), over: col('N', (i) => '{$c}*{$a}+{$f}'), why: 'You paid for the units at price 0, not for the units of this row.', fix: 'Use the units sold in the same row.' },
              { id: 'one-cover', step: 'N' + (y + 2), over: col('N', (i) => '{$c}+{$f}'), why: 'You counted the cost of only one cover.', fix: 'Multiply the cost per cover by the units sold in the row, then add the web shop.' },
              { id: 'rev-price0', step: 'M' + (y + 2), over: col('M', (i) => `{p.${i}}*{$a}`), why: 'You used the units at price 0 for the revenue.', fix: 'Use the units sold at the price of this row.' } ] },
          { alt: { ...col('M', (i) => `{p.${i}}-{$c}`), ...col('N', (i) => `M${y + i}*{q.${i}}`), ...pr((i, w) => `N${w}-{$f}`) },
            names: { ...nm('M', 'Margin per cover, row #: price minus cost per cover'), ...nm('N', 'Margin on all covers, row #: margin times units') },
            lib: [
              { id: 'margin-plus', step: 'M' + (y + 2), over: col('M', (i) => `{p.${i}}+{$c}`), why: 'You added the cost to the price.', fix: 'The margin is price minus cost.' },
              { id: 'margin-shop', step: 'M' + (y + 2), over: col('M', (i) => `{p.${i}}-{$c}-{$f}`), why: 'You took the whole web shop cost off one cover.', fix: 'The margin per cover is price minus cost per cover. Take the web shop off once at the end.' },
              { id: 'margin-first', step: 'M' + (y + 2), over: col('M', (i) => '{$p.1}-{$c}'), why: 'You used the first price in every row.', fix: 'Use the price of the row itself.' } ] },
        ];
      },
      slips: [
        // round 6
        { id: 'best-z1', at: 'best', wrong: 'MAX({pr})/5', why: 'You divided the best profit by the number of prices. But the firm uses only one of the five prices.', fix: 'Take the largest profit of the table as it is.' },
        // round 5
        { id: 'pr-shop2', at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{q.${i}}-2*{$f}`, why: 'You subtracted the web shop twice. It is paid only once a week.', fix: 'When it is already in your total cost, do not take it off again.' },
        { id: 'pr-covers2', at: 'pr', wrong: (i) => `({p.${i}}-2*{$c})*{q.${i}}-{$f}`, why: 'You paid for the covers twice: once in the margin, and once more in the cost.', fix: 'Take off the cost of the covers only once.' },
        { id: 'best-top3', at: 'best', wrong: 'MAX({pr.1}:{pr.3})', why: 'This is the largest profit of the first three rows only. The last two rows were not looked at, and there the profit is higher.', fix: 'The range must go down to the last price.' },
        { id: 'best-top2', at: 'best', wrong: 'MAX({pr.1}:{pr.2})', why: 'This is the largest profit of the first two rows only. The other rows were not looked at.', fix: 'The range must have all five prices in it.' },
        { id: 'best-low3', at: 'best', wrong: 'MAX({pr.3}:{pr.5})', why: 'This is the largest profit of the last three rows only. The first rows were not looked at, and there the profit is higher.', fix: 'The range must start at the first price.' },
        { id: 'bp-top3', at: 'bp', wrong: 'INDEX({p},MATCH(MAX({pr.1}:{pr.3}),{pr},0))', why: 'This is the best price of the first three rows only. In the last two rows there is a price with a higher profit.', fix: 'Compare the profits of all five prices.' },
        { id: 'bp-profit', at: 'bp', wrong: '{best}+0', why: 'This is the best profit, not the price that gives it.', fix: 'Read the price in the same row.' },
        { id: 'bp-rev', at: 'bp', wrong: 'INDEX({p},MATCH(MAX({q}),{q},0))', why: 'You chose the price where most covers are sold. But at this low price each cover earns little.', fix: 'Choose the price with the largest profit.' },
        // round 3 of the repairs
        { id: 'best-first', at: 'best', wrong: '{pr.1}', why: 'This is the profit in the first row, at the lowest price. The lowest price sells the most covers, but the most covers do not give the highest profit: each cover leaves only a little money.', fix: 'Compare the profits of all five rows and take the largest one.' },
        { id: 'best-last', at: 'best', wrong: '{pr.5}', why: 'This is the profit in the last row, at the highest price. The highest price earns the most on one cover, but it also sells the fewest covers.', fix: 'Compare the profits of all five rows and take the largest one.' },
        // more (round 8)
        { id: 'q-n2', at: 'q', wrong: (i) => `{$a}-{$b}*({p.${i}}-{$c})`, why: 'You multiplied the lost units by the margin (price minus cost). But the customers only see the price.', fix: 'Use the price itself in the rule for the units.' },
        { id: 'q-n3', at: 'q', wrong: (i) => `{$a}-{$b}*({p.${i}}-{$p.1})`, why: 'You counted the lost units from the first price. But the number of units in the question is for a price of 0, so the first price has lost units too.', fix: 'Multiply the units lost per 1 DKK by the whole price of the row, not by the difference to the first price.' },
        { id: 'q-n4', at: 'q', wrong: (i) => `{$a}-{p.${i}}/{$b}`, why: 'You divided the price by the units lost per 1 DKK. But every 1 DKK loses that many units.', fix: 'Multiply the units lost per 1 DKK by the price.' },
        { id: 'q-n5', at: 'q', wrong: (i) => `{$a}-{$b}*{$c}+0*{p.${i}}`, why: 'You used the cost of a cover instead of the price in the rule for the units.', fix: 'Use the price of the row.' },
        { id: 'pr-n1', at: 'pr', wrong: (i) => `{p.${i}}*{q.${i}}-{$f}-{$c}*{$q.1}`, why: 'You paid for the covers of the first row in every row. But at a higher price you buy fewer covers.', fix: 'Use the units of the same row for the cost.' },
        { id: 'pr-n2', at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{$q.1}-{$f}`, why: 'You used the units of the first price in every row. But a higher price sells fewer covers.', fix: 'Use the units of the same row.' },
        { id: 'pr-n3', at: 'pr', wrong: (i) => `({$c}-{p.${i}})*{q.${i}}-{$f}`, why: 'You took the price off the cost, so every cover seems to lose money.', fix: 'Take the cost off the price.' },
        { id: 'pr-n4', at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{q.${i}}-{$f}/7`, why: 'You divided the web shop cost by 7. But the units and the cost are both for a week.', fix: 'Subtract the full cost of the week.' },
        { id: 'pr-n5', at: 'pr', wrong: (i) => `{p.${i}}-{$c}`, why: 'This is the margin on one cover, not the profit of the week.', fix: 'Multiply it by the units sold and subtract the web shop cost.' },
        { id: 'best-n1', at: 'best', wrong: '{pr.3}', why: 'You took the row in the middle of the table. But the best row is the one with the largest profit.', fix: 'Take the largest number in the profit column.' },
        { id: 'best-n2', at: 'best', wrong: 'MAX({q})', why: 'You took the largest number of units, not the largest profit.', fix: 'Look in the profit column.' },
        { id: 'bp-n1', at: 'bp', wrong: 'AVERAGE({p})', why: 'You took the average of the five prices. But the firm needs the one price with the best profit.', fix: 'Find the row with the largest profit and read its price.' },
        { at: 'pr', wrong: (i) => `{p.${i}}*{q.${i}}-{$f}`, why: 'You left out what the covers cost to buy.', fix: 'Use price minus cost per cover as the margin on each one.' },
        { at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{q.${i}}`, why: 'You left out the weekly cost of the web shop.', fix: 'Subtract it once in every row.' },
        { at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{$a}-{$f}`, why: 'You used the same number of units for every price.', fix: 'The units fall when the price goes up. Work them out from the rule in each row.' },
        { at: 'bp', wrong: 'MAX({p})', why: 'You took the highest price.', fix: 'The highest price is not always the best, because fewer people buy. Find the row with the largest profit.' },
        // more (round 7)
        { id: 'q-m1', at: 'q', wrong: (i) => `B${i}-B${i + 1}*{p.${i}}`, why: 'You filled the formula down without $ signs, so the data cells moved down too.', fix: 'Lock the two numbers of the rule with $ signs, so that every row uses the same cells.' },
        { id: 'q-m2', at: 'q', wrong: (i) => `{$a}+{$b}*{p.${i}}`, why: 'You added the lost units.', fix: 'A higher price means fewer buyers, so subtract.' },
        { id: 'q-m3', at: 'q', wrong: (i) => `{$b}*{p.${i}}`, why: 'These are the units you lose at this price, not the units you sell.', fix: 'Take them off the units at price 0.' },
        { id: 'q-m4', at: 'q', wrong: (i) => `({$a}-{$b})*{p.${i}}`, why: 'You subtracted first and multiplied after that.', fix: 'Multiply only the lost units per 1 DKK by the price, and subtract the result from the units at price 0.' },
        { id: 'q-m5', at: 'q', wrong: (i) => `{$a}-{p.${i}}`, why: 'You lost only one unit for each 1 DKK.', fix: 'Multiply the price by the units lost per 1 DKK first.' },
        { id: 'q-m6', at: 'q', wrong: (i) => `{$a}-{$b}`, why: 'You took off the units lost for only 1 DKK. The price of the row is not used.', fix: 'Multiply the units lost per 1 DKK by the price of the row.' },
        { id: 'q-m7', at: 'q', wrong: (i) => `{$a}-{$b}*{$p.1}`, why: 'You used the first price in every row.', fix: 'Each row has its own price. Do not lock this cell with $ signs.' },
        { id: 'q-m8', at: 'q', wrong: (i) => `{$b}*{p.${i}}-{$a}`, why: 'The size is right, but the sign is the wrong way round.', fix: 'Start with the units at price 0 and subtract the lost units.' },
        { id: 'pr-m1', at: 'pr', wrong: (i) => `{p.${i}}*{q.${i}}-{$c}-{$f}`, why: 'You took off the cost of only one cover.', fix: 'Every cover you sell costs this. Use price minus cost per cover, times the units.' },
        { id: 'pr-m2', at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{q.${i}}-{$f}/5`, why: 'You shared the web shop cost over the five prices.', fix: 'The five rows are five different plans. Each plan must pay the full web shop cost of the week.' },
        { id: 'pr-m3', at: 'pr', wrong: (i) => `({p.${i}}-{$c})*{q.${i}}+{$f}`, why: 'You added the web shop cost.', fix: 'It is a cost, so subtract it.' },
        { id: 'pr-m4', at: 'pr', wrong: (i) => `({p.${i}}-{$c}-{$f})*{q.${i}}`, why: 'You took the web shop cost off for every single cover.', fix: 'It is paid once a week. Multiply the margin by the units first, then subtract the web shop once.' },
        { id: 'pr-m5', at: 'pr', wrong: (i) => `{p.${i}}*{q.${i}}`, why: 'This is the revenue. No cost is taken off yet.', fix: 'Take off the cost of the covers and the web shop.' },
        { id: 'pr-m6', at: 'pr', wrong: (i) => `{$c}*{q.${i}}+{$f}`, why: 'This is the total cost, not the profit.', fix: 'Subtract it from the revenue (price times units).' },
        { id: 'pr-m7', at: 'pr', wrong: (i) => `({p.${i}}+{$c})*{q.${i}}-{$f}`, why: 'You added the cost of a cover to the price.', fix: 'The margin is price minus cost.' },
        { id: 'pr-m8', at: 'pr', wrong: (i) => `({p.${i}}-{$c})*({q.${i}}-{$f})`, why: 'You took the web shop cost off the units.', fix: 'It is money, not units. Multiply margin and units first, then subtract the web shop.' },
        { id: 'pr-m9', at: 'pr', wrong: (i) => `({p.${i}}-B${i + 2})*{q.${i}}-B${i + 3}`, why: 'You filled the profit formula down without $ signs, so the cost cells moved down too.', fix: 'Lock the cost per cover and the web shop with $ signs.' },
        { id: 'pr-m10', at: 'pr', wrong: (i) => `{p.${i}}*{q.${i}}-{$c}*{$a}-{$f}`, why: 'You paid for the units at price 0, not for the units you sell at this price.', fix: 'Use the units of the same row for the cost too.' },
        { id: 'best-m1', at: 'best', wrong: 'SUM({pr})', why: 'You added the profits of the five prices. The firm can only choose one price.', fix: 'Take the largest of the five profits.' },
        { id: 'best-m2', at: 'best', wrong: 'AVERAGE({pr})', why: 'You took the average of the five profits.', fix: 'Take the largest one. The firm chooses the best price.' },
        { id: 'best-m3', at: 'best', wrong: 'MIN({pr})', why: 'You took the smallest profit.', fix: 'Take the largest one with MAX.' },
        { id: 'best-m4', at: 'best', wrong: '{pr.5}', why: 'You took the profit at the highest price.', fix: 'The highest price is not always the best one. Look for the largest profit in the column.' },
        { id: 'best-m5', at: 'best', wrong: '{pr.1}', why: 'You took the profit at the first price, where most covers are sold.', fix: 'Look for the largest profit in the whole column.' },
        { id: 'bp-m1', at: 'bp', wrong: 'MATCH({best},{pr},0)', why: 'This is the place of the best profit in the list, not the price.', fix: 'Use INDEX to read the price in that row.' },
        { id: 'bp-m2', at: 'bp', wrong: 'MIN({p})', why: 'You took the lowest price, where most covers are sold.', fix: 'Selling most is not the goal. Find the row with the largest profit.' },
        { id: 'bp-m3', at: 'bp', wrong: 'INDEX({q},MATCH({best},{pr},0))', why: 'You read the units in the best row, not the price.', fix: 'Take the number from the price column in the same row.' },
      ],
      meaning: (v) => `At a low price you sell a lot but earn little on each one. At a high price it is the other way round. In this table ${s(v('bp'), 0)} DKK is the best balance, so choose that price. It gives ${n(v('best'), 0)} DKK a week.${v('pr.1') < 0 ? ` At ${p0} DKK the profit is negative: the firm loses money.` : ''}`,
    };
  },
};

// from a text to a model: which number has which role?
const textModel = {
  id: 'text-to-model', title: 'From a text to a model', ch: 'Models',
  gen(r) {
    const f = firm(r), bikes = r.step(20, 60, 5), days = r.step(18, 26, 1), rent = r.step(12, 30, 2) * 1000, fix = r.step(15, 45, 5), price = r.step(90, 190, 10), used = r.step(0.4, 0.8, 0.05), km = r.step(12, 40, 2), year = r.step(2009, 2021, 1);
    return {
      text: `<p>${f} rents out bikes in a harbour town. The firm started in ${year}. It has ${bikes} bikes and is open ${days} days a month. The shop and the staff cost ${n(rent, 0)} DKK a month. After each rental a bike needs cleaning and small repairs for ${fix} DKK. A guest rides ${km} km on average. The owner thinks about a price of ${price} DKK for one day. At this price ${p(used, 0)} of the bikes are rented on a normal day.</p><p>The owner asks: “What will I earn in a month?” Turn the text into a model.</p>`,
      how: 'Go through the text number by number. Ask for each one: does it change the profit? Is it given, or can the owner choose it? Then build the profit in small steps: rentals first, then money in, then money out.',
      vars: `Rentals in a month = bikes × days × share rented · price = ${price} · cost per rental = ${fix} · fixed cost = ${n(rent, 0)}`,
      data: [['Bikes', K('b', bikes)], ['Open days a month', K('d', days)], ['Shop and staff', K('f', rent)], ['Cleaning and repairs', K('c', fix)], ['Kilometres per guest', K('km', km)], ['Price per day', K('p', price)], ['Share of bikes rented', K('u', used)]],
      steps: [
        S('r', 'Rentals in a month', '{b}*{d}*{u}', 'all bikes on all open days, times the share that is rented', 'num'),
        S('rev', 'Revenue', '{r}*{p}', 'rentals times price', 'money'),
        S('cost', 'Total cost', '{f}+{c}*{r}', 'shop and staff once, plus cleaning for every rental', 'money'),
        S('prof', 'Profit', '{rev}-{cost}', 'money in minus money out', 'money'),
      ],
      check: (v) => v('prof') > 1000,
      answers: [
        pick(r, 'Which number is the decision?', [[`The price of ${price} DKK`, 'The owner can choose it.'], [`The ${bikes} bikes`, 'The firm has them already. In this question the number is given: an input.'], [`The ${p(used, 0)} of the bikes that are rented`, 'The guests decide this. It is a guess, so it is an input.'], [`The ${n(rent, 0)} DKK for shop and staff`, 'This cost is given. It is an input.']], { how: 'A decision is a number that the owner can choose.' }),
        pick(r, 'Which number does the model not need?', [[`The ${km} km that a guest rides`, 'It does not change the money in or the money out here.'], [`The ${days} open days`, 'Without the days you cannot count the rentals of a month.'], [`The ${fix} DKK for cleaning and repairs`, 'It is paid for every rental, so it changes the profit.'], [`The ${bikes} bikes`, 'They are needed to count the rentals.']], { how: 'Change the number in your head. Does the profit change too? If not, leave it out.' }),
        { label: 'Rentals in a month', of: 'r' },
        { label: 'Profit in a month', of: 'prof', kind: 'money', how: 'Money in is rentals times price. Money out has two parts: shop and staff once, and cleaning for every rental.' },
        pick(r, 'Which word fits the profit in this model?', [['Output', 'It is the result that the owner asks for.'], ['Input', 'An input is typed. The profit is worked out by a formula.'], ['Decision', 'The owner chooses the price. The profit follows from it.'], ['Fixed cost', 'That is the shop and the staff.']], { how: 'Three words: input (given or guessed), decision (you choose it), output (the result).' }),
      ],
      slips: [
        { at: 'r', wrong: '{b}*{d}', why: 'You counted every bike on every day. But only a part of them is rented.', fix: 'Multiply by the share of bikes that is rented.' },
        { at: 'r', wrong: '{b}*{u}', why: 'These are the rentals of one day.', fix: 'Multiply by the open days of the month.' },
        { at: 'r', wrong: '{b}*{d}*(1-{u})', why: 'You counted the bikes that stay in the shop.', fix: 'Use the share that is rented, not the rest.' },
        { id: 'cost-once', at: 'cost', wrong: '{f}+{c}', why: 'You counted the cleaning only once. It comes after every rental.', fix: 'Multiply the cleaning by the rentals of the month.' },
        { id: 'cost-day', at: 'cost', wrong: '{f}*{d}+{c}*{r}', why: 'You multiplied the shop and staff by the days. But the cost is for the whole month already.', fix: 'Count the shop and staff once.' },
        { id: 'cost-nof', at: 'cost', wrong: '{c}*{r}', why: 'The shop and the staff are missing.', fix: 'Add them once.' },
        { id: 'cost-km', at: 'cost', wrong: '{f}+{c}*{r}*{km}', why: 'You used the kilometres. They do not change the cost here.', fix: 'The cleaning is paid for each rental, not for each kilometre.' },
        { id: 'prof-nov', at: 'prof', wrong: '{rev}-{f}', why: 'The cleaning and repairs are missing.', fix: 'Take off both costs: shop and staff, and the cleaning of all rentals.' },
        { id: 'prof-novf', at: 'prof', wrong: '{rev}-{c}*{r}', why: 'The shop and the staff are missing.', fix: 'Take off both costs.' },
      ],
      meaning: (V, F) => `The price is the decision, the profit is the output, and the other numbers are inputs. The kilometres are not needed. With ${n(V('r'), 0)} rentals the month brings ${F.money(V('prof'))} DKK. The share of rented bikes is a guess, so try a lower one too.`,
    };
  },
};

const bank = [
  ['What is an input in a model?', [['A typed number that you know or guess', 'Right. Everything else is built on the inputs.'], ['The final result, such as the profit', 'That is an output.'], ['A formula that uses other cells', 'Formulas are calculations. An input is typed.'], ['A cell with a colour', 'Colours help the reader, but they do not make an input.']]],
  ['Why should the price stand in its own cell, and not inside many formulas?', [['One change then updates the whole model', 'And nobody has to hunt for hidden numbers.'], ['Excel cannot calculate with typed numbers', 'It can, but the model is hard to change and check.'], ['It makes the file smaller', 'The size does not matter here.'], ['Formulas may only hold cell names', 'There is no such rule. It is just a good habit.']]],
  ['A firm sells one more unit. By how much does the profit change?', [['By the unit margin', 'Price minus variable cost. The fixed cost is already there.'], ['By the full price', 'The unit also costs something to make.'], ['By the average profit per unit', 'The average has the fixed cost in it, and that does not change.'], ['It does not change', 'It does, as long as price and variable cost differ.']]],
  ['The rent goes up. What happens to the break-even number of units?', [['It goes up', 'There is more fixed cost to pay with the same unit margin.'], ['It goes down', 'More cost can never make break-even easier.'], ['It stays the same', 'Rent is a fixed cost, and fixed cost is in the formula.'], ['It doubles', 'It rises, but only as much as the fixed cost does.']]],
  ['What does Goal Seek do?', [['It finds the input for a result you want', 'It works backwards through your model.'], ['It finds the largest possible profit', 'That is a job for Solver.'], ['It draws a chart of the model', 'No, it only changes one number.'], ['It checks your formulas for mistakes', 'No. If the model is wrong, Goal Seek gives a wrong answer too.']]],
  ['You fill the formula =A2*B1 down one row, and it turns into =A3*B2. But B1 is the price for all rows. What do you write instead?', [['=A2*$B$1', 'The $ signs lock the cell while you fill down.'], ['=A2*B1*1', 'B1 would still move.'], ['=$A$2*B1', 'This locks the wrong cell.'], ['=A2+B1', 'That changes the calculation, not the cell.']]],
  ['Break-even is 212.3 meals. How many meals must the kitchen sell?', [['213', 'You cannot sell a part of a meal. With 212 there is still a small loss.'], ['212', 'Then the fixed cost is not quite paid.'], ['212.3', 'Nobody buys 0.3 of a meal.'], ['220, to be on the safe side', 'Safe, but the smallest number that pays all costs is 213.']]],
  ['In Goal Seek, what goes in the box “Set cell”?', [['The cell with the profit formula', 'This cell must reach the value you want.'], ['The cell with the price', 'That one goes in “By changing cell”.'], ['The profit you want, typed as a number', 'That goes in “To value”.'], ['An empty cell for the result', 'Goal Seek writes its result over the input cell.']]],
  ['=VLOOKUP(580,A2:B5,2,FALSE) shows #N/A. Why?', [['With FALSE it looks for exactly 580', 'Leave the last part out, or write TRUE. Then it takes the last row that is not above 580.'], ['The table needs more than two columns', 'Two columns are enough: quantity and price.'], ['580 must stand in the second column', 'It looks in the first column.'], ['VLOOKUP only works with text', 'It works with numbers too.']]],
  ['Sales are 400 and break-even is 300. What is the safety margin?', [['25%', '(400 − 300) ÷ 400. Sales can fall by a quarter.'], ['33%', 'You divided by break-even. Divide by the planned sales.'], ['75%', 'This is break-even as a share of the plan.'], ['100 units', 'That is the distance. The margin is a share of the plan.']]],
  ['Which of these is a decision in a model for a café?', [['The price of a coffee', 'The café can choose it.'], ['The rent in the contract with the owner', 'This is an input. It is given.'], ['The weather', 'Nobody can choose it. It is uncertain.'], ['The profit', 'This is an output.']]],
];

export default topic(1, 'Spreadsheet models: from question to answer', 'Inputs, decisions, outputs · break-even · what-if', recap, [profitModel, textModel, breakEven, targetPrice, discount, whatIf, quiz('quiz-models', 'Quick quiz: models', bank)]);
