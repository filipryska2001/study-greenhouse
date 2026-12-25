// Topic 6: how much to order. Newsvendor and simple inventory models.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, oral, topic, chart, firm } from '../kit.js';

const cost = (k) => Array.from({ length: 40 }, (_, i) => { const q = 20 + i * 12; return [q, k === 'o' ? 20000 / q : k === 'h' ? q / 2 : 20000 / q + q / 2]; }).filter((q) => q[1] < 520);
const recap = `
<h3>The newsvendor problem</h3>
<div class="formulas">
  <div>A shop must order <b>before</b> it knows the demand, and it can only order <b>once</b>: newspapers, Christmas trees, summer clothes, fresh bread. Order too few and you lose sales. Order too many and you are left with things nobody wants.</div>
  <div class="fx">Cost of one too few: Cu = price − cost (what you earn on one piece, also called the <b>margin</b>)</div>
  <div class="fx">Cost of one too many: Co = cost − what you get for a leftover</div>
  <div>The u stands for “under” (too few) and the o for “over” (too many).</div>
  <div class="fx">Critical ratio = Cu ÷ (Cu + Co)</div>
  <div>Order the amount where <b>P(demand ≤ order) = critical ratio</b>. P means chance. So the ratio is the chance of having enough that you should aim for.</div>
  <div>Why? Add one more piece as long as it brings more than it costs on average. It brings Cu if somebody buys it, and it costs Co if nobody does. The two are in balance exactly at this ratio. With a high margin the ratio is high, so you order a lot. With a low margin you order little.</div>
</div>
<h3>In Excel</h3>
<div class="formulas">
  <div><b>Normal demand:</b> <code>=NORM.INV(ratio, mean, sd)</code>. Normal demand means a bell curve: demands near the mean come often, very low or very high ones are rare. sd is the standard deviation: how far the demand normally is from the mean. The answer is seldom a whole number. In real life you round it to the nearest whole piece.</div>
  <div><b>Demand from a list:</b> add up the probabilities from the smallest demand. Take the first demand where the sum <b>reaches</b> the ratio.</div>
  <div>Example: price 50, cost 20, leftover 5. Cu = 30, Co = 15. Ratio = 30 ÷ 45 = 0.667. With mean 100 and sd 20: =NORM.INV(0.667,100,20) = 108.6, so about <b>109</b>. You order more than the average, because one too few (30) costs more than one too many (15). If both cost the same, the ratio is 0.5 and you order exactly the average.</div>
</div>
<h3>What does an order earn?</h3>
<div class="formulas">
  <div>You cannot sell more than you have, and not more than people want. So the pieces you sell are the <b>smaller</b> of the two numbers.</div>
  <div class="fx">Sold: =MIN(demand, order)</div>
  <div class="fx">Leftovers: =MAX(order − demand, 0)</div>
  <div class="fx">Profit = price × sold + leftover value × leftovers − cost × order</div>
  <div>You pay for the whole order, also for what nobody buys. Example: order 109, demand 90, price 50, cost 20, leftover 5. Profit = 50 × 90 + 5 × 19 − 20 × 109 = <b>2,415</b>.</div>
  <div>Do this for every possible demand in its own row. Then take the average. With probabilities: <code>=SUMPRODUCT(probabilities,profits)</code>. With simulated days: <code>=AVERAGE(profits)</code>.</div>
  <div><b>Test many orders at once:</b> put the days in the rows and the orders in the top row. Write one formula with <code>$A8</code> for the demand and <code>B$7</code> for the order, and fill it to the right and down. The best order has the highest average.</div>
</div>
<h3>Goods you sell all year: EOQ</h3>
<div class="formulas">
  <div>If you order often, you pay for many deliveries. If you order seldom, the store is full and that costs money too (rent, insurance, money that is tied up). This is the <b>holding cost</b>. The <b>economic order quantity</b> is the best balance.</div>
  <div class="fx">EOQ = √( 2 × yearly demand × cost per order ÷ yearly holding cost per unit )</div>
  <div class="fx">Cost per year = orders per year × cost per order + EOQ ÷ 2 × holding cost per unit</div>
  <div>Why ÷ 2? After a delivery the store holds a full order. Then the stock falls evenly down to 0. So on average half an order is in the store.</div>
  <div>The demand is under the root. So with four times the demand, you order only twice as much (√4 = 2).</div>
</div>
${chart({ series: [{ pts: cost('t'), c: 'clay', name: 'total', at: 30, dy: -8 }, { pts: cost('o'), c: 'thin', name: 'deliveries', at: 32, dy: -6 }, { pts: cost('h'), c: 'thin', name: 'holding', at: 32, dy: 20, dx: 6 }], marks: [[200, 200, 'EOQ', 0, 20, 'middle']], x: 'units per order', y: 'cost per year' })}
<h3>When to order: the reorder point</h3>
<div class="formulas">
  <div>The new goods need some days to arrive (the <b>lead time</b>). During these days you go on selling, and some days are busier than normal. The <b>safety stock</b> is extra stock for this. Order when the stock falls to:</div>
  <div class="fx">Reorder point = demand during the lead time + safety stock</div>
  <div class="fx">Safety stock = z × sd per day × √(lead time)</div>
  <div>z comes from how often you want to be safe: <code>=NORM.S.INV(0.95)</code> = 1.645 for 95%. It says how many standard deviations of extra stock you need. For 99% it is 2.326, so more safety costs more stock.</div>
</div>
<p class="tip">Never add up standard deviations over days. The spread grows with the <b>square root</b> of the number of days, because good and bad days partly even out.</p>`;

const listNV = {
  id: 'newsvendor-list', title: 'Order once: how many Christmas trees?', ch: 'Newsvendor',
  gen(r) {
    const f = firm(r), c = r.step(80, 160, 10), pr = c + r.step(20, 260, 20), sv = r.step(0, 40, 10), lo = r.step(100, 300, 20), st = r.pick([20, 40, 50]), D = [0, 1, 2, 3, 4].map((i) => lo + i * st), P = r.shuffle([[0.1, 0.2, 0.35, 0.2, 0.15], [0.15, 0.25, 0.3, 0.2, 0.1], [0.05, 0.25, 0.4, 0.2, 0.1], [0.2, 0.25, 0.25, 0.2, 0.1], [0.1, 0.15, 0.3, 0.25, 0.2]])[0];
    const need = P.findIndex((_, i) => P.slice(0, i + 1).reduce((x, y) => x + y, 0) >= (pr - c) / (pr - sv) - 1e-9), mode = P.indexOf(Math.max(...P)), easy = r.next() < 0.25; // the best order is seldom the most likely demand; the right row and the most likely row, for the slips
    const rowWhy = (k) => `${k === mode + 1 ? 'This is the demand with the highest probability. But the best order also depends on which mistake is more expensive. ' : ''}${k < need + 1 ? 'At this demand the added-up probabilities are still below the critical ratio. So you stop too early in the list.' : 'You went too far down the list. The added-up probabilities reach the critical ratio at a smaller demand already.'}`;
    const rowFix = (k) => (k < need + 1 ? 'Go down the added-up probabilities. Take the first demand where they are at or above the critical ratio, not the last one below it.' : 'Take the first demand where the added-up probabilities are at or above the critical ratio. Check that column too: each number must be larger than the one above, and the last one must be 1. If not, lock the start of the sum with $ signs.');
    const roQ = P.findIndex((_, i) => P.slice(0, i + 1).reduce((x, y) => x + y, 0) >= 1 - (pr - c) / (pr - sv) - 1e-9);
    return {
      text: `<p>${f} sells Christmas trees and can order only once. A tree costs ${c} and sells for ${pr}. After Christmas, a leftover tree brings ${sv ? `only ${sv}` : 'nothing'}. The expected demand:</p>${table(['Trees', ...D], [['Probability', ...P.map(ps)]])}<p>Find the critical ratio and the best number of trees to order. What is the expected profit (the average profit, where likely demands count more) with this order?</p>`,
      how: 'First ask: what does one tree too few cost me, and what does one tree too many cost me? This gives the critical ratio. Then add up the probabilities from the left until the sum reaches the ratio.',
      vars: `Cost = ${c} · price = ${pr} · leftover = ${sv}`,
      // the column of added-up probabilities only repeats the single ones
      ways: ({ ai, V, at, val, text, mine, same, ref }) => { if (ai < 1) return null; const R = [5, 6, 7, 8, 9], L = [...'CDEFGHIJKLMN'].find((k) => R.every((r) => mine.includes(k + r) && same(val(k + r), P[r - 5]) && [`=B${r}`, `=SUM(B${r}:B${r})`, `=SUM(B${r})`].includes(text(k + r)))); if (!L) return null;
        const cr = ref(V('cr'), '', ''), F = mine.find((c) => D.includes(val(c)) && !/[A-Z]\d/.test(text(c))); if (!/^[A-Z]/.test(cr)) return null; const sums = P.map((_, i) => P.slice(0, i + 1).reduce((t, p) => t + p, 0)), i0 = sums.findIndex((t) => t >= V('cr'));
        return [{ cell: `${L}5`, last: `${L}9`, why: `This column must add the probabilities up, but it only repeats column B. ${/SUM/.test(text(`${L}5`)) ? 'The start of the sum has no $ signs, so it moves down with every row and each sum has only one number in it. ' : ''}A single probability says how likely one demand is. You need the chance that the demand is this high or lower.`, fix: `Each row takes the probabilities from the first row down to its own row. The last row must then show 1.`, f: '=SUM($B$5:B5)' },
          ...(F ? [{ cell: F, why: `You typed ${val(F)} by hand. But when the column is added up, the first row at or above ${s(V('cr'), 4)} is the row with ${D[i0]} (its sum is ${s(sums[i0], 4)}).`, fix: 'Look for the first sum that reaches the critical ratio, and take the demand of this row. You can type it, or let Excel find it with this formula.', f: `=INDEX(A5:A9,COUNTIF(${L}5:${L}9,"<"&${cr})+1)` }] : [])]; },
      data: [['Cost of a tree', K('c', c)], ['Price', K('p', pr)], ['Leftover brings', K('v', sv)], ['Demand', 'Probability'], ...D.map((x, i) => [K(`d.${i + 1}`, x), K(`q.${i + 1}`, P[i])])],
      along: 'd',
      steps: [
        S('cu', 'Cost of one too few (Cu)', '{p}-{c}', 'price minus cost: the profit you miss', 'num'), S('co', 'Cost of one too many (Co)', '{c}-{v}', 'cost minus leftover value: what you lose on a leftover', 'num'),
        S('cr', 'Critical ratio', '{cu}/({cu}+{co})', 'the chance of having enough trees that you should aim for', 'p4'),
        B('F', 5, 'Probabilities added up', (i) => `SUM({$q.1}:{q.${i}})`, 'the chance that demand is this high or lower. The $ keeps the start of the list fixed, so each row adds one more probability', 'num'),
        S('Q', 'Best order', 'INDEX({d},COUNTIF({F},"<"&{cr})+1)', 'the first demand where the sum reaches the ratio. COUNTIF counts the sums that are still too low. The + 1 goes to the next demand in the list, and INDEX reads it. You can also find it by looking at the list', 'int'),
        B('g', 5, 'Profit at this demand', (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{$Q}`, 'money from sold trees, plus money from leftovers, minus the cost of all trees bought', 'n2'),
        S('e', 'Expected profit', 'SUMPRODUCT({q},{g})', 'each profit times its probability, added up', 'n2'),
      ],
      check: (v) => { for (let i = 1; i <= 5; i++) if (Math.abs(v(`F.${i}`) - v('cr')) < 0.02) return false; const Q = v('Q'), left = sv * D.reduce((t, d, i) => t + P[i] * Math.max(Q - d, 0), 0) + c * (Q - D.reduce((t, d, i) => t + P[i] * d, 0)); // "leftovers forgotten" and "paid for the demand" must not give the same number
        return v('e') > 0 && Math.abs(left) > 0.02 * v('e') + 1 && (need !== mode || easy); },
      answers: [{ label: 'Critical ratio (3 decimals)', of: 'cr', dp: 3 }, { label: 'Best number of trees', of: 'Q', how: 'Make a column with the added-up probabilities. Go down until the number is at or above the critical ratio. Order that demand.' }, { label: 'Expected profit', of: 'e', kind: 'money', how: 'For each demand: trees sold = the smaller of demand and order. Leftovers = order minus sold. Work out the profit in each row, and average with the probabilities.' }],
      more: (at, fill) => { // other layouts (round 7)
        const R = [1, 2, 3, 4, 5], ro = +String(at['d.1']).replace(/\D/g, ''), put = (c, f) => Object.fromEntries(R.map((i) => [`${c}${ro + i - 1}`, f(i, ro + i - 1)])), dem = (w) => (i) => `${w}, demand ${i}`;
        const g = (f) => Object.fromEntries(R.map((i) => [at[`g.${i}`], f(i, ro + i - 1)]));
        const S = put('M', (i) => fill(`MIN({d.${i}},{$Q})`)), Sn = put('M', dem('Trees sold: the smaller of demand and order'));
        return [
          // round 5
          // the order read from the list by eye and typed
          { alt: { [at.Q]: fill(`{d.${need + 1}}`) }, names: {}, lib: [] },
          { alt: { [at.Q]: `=${D[need]}` }, names: {}, lib: [] },
          // round 5
          // the money from the trees and the cost of the order in cells of their own
          { alt: { P1: fill('{c}*{Q}'), ...g((i) => fill(`{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)-$P$1`)) }, names: { P1: 'Cost of the order: cost of a tree times all trees ordered' },
            lib: [
              { id: 'ord-one', step: 'P1', wrong: fill('{c}+0'), why: 'This is the cost of one tree only.', fix: 'Multiply it by all trees you order.' },
              { id: 'ord-mean', step: 'P1', wrong: fill('{c}*SUMPRODUCT({d},{q})'), why: 'You paid for the average demand. But you pay for every tree you order.', fix: 'Multiply the cost by the order.' } ] },
          ...[{ [at.Q]: fill(`{d.${need + 1}}`) }, {}].map((eye) => ({ alt: { ...eye, ...S, ...put('N', (i, r) => fill(`{$Q}-M${r}`)), ...g((i, r) => fill(`{$p}*M${r}+{$v}*N${r}-{$c}*{$Q}`)) }, names: { ...Sn, ...put('N', dem('Leftover trees: order minus sold')) },
            lib: [
              { id: 'left-neg', step: `N${ro + 4}`, over: put('N', (i) => fill(`{$Q}-{d.${i}}`)), why: 'You took the order minus the demand. When demand is higher, this goes below 0, but there are never fewer than 0 leftovers.', fix: 'Take the order minus the trees sold.' },
              { id: 'left-rev', step: `N${ro}`, over: put('N', (i) => fill(`MAX({d.${i}}-{$Q},0)`)), why: 'You counted the trees that were missing: demand minus order. A leftover is a tree that nobody buys, so it is the other way round.', fix: 'Take the order minus the demand, and never less than 0: MAX(order − demand, 0).' },
              { id: 'sold-d', step: `M${ro + 4}`, over: put('M', (i) => fill(`{d.${i}}+0`)), why: 'You sold more trees than you ordered when demand is high.', fix: 'Trees sold is the smaller of demand and order: use MIN.' },
              { id: 'sold-m', step: `M${need < 4 ? ro + 4 : ro}`, over: put('M', (i) => fill(`MAX({d.${i}},{$Q})`)), why: 'You took the larger of demand and order as the trees sold. But you cannot sell more trees than you have, and not more than people want.', fix: 'Trees sold is the smaller of demand and order: use MIN.' } ] })),
          // the money from sold trees, the money from leftovers and the cost each in a column
          ...[{ [at.Q]: fill(`{d.${need + 1}}`) }, {}].map((eye) => ({ alt: { ...eye, ...S, ...put('N', (i, r) => fill(`{$p}*M${r}+{$v}*({$Q}-M${r})`)), ...put('O', () => fill('{$c}*{$Q}')), ...g((i, r) => `=N${r}-O${r}`) }, names: { ...Sn, ...put('N', dem('Money that comes in: sold trees and leftovers')), ...put('O', dem('Cost of all trees ordered')) },
            lib: [{ id: 'cost-sold', step: `O${ro}`, over: put('O', (i, r) => fill(`{$c}*M${r}`)), why: 'You paid only for the trees you sold. But you pay for the whole order in advance, also for the trees that nobody buys.', fix: 'Multiply the cost of a tree by the order, the same in every row.' }] })),
          { alt: { ...put('O', (i) => fill(`{q.${i}}*{g.${i}}`)), [at.e]: `=SUM(O${ro}:O${ro + 4})` }, names: put('O', dem('Probability times profit')),
            lib: [{ id: 'o-avg', step: at.e, wrong: `=AVERAGE(O${ro}:O${ro + 4})`, why: 'The probabilities already make this an average. You divided by the number of rows on top.', fix: 'Add the rows with SUM.' }] },
        ];
      },
      slips: [
        { id: 'e-avgleft', at: 'e', wrong: '{cu}*{Q}-{co}*({Q}-SUMPRODUCT({d},{q}))', why: 'You used the average demand to work out the leftovers. But the leftovers do not depend on the average. On days with low demand many trees are left, and on days with high demand none, while you cannot sell more than you ordered.', fix: 'Work out the profit for each demand in its own row. Then multiply each profit by its probability and add them up.' },
        { id: 'g-costd', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{d.${i}}`, why: 'The cost in your formula is not the cost of all the trees you ordered. It follows the demand. But you pay for the whole order in advance, also for the trees that nobody buys.', fix: 'Subtract the cost of a tree times the order.' },
        // round 5
        { id: 'co-turn', at: 'co', wrong: '{v}-{c}', why: 'You subtracted the wrong way round.', fix: 'Take cost minus what the leftover brings.' },
        { id: 'co-price', at: 'co', wrong: '{p}', why: 'You used the price. But a leftover costs you what you paid for it, not what you hoped to get.', fix: 'Take cost minus what the leftover brings.' },
        { id: 'co-margin', at: 'co', wrong: '{p}-{c}', why: 'This is the cost of one too few. One tree too many is a different mistake.', fix: 'Take cost minus what the leftover brings.' },
        { id: 'cu-turn', at: 'cu', wrong: '{c}-{p}', why: 'You subtracted the wrong way round.', fix: 'Take price minus cost.' },
        // round 5
        { id: 'g-revonly', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})`, why: 'This is only the money from the trees sold. The cost of the trees is missing, and so is the money from the leftovers.', fix: 'Add what the leftovers bring, and subtract the cost of all trees ordered.' },
        { id: 'e-Q', at: 'e', wrong: 'INDEX({g},MATCH({Q},{d},0))', why: 'This is the profit when the demand is just as high as your order. But the demand can also be lower or higher.', fix: 'Multiply the profit at each demand by its probability, then add all five.' },
        { id: 'e-max', at: 'e', wrong: 'MAX({g})+0', why: 'This is the best profit in the column, on a day when every tree is sold. That is not sure.', fix: 'Multiply the profit at each demand by its probability, then add all five.' },
        // more (round 8)
        sv > 0 && { id: 'cu-cost', at: 'cu', wrong: '{p}-{v}', why: 'You compared the price with what a leftover brings. But with one tree too few you miss a normal sale: you lose the price and save the cost of the tree.', fix: 'Take price minus cost.' },
        { id: 'cu-half', at: 'cu', wrong: '({p}-{c})/{p}', why: 'This is the margin as a share of the price. Here you need it in DKK for one tree.', fix: 'Take price minus cost and stop.' },
        { id: 'cr-diff', at: 'cr', wrong: '({cu}-{co})/{cu}', why: 'You compared the two costs with each other. The ratio asks how large the cost of one too few is as a part of both costs together.', fix: 'Divide the cost of one too few by both costs added.' },
        { id: 'cr-up', at: 'cr', wrong: '({cu}+{co})/{cu}', why: 'You turned the fraction upside down. The result is above 1, but a chance can never be above 1.', fix: 'Put the cost of one too few on top and both costs added below.' },
        sv > 0 && { id: 'cr-cp', at: 'cr', wrong: '{c}/{p}', why: 'You divided the cost by the price. This leaves out what a missed sale costs you and what a leftover brings.', fix: 'Divide the cost of one too few by both costs added.' },
        { id: 'Q-avgup', at: 'Q', wrong: 'ROUND(SUMPRODUCT({d},{q}),0)', why: 'This is the average demand. It does not use the critical ratio, so it does not see which mistake is more expensive.', fix: 'Add up the probabilities and take the first demand where the sum reaches the ratio.' },
        { id: 'g-vneg', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})-{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{$Q}`, why: 'You subtracted the money that the leftover trees bring. But you receive this money.', fix: 'Add leftover trees times their value.' },
        { id: 'g-over', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*({$Q}-{d.${i}})-{$c}*{$Q}`, why: 'When demand is higher than your order, your leftovers go below 0. But there are never fewer than 0 leftover trees.', fix: 'Use MAX(order minus demand, 0) for the leftovers.' },
        { id: 'g-lossonly', at: 'g', wrong: (i) => `-({$p}-{$c})*MAX({d.${i}}-{$Q},0)-({$c}-{$v})*MAX({$Q}-{d.${i}},0)`, why: 'You added up what your mistakes cost: trees too few and trees too many. This is not the profit.', fix: 'Take the money from sold trees and leftovers, minus the cost of all trees.' },
        { id: 'e-allsold', at: 'e', wrong: '{Q}*{cu}', why: 'This is the order times the margin, so the profit when every tree is sold. But when the demand is lower than the order, some trees are left over.', fix: 'Work out the profit for each demand. Then multiply each profit by its probability and add them up.' },
        { id: 'e-allsold2', at: 'e', wrong: `${D[P.findIndex((_, i) => P.slice(0, i + 1).reduce((s, x) => s + x, 0) >= (pr - c) / (pr - sv) - 1e-9)]}*{cu}`, why: 'This is the order times the margin, so the profit when every tree is sold. But when the demand is lower than the order, some trees are left over.', fix: 'Work out the profit for each demand. Then multiply each profit by its probability and add them up.' },
        { id: 'e-avgd', at: 'e', wrong: 'SUMPRODUCT({d},{q})*{cu}', why: 'You multiplied the average demand by the margin. This forgets that you cannot sell more than you ordered, and that leftovers cost money.', fix: 'Work out the profit for each demand. Then multiply each profit by its probability and add them up.' },
        { id: 'e-ratio', at: 'e', wrong: '{cr}*{Q}*{cu}', why: 'You used the critical ratio as the share of trees you sell. But it is only the chance of having enough trees.', fix: 'Work out the profit for each demand. Then multiply each profit by its probability and add them up.' },
        { id: 'e-costonce', at: 'e', wrong: 'SUMPRODUCT({q},{g})-{c}*{Q}', why: 'You subtracted the cost of the trees once more. It is already in the profit at each demand.', fix: 'Only multiply each profit by its probability and add them up.' },
        { id: 'e-mode', at: 'e', wrong: 'INDEX({g},MATCH(MAX({q}),{q},0))', why: 'You took only the profit at the most likely demand. The other demands can happen too.', fix: 'Multiply every profit by its probability and add them up.' },
        { at: 'cr', wrong: '{co}/({cu}+{co})', why: 'Your number is 1 minus the critical ratio: here the cost of one too many (Co) counts on top.', fix: 'The cost of one too few (Cu) goes on top. A high margin must give a high ratio.' },
        { at: 'co', wrong: '{c}', why: 'You forgot that a leftover still brings some money.', fix: 'Cost of one too many = cost − leftover value.' },
        { at: 'cr', wrong: '{cu}/{p}', why: 'This is margin divided by price. It is only right when a leftover brings nothing.', fix: 'Use Cu ÷ (Cu + Co).' },
        { at: 'Q', wrong: 'SUMPRODUCT({d},{q})', why: 'This is the average demand.', fix: 'The best order depends on the critical ratio. Look for it in the added-up probabilities.' },
        { at: 'e', wrong: 'AVERAGE({g})', why: 'You gave all demands the same weight.', fix: 'Use the probabilities as weights: SUMPRODUCT.' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$Q})`, why: 'You counted only the profit on the trees you sell. But you also paid for the trees that are left over, and their cost is missing here.', fix: `Take price times trees sold and subtract the cost of all trees you order.${sv > 0 ? ' Then add what the leftovers bring.' : ''}` },
        // more (round 7)
        { id: 'cu-m1', at: 'cu', wrong: '{p}', why: 'You used the full price and did not take off the cost of the tree. You did not buy the missing tree, so you also save its cost.', fix: 'Take price minus cost. This is the profit you miss.' },
        { id: 'cu-m2', at: 'cu', wrong: '{c}', why: 'You used the cost.', fix: 'One tree too few costs you the profit you miss: price minus cost.' },
        { id: 'cu-m3', at: 'cu', wrong: '{p}+{c}', why: 'You added the cost.', fix: 'You miss price minus cost.' },
        { id: 'cu-m4', at: 'cu', wrong: '{p}-{c}-{v}', why: 'You also subtracted the leftover value.', fix: 'A missing tree is never left over. You only miss price minus cost.' },
        { id: 'co-m1', at: 'co', wrong: '{c}+{v}', why: 'You added what the leftover brings.', fix: 'It makes the loss smaller, so subtract it.' },
        { id: 'co-m2', at: 'co', wrong: '{p}-{v}', why: 'You used the price. But you never paid the price, you paid the cost.', fix: 'Take cost minus leftover value.' },
        { id: 'co-m3', at: 'co', wrong: '{v}', why: 'This is only what the leftover brings.', fix: 'You also paid for the tree: take cost minus leftover value.' },
        { id: 'cr-m1', at: 'cr', wrong: '{cu}/{co}', why: 'You divided one cost by the other.', fix: 'Divide by both costs together.' },
        { id: 'cr-m2', at: 'cr', wrong: '{co}/{cu}', why: 'You divided the wrong costs.', fix: 'The cost of one too few goes on top, both costs together go below the line.' },
        { id: 'cr-m3', at: 'cr', wrong: '{cu}/({cu}-{co})', why: 'You subtracted the two costs below the line.', fix: 'Add them.' },
        { id: 'cr-m4', at: 'cr', wrong: '({p}-{c})/({p}+{c})', why: 'You used price and cost below the line.', fix: 'Below the line goes the cost of one too few plus the cost of one too many.' },
        { id: 'Q-m1', at: 'Q', wrong: '{d.1}+{cr}*({d.5}-{d.1})', why: 'You went a share of the way from the lowest to the highest demand, as if all amounts were equally likely.', fix: 'Use the added-up probabilities. Take the first demand where the sum reaches the ratio.' },
        { id: 'Q-m2', at: 'Q', wrong: '{cr}*{d.5}', why: 'You multiplied the highest demand by the ratio.', fix: 'Take the first demand where the added-up probabilities reach the ratio.' },
        { id: 'Q-m3', at: 'Q', wrong: '{cr}*SUMPRODUCT({d},{q})', why: 'You multiplied the average demand by the ratio.', fix: 'Take the first demand where the added-up probabilities reach the ratio.' },
        { id: 'Q-m4', at: 'Q', wrong: 'INDEX({d},MAX(COUNTIF({F},"<"&{cr}),1))', why: rowWhy(Math.max(need, 1)), fix: rowFix(Math.max(need, 1)) },
        { id: 'Q-m5', at: 'Q', wrong: 'INDEX({d},MIN(COUNTIF({F},"<"&{cr})+2,5))', why: rowWhy(Math.min(need + 2, 5)), fix: rowFix(Math.min(need + 2, 5)) },
        { id: 'Q-m6', at: 'Q', wrong: 'INDEX({d},MATCH(MAX({q}),{q},0))', why: rowWhy(mode + 1), fix: rowFix(mode + 1) },
        { id: 'Q-m7', at: 'Q', wrong: '{d.5}', why: rowWhy(5), fix: rowFix(5) },
        { id: 'Q-m8', at: 'Q', wrong: '{d.1}', why: rowWhy(1), fix: rowFix(1) },
        { id: 'Q-m9', at: 'Q', wrong: '{d.3}', why: rowWhy(3), fix: rowFix(3) },
        ...([1, 3, 5, mode + 1, need, need + 2].includes(roQ + 1) ? [] : [{ id: 'Q-m10', at: 'Q', wrong: 'INDEX({d},COUNTIF({F},"<"&(1-{cr}))+1)', why: 'You used 1 minus the ratio.', fix: 'Use the ratio itself.' }]),
        { id: 'g-m1', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})-{$c}*{$Q}`, why: 'You left out what the leftover trees bring.', fix: 'Add leftover trees times their value.' },
        { id: 'g-m2', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})-({$c}-{$v})*MAX({$Q}-{d.${i}},0)-{$c}*{$Q}`, why: 'You counted the leftover trees twice. They are already paid in the cost of the order.', fix: 'Add what the leftovers bring. Then subtract the cost of all trees once.' },
        { id: 'g-m3', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$Q})-{$c}*MAX({$Q}-{d.${i}},0)`, why: 'You left out what the leftover trees bring.', fix: 'A leftover costs you only its cost minus its value.' },
        { id: 'g-m4', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)`, why: 'You did not pay for the leftover trees.', fix: 'Subtract the cost of all trees you order.' },
        { id: 'g-m5', at: 'g', wrong: (i) => `{$p}*{d.${i}}+{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{$Q}`, why: 'You sold more trees than you ordered when demand is high.', fix: 'Trees sold is the smaller of demand and order.' },
        { id: 'g-m6', at: 'g', wrong: (i) => `{$p}*{$Q}-{$c}*{$Q}`, why: 'You sold every tree at every demand.', fix: 'Trees sold is the smaller of demand and order.' },
        { id: 'g-m7', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{$Q}-({$p}-{$c})*MAX({d.${i}}-{$Q},0)`, why: 'You also subtracted the sales you missed. They are already gone, because you count only trees sold.', fix: 'Leave this part out.' },
        { id: 'g-m8', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)`, why: 'You forgot the cost of the trees.', fix: 'Subtract the cost of all trees you order.' },
        { id: 'g-m9', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{d.${i}}`, why: 'You paid for the demand.', fix: 'You pay for the trees you order.' },
        { id: 'e-m1', at: 'e', wrong: 'SUM({g})', why: 'You added the profits without the probabilities.', fix: 'Multiply each profit by its probability first.' },
        { id: 'e-m3', at: 'e', wrong: '{p}*MIN(SUMPRODUCT({d},{q}),{Q})+{v}*MAX({Q}-SUMPRODUCT({d},{q}),0)-{c}*{Q}', why: 'You put the average demand into the profit formula once.', fix: 'Work out the profit for each demand first, and average after that.' },
        { id: 'e-m4', at: 'e', wrong: 'SUMPRODUCT({F},{g})', why: 'You used the added-up probabilities as weights.', fix: 'Use the probability of each demand itself.' },
      ].filter((x) => sv > 0 || !(x.at === 'co' || x.wrong === '{cu}/{p}')),
      meaning: (v) => { const i = D.indexOf(v('Q')) + 1, F = v(`F.${i}`); return `The firm should order ${n(v('Q'), 0)} trees. The expected profit is then ${n(v('e'), 0)}. The ratio asks for a chance of ${p(v('cr'), 1)} of having enough trees. ${i > 1 ? `With ${n(D[i - 2], 0)} trees the chance is only ${p(v(`F.${i - 1}`), 0)}, which is too low. ` : ''}With ${n(v('Q'), 0)} trees it is ${p(F, 0)}, so the ratio is reached. ${F > 0.999 ? 'This is enough for every demand in the list.' : `In the other ${p(1 - F, 0)} of the cases the firm runs out of trees. That is fine, because even more trees would cost more than they bring.`}`; },
    };
  },
};

const normNV = {
  id: 'newsvendor-normal', title: 'Order once with normal demand', ch: 'Newsvendor',
  gen(r) {
    const f = firm(r), c = r.step(100, 300, 20), pr = c + r.step(80, 500, 20), sv = Math.round(c * r.step(0.2, 0.7, 0.1) / 10) * 10, mu = r.step(400, 2000, 100), sd = Math.round(mu * r.step(0.15, 0.35, 0.05) / 10) * 10;
    return {
      text: `<p>${f} orders winter jackets in May for the whole season. A jacket costs ${c} and sells for ${pr}. In January the leftovers go for ${sv}. The demand is normal with a mean of ${n(mu, 0)} and a standard deviation of ${sd}.</p><p>What does one jacket too few cost? And one too many? How many jackets should the firm order? What would it order if leftovers brought 0? (Do not round your answers. Type at least 2 decimals.)</p>`,
      how: 'Find the two costs first. Their ratio tells you how sure you want to be that everybody gets a jacket: ratio = cost of one too few ÷ (both costs added). Then NORM.INV turns this chance into a number of jackets.',
      vars: `Cost = ${c} · price = ${pr} · leftover = ${sv} · mean = ${n(mu, 0)} · sd = ${sd}`,
      data: [['Cost', K('c', c)], ['Price', K('p', pr)], ['Leftover brings', K('v', sv)], ['Mean demand', K('m', mu)], ['Standard deviation', K('s', sd)]],
      steps: [
        S('cu', 'Cost of one too few (Cu)', '{p}-{c}', 'price minus cost: the profit you miss', 'num'), S('co', 'Cost of one too many (Co)', '{c}-{v}', 'cost minus leftover value: the loss on a leftover', 'num'),
        S('cr', 'Critical ratio', '{cu}/({cu}+{co})', 'the chance of having enough that you aim for', 'p4'),
        S('Q', 'Best order', 'NORM.INV({cr},{m},{s})', 'the demand with this chance to its left. So with this order, the chance of having enough jackets is equal to the ratio', 'n2'),
        S('cr0', 'Critical ratio if leftovers bring 0', '{cu}/({cu}+{c})', 'now one too many costs the full cost price, because nothing comes back', 'p4'),
        S('Q0', 'Best order if leftovers bring 0', 'NORM.INV({cr0},{m},{s})', 'the same step with the new ratio', 'n2'),
      ],
      check: (v) => Math.abs(v('cr') - 0.5) > 0.03,
      answers: [{ label: 'Cost of one too few', of: 'cu', kind: 'money' }, { label: 'Cost of one too many', of: 'co', kind: 'money' }, { label: 'Best order', of: 'Q', how: 'Critical ratio = cost of one too few ÷ (both costs added). Then use =NORM.INV(ratio, mean, sd).' }, { label: 'Best order if leftovers bring 0', of: 'Q0', how: 'Only the cost of one too many changes. Work out the new ratio and use NORM.INV again.' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          { alt: { M1: fill('NORM.S.INV({cr})'), M2: fill('NORM.S.INV({cr0})'), [at.Q]: fill('{m}+M1*{s}'), [at.Q0]: fill('{m}+M2*{s}') }, names: { M1: 'z: number of standard deviations from the mean', M2: 'z with the new ratio' },
            lib: [
              { id: 'z-dist', step: 'M1', wrong: fill('NORM.S.DIST({cr},TRUE)'), why: 'You used DIST. It turns a value into a chance.', fix: 'You go from a chance to a value. Use NORM.S.INV.' },
              { id: 'z-old', step: 'M2', wrong: fill('NORM.S.INV({cr})'), why: 'You used the first ratio again. But if leftovers bring 0, one jacket too many costs the full cost price.', fix: 'First work out a new ratio: cost of one too few ÷ (cost of one too few + full cost price). Then put it into NORM.S.INV.' } ] },
          { alt: { M3: fill('{cu}+{co}'), M4: fill('{cu}+{c}'), [at.cr]: fill('{cu}/M3'), [at.cr0]: fill('{cu}/M4') }, names: { M3: 'Both costs added: one too few plus one too many', M4: 'Both costs added, if leftovers bring 0' },
            lib: [
              { id: 'b-turn', step: at.cr, wrong: fill('{co}/M3'), why: 'You put the wrong cost on top.', fix: 'The cost of one too few goes on top.' },
              { id: 'b-pc', step: 'M3', wrong: fill('{p}+{c}'), why: 'You added price and cost.', fix: 'Add the cost of one too few and the cost of one too many.' } ] },
        ];
      },
      slips: [
        { id: 'cr0-pc', at: 'cr0', wrong: '{cu}/({p}+{c})', why: 'You added the full price and the cost below the line. But one jacket too few does not cost you the full price. You miss only the profit on it.', fix: 'Below the line go the two costs of a mistake: the cost of one too few, and the full cost of a jacket.' },
        // round 6
        { id: 'Q-z1', at: 'Q', wrong: 'NORM.DIST({cr},{m},{s},TRUE)', why: 'You used NORM.DIST. It turns an amount into a chance. But the ratio is a chance already, and you need the amount.', fix: 'Go the other way: use NORM.INV with the ratio, the mean and the standard deviation.' },
        // round 5
        { id: 'cu-markup', at: 'cu', wrong: '({p}-{c})/{c}', why: 'This is the margin as a share of the cost. Here you need it in DKK.', fix: 'Stop after price minus cost.' },
        // round 5
        { id: 'cr0-left', at: 'cr0', wrong: '{cu}/({cu}+{v})', why: 'You used what a leftover brings as the cost of one too many. But here a leftover brings nothing, so you lose all that you paid for it.', fix: 'The cost of one too many is now the full cost of a jacket.' },
        { id: 'cr0-left2', at: 'cr0', wrong: '{cu}/({cu}+{co}+{c})', why: 'You added the old and the new cost of one too many together. Only the new one counts now.', fix: 'Below the line go the cost of one too few and the full cost of a jacket.' },
        // round 5
        { id: 'Q-plus-s', at: 'Q', wrong: 'NORM.INV({cr},{m},{s})+{s}', why: 'You added one standard deviation on top as extra safety. But the ratio has already decided how much safety is best. More jackets now cost more than they bring.', fix: 'Stop after NORM.INV.' },
        { id: 'Q0-plus-s', at: 'Q0', wrong: 'NORM.INV({cr0},{m},{s})+{s}', why: 'You added one standard deviation on top as extra safety. But the ratio has already decided how much safety is best.', fix: 'Stop after NORM.INV.' },
        { id: 'Q-midcr', at: 'Q', wrong: 'NORM.INV({cu}/{co}/2,{m},{s})', why: 'You divided one cost by the other and halved the result. This is not the chance you should aim for.', fix: 'Critical ratio: cost of one too few, divided by both costs added.' },
        // round 3 of the repairs
        ...[0.9, 0.95, 0.98, 0.99, 0.999, 0.9999].map((t) => ({ id: 'Q0-top' + t, at: 'Q0', wrong: `NORM.INV(${t},{m},{s})`, why: `You used a chance of ${+(t * 100).toFixed(2)}%, as if one jacket too many costs almost nothing. But 0 is what a leftover brings, not what it costs. You still paid the full cost price for it.`, fix: 'Use the full cost price as the cost of one too many. Ratio: cost of one too few ÷ (cost of one too few + full cost price). Then put this ratio into NORM.INV.' })),
        // more (round 8)
        { id: 'cu-share', at: 'cu', wrong: '({p}-{c})/{p}', why: 'This is the margin as a share of the price. Here you need it in DKK for one jacket.', fix: 'Take price minus cost and stop.' },
        { id: 'co-n1', at: 'co', wrong: '{c}+{v}', why: 'You added what a leftover brings. But this money comes back to you, so it makes the mistake cheaper.', fix: 'Take cost minus leftover value.' },
        { id: 'co-n2', at: 'co', wrong: '{p}-{c}-{v}', why: 'You started from the margin. But one jacket too many is never sold at the full price, so the price plays no part.', fix: 'Take cost minus leftover value.' },
        { id: 'cr-up', at: 'cr', wrong: '({cu}+{co})/{cu}', why: 'You turned the fraction upside down. The result is above 1, but a chance can never be above 1.', fix: 'Put the cost of one too few on top and both costs added below.' },
        { id: 'cr-diff', at: 'cr', wrong: '({cu}-{co})/({cu}+{co})', why: 'You put the difference of the two costs on top.', fix: 'Only the cost of one too few goes on top. Both costs added go below.' },
        { id: 'cr-cp', at: 'cr', wrong: '{c}/{p}', why: 'You divided the cost by the price. This leaves out what a missed sale costs you and what a leftover brings.', fix: 'Divide the cost of one too few by both costs added.' },
        { id: 'Q-sqrt', at: 'Q', wrong: 'NORM.INV({cr},{m},SQRT({s}))', why: 'You took the root of the standard deviation. The root is only needed when you have the variance.', fix: 'Use the standard deviation as the question gives it.' },
        { id: 'Q-safe', at: 'Q', wrong: 'NORM.INV(0.95,{m},{s})', why: 'You wanted to be 95% sure, as in many other questions. But here the two costs decide how sure you should be.', fix: 'Put the critical ratio into NORM.INV.' },
        { id: 'Q-half', at: 'Q', wrong: '{m}+({cr}-0.5)*{s}', why: 'You saw rightly that a ratio of 0.5 means the mean. But the distance from the mean does not grow evenly with the ratio. It follows the bell curve.', fix: 'Use NORM.INV with the ratio, the mean and the standard deviation.' },
        { id: 'Q-extra', at: 'Q', wrong: '{m}*(1+{cr})', why: 'You raised the mean by the ratio as a percent. But the ratio is a chance, not an extra.', fix: 'Use NORM.INV with the ratio, the mean and the standard deviation.' },
        { id: 'Q-two', at: 'Q', wrong: 'NORM.INV(1-(1-{cr})/2,{m},{s})', why: 'You split the rest of the chance over two sides, as for a range. But only running out counts here, so there is one side.', fix: 'Put the critical ratio itself into NORM.INV.' },
        { id: 'cr0-both', at: 'cr0', wrong: '({cu}+{v})/({cu}+{v}+{co})', why: 'You added the leftover value to the cost of one too few. But a leftover is a jacket too many. If it brings nothing, one too many becomes more expensive.', fix: 'Keep the cost of one too few. One too many now costs the full cost of a jacket.' },
        { id: 'cr0-twice', at: 'cr0', wrong: '{cu}/({cu}+{c}+{v})', why: 'You added the leftover value to the full cost. If leftovers bring nothing, there is nothing to add: you lose just the cost of the jacket.', fix: 'Use the cost of the jacket as the cost of one too many.' },
        { id: 'cr0-zero', at: 'cr0', wrong: '{cu}/{cu}', why: 'You set the cost of one too many to 0. But 0 is what the leftover brings. You still paid for the jacket.', fix: 'Use the cost of the jacket as the cost of one too many.' },
        { id: 'cr0-minus', at: 'cr0', wrong: '({cu}-{v})/({cu}-{v}+{c})', why: 'You also took the leftover value off the cost of one too few. But a missed sale has nothing to do with leftovers.', fix: 'Keep the cost of one too few. Change only the cost of one too many.' },
        { id: 'Q0-sqrt', at: 'Q0', wrong: 'NORM.INV({cr0},{m},SQRT({s}))', why: 'You took the root of the standard deviation. The root is only needed when you have the variance.', fix: 'Use the standard deviation as the question gives it.' },
        { id: 'Q0-half', at: 'Q0', wrong: '{Q}*{cr0}', why: 'You multiplied the first order by the new ratio. But the ratio is a chance, not a share of the order.', fix: 'Use NORM.INV with the new ratio, the mean and the standard deviation.' },
        { id: 'Q0-diff', at: 'Q0', wrong: '{Q}-({cr}-{cr0})*{s}', why: 'You moved the order by the change of the ratio times the standard deviation. But the ratio is a chance. It does not count standard deviations.', fix: 'Use NORM.INV with the new ratio, the mean and the standard deviation.' },
        { id: 'Q0-m', at: 'Q0', wrong: '{m}', why: 'You went back to the average demand. This is only right when both mistakes cost the same.', fix: 'Use NORM.INV with the new ratio, the mean and the standard deviation.' },
        { at: 'cr', wrong: '{co}/({cu}+{co})', why: 'Your number is 1 minus the critical ratio: here the cost of one too many counts on top.', fix: 'The cost of one too few goes on top.' },
        { at: 'co', wrong: '{c}', why: 'You forgot that a leftover still brings money.', fix: 'One too many costs you: cost − leftover value.' },
        { at: 'co', wrong: '{p}-{v}', why: 'You used the price. But you never paid the price, you paid the cost.', fix: 'One too many costs you: cost − leftover value.' },
        { at: 'cu', wrong: '{p}', why: 'You used the full price.', fix: 'You also save the cost of the jacket you do not have. You only miss the margin: price − cost.' },
        { at: 'Q', wrong: '{cr}*{m}', why: 'You multiplied the mean by the ratio.', fix: 'The ratio is a chance. Turn it into jackets with NORM.INV(ratio, mean, sd).' },
        { at: 'Q', wrong: '{m}', why: 'You ordered the average demand.', fix: 'That is only best when one too few and one too many cost the same.' },
        // more (round 7)
        { id: 'cu-m1', at: 'cu', wrong: '{c}', why: 'You used the cost.', fix: 'One jacket too few costs you the profit you miss: price minus cost.' },
        { id: 'cu-m2', at: 'cu', wrong: '{p}-{c}-{v}', why: 'You also subtracted the leftover value.', fix: 'A missing jacket is never left over. You only miss price minus cost.' },
        { id: 'cu-m3', at: 'cu', wrong: '{p}-{v}', why: 'You subtracted the leftover value from the price.', fix: 'The profit you miss is price minus cost.' },
        { id: 'cu-m4', at: 'cu', wrong: '{c}-{p}', why: 'You subtracted the wrong way round.', fix: 'Take price minus cost.' },
        { id: 'cu-m5', at: 'cu', wrong: '{p}+{c}', why: 'You added the cost.', fix: 'You miss price minus cost.' },
        { id: 'co-m1', at: 'co', wrong: '{v}', why: 'This is only what the leftover brings.', fix: 'You also paid for the jacket: take cost minus leftover value.' },
        { id: 'co-m2', at: 'co', wrong: '{v}-{c}', why: 'You subtracted the wrong way round.', fix: 'Take cost minus leftover value.' },
        { id: 'co-m3', at: 'co', wrong: '{p}-{c}', why: 'This is the cost of one too few.', fix: 'One too many costs you: cost minus leftover value.' },
        { id: 'co-m4', at: 'co', wrong: '{p}', why: 'You used the price. But you never paid the price, you paid the cost.', fix: 'Take cost minus leftover value.' },
        { id: 'cr-m1', at: 'cr', wrong: '{co}/{cu}', why: 'You divided one cost by the other.', fix: 'Put the cost of one too few on top, and both costs together below the line.' },
        { id: 'cr-m2', at: 'cr', wrong: '{cu}/{co}', why: 'You divided one cost by the other.', fix: 'Below the line goes both costs together.' },
        { id: 'cr-m3', at: 'cr', wrong: '{cu}/{p}', why: 'You divided by the price. This is only right when a leftover brings nothing.', fix: 'Below the line goes the cost of one too few plus the cost of one too many.' },
        { id: 'cr-m4', at: 'cr', wrong: '{cu}/{c}', why: 'You divided by the cost of a jacket.', fix: 'Below the line goes the cost of one too few plus the cost of one too many.' },
        { id: 'cr-m5', at: 'cr', wrong: '{cu}/({cu}-{co})', why: 'You subtracted the two costs below the line.', fix: 'Add them.' },
        { id: 'cr-m6', at: 'cr', wrong: '0.95', why: 'You used 95%.', fix: 'The aim comes from the two costs: one too few, divided by both together.' },
        { id: 'Q-m1', at: 'Q', wrong: '{m}+{cr}*{s}', why: 'You used the ratio as the number of standard deviations. But the ratio is a chance.', fix: 'Turn it into jackets with NORM.INV(ratio, mean, sd).' },
        { id: 'Q-m2', at: 'Q', wrong: '{m}+{s}', why: 'You added one standard deviation. The ratio is not used.', fix: 'Use NORM.INV(ratio, mean, sd).' },
        { id: 'Q-crp', at: 'Q', wrong: 'NORM.INV({cu}/{p},{m},{s})', why: 'This order fits a ratio of cost of one too few divided by the full price. That ratio is only right when a leftover brings nothing. Here a leftover still brings money, so one jacket too many costs less.', fix: 'Critical ratio: cost of one too few ÷ (cost of one too few + cost of one too many). Put this ratio into NORM.INV.' },
        { id: 'Q-m3', at: 'Q', wrong: 'NORM.INV(1-{cr},{m},{s})', why: 'You used 1 minus the ratio.', fix: 'Put the ratio itself into NORM.INV.' },
        { id: 'Q-m4', at: 'Q', wrong: 'NORM.S.INV({cr})*{s}', why: 'This is only the distance from the mean.', fix: 'Add the mean.' },
        { id: 'Q-m5', at: 'Q', wrong: '{m}-NORM.S.INV({cr})*{s}', why: 'The sign is wrong. This gives the value on the other side of the mean.', fix: 'Add the part with NORM.S.INV to the mean.' },
        { id: 'Q-m6', at: 'Q', wrong: '{m}+NORM.S.INV({cr})', why: 'You forgot to multiply by the standard deviation.', fix: 'Multiply NORM.S.INV by the standard deviation, then add the mean.' },
        { id: 'Q-m7', at: 'Q', wrong: '{m}+NORM.S.DIST({cr},TRUE)*{s}', why: 'You used DIST. It turns a value into a chance.', fix: 'You go from a chance to a value. Use NORM.INV.' },
        { id: 'Q-m8', at: 'Q', wrong: 'NORM.INV({cr},{m},{s}^2)', why: 'You used the variance.', fix: 'NORM.INV needs the standard deviation itself.' },
        { id: 'cr0-m2', at: 'cr0', wrong: '{c}/({cu}+{c})', why: 'Your number is 1 minus the critical ratio: here the cost of one too many counts on top.', fix: 'The cost of one too few goes on top.' },
        { id: 'cr0-m3', at: 'cr0', wrong: '{c}/{cu}', why: 'You divided one cost by the other.', fix: 'Put the cost of one too few on top, and both costs together below the line.' },
        { id: 'cr0-m4', at: 'cr0', wrong: '{p}/({p}+{c})', why: 'You used the price where the margin belongs.', fix: 'The cost of one too few is price minus cost.' },
        { id: 'cr0-m5', at: 'cr0', wrong: '{cu}/({cu}+{p})', why: 'You used the price as the cost of one too many.', fix: 'You paid the cost, not the price.' },
        { id: 'cr0-m6', at: 'cr0', wrong: '{cu}/{c}', why: 'You divided by the cost of a jacket alone.', fix: 'Below the line goes the cost of one too few plus the cost of one too many.' },
        { id: 'Q0-m1', at: 'Q0', wrong: '{Q}*{cr0}/{cr}', why: 'You changed the first order in line with the ratio. But the order does not move in line with it.', fix: 'Use NORM.INV again with the new ratio.' },
        { id: 'Q0-m2', at: 'Q0', wrong: '{m}+{cr0}*{s}', why: 'You used the ratio as the number of standard deviations. But the ratio is a chance.', fix: 'Turn it into jackets with NORM.INV(ratio, mean, sd).' },
        { id: 'Q0-m3', at: 'Q0', sure: true, wrong: 'NORM.INV({cr},{m},{s})', why: 'Your second order is still built on the first ratio. This ratio holds what a leftover brings. But if leftovers bring 0, one jacket too many costs the full cost price.', fix: 'First work out a new ratio: cost of one too few ÷ (cost of one too few + full cost price). Then put this new ratio into NORM.INV. A copy of the first ratio does not do it.' },
        { id: 'Q0-m4', at: 'Q0', wrong: '{cr0}*{m}', why: 'You multiplied the mean by the ratio.', fix: 'The ratio is a chance. Turn it into jackets with NORM.INV(ratio, mean, sd).' },
        { id: 'Q0-m5', at: 'Q0', wrong: 'NORM.INV(1-{cr0},{m},{s})', why: 'You used 1 minus the ratio.', fix: 'Put the ratio itself into NORM.INV.' },
        { id: 'Q0-m6', at: 'Q0', wrong: 'NORM.INV({cr0},{Q},{s})', why: 'You used the first order as the mean.', fix: 'The mean demand has not changed. Only the ratio is new.' },
        { id: 'Q0-m7', at: 'Q0', wrong: '{Q}-{v}', why: 'You took the leftover value off the number of jackets.', fix: 'Work out the new ratio and use NORM.INV again.' },
      ],
      meaning: (v) => `The firm should order about ${n(v('Q'), 0)} jackets, because you cannot order a part of a jacket. The ratio is ${p(v('cr'), 0)}. It is ${v('cr') > 0.5 ? 'above 50%, so the firm orders more than the average demand' : 'below 50%, so the firm orders less than the average demand'}. If leftovers are worth nothing, a leftover hurts more. Then the firm must be more careful and orders only about ${n(v('Q0'), 0)}.`,
    };
  },
};

const simNV = {
  id: 'newsvendor-simulation', title: 'Compare two orders with a simulation', ch: 'Newsvendor',
  gen(r) {
    const f = firm(r), c = r.step(10, 25, 1), pr = c + r.step(8, 40, 2), sv = r.step(0, 6, 2), mu = r.step(80, 200, 10), sd = Math.round(mu * 0.25), N = 10, x = Array.from({ length: N }, () => { let t = 0; for (let i = 0; i < 12; i++) t += r.next(); return Math.round(mu + sd * (t - 6)); }), q1 = mu - r.step(10, 25, 5), q2 = mu + r.step(10, 30, 5);
    return {
      text: `<p>${f} bakes cakes in the morning. A cake costs ${c}, sells for ${pr}, and brings ${sv} the day after. The sheet has the demand on ${N} simulated days.</p><p>The baker is thinking about ${q1} or ${q2} cakes a day. Find the average profit of both over the ${N} days.</p>`,
      how: 'For each day: sold = the smaller of demand and cakes baked. Leftover = baked − sold. Profit = price × sold + leftover value − cost of all cakes baked. Do this for both amounts in two columns.',
      vars: `Cost = ${c} · price = ${pr} · day after = ${sv} · bake ${q1} or ${q2}`,
      data: [['Cost', K('c', c)], ['Price', K('p', pr)], ['Next day', K('v', sv)], ['Plan A bakes', K('a', q1)], ['Plan B bakes', K('b', q2)], ['Demand'], ...x.map((v, i) => [K(`d.${i + 1}`, v)])],
      along: 'd',
      steps: [
        B('g', N, 'Profit of plan A', (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$a}`, 'money from sold cakes, plus money from leftovers, minus the cost of all cakes. MIN gives the cakes sold. MAX gives the leftovers, or 0 on a busy day', 'n2'),
        B('h', N, 'Profit of plan B', (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*MAX({$b}-{d.${i}},0)-{$c}*{$b}`, 'the same formula, but with the number of cakes in plan B', 'n2'),
        S('ga', 'Average profit of plan A', 'AVERAGE({g})', 'over all days', 'n2'), S('ha', 'Average profit of plan B', 'AVERAGE({h})', 'over all days', 'n2'),
      ],
      check: (v) => Math.abs(v('ga') - v('ha')) > 5 && v('ga') > 0 && x[0] < q1, // day 1 has leftovers, so a wrong formula shows in the first answer
      answers: [{ label: 'Profit of plan A on day 1', of: 'g.1', kind: 'money' }, { label: `Average profit of plan A (${q1} cakes)`, of: 'ga', kind: 'money', how: 'Fill your formula down for all days, then take the average.' }, { label: `Average profit of plan B (${q2} cakes)`, of: 'ha', kind: 'money', how: 'Make a second column. Only the number of cakes baked changes.' },
        { kind: 'choice', make: (v) => { const A = v('ga') > v('ha'); return choose('Which plan do you choose, if only the average counts?', [[`Plan A: ${q1} cakes`, A ? 'It has the higher average on these days.' : 'It has the lower average on these days.'], [`Plan B: ${q2} cakes`, A ? 'It has the lower average on these days.' : 'It has the higher average on these days.']], A ? 0 : 1, { how: 'Compare the two average profits. The higher one is better.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        const ro = +String(at['d.1']).replace(/\D/g, ''), busy = (q) => ro + Math.max(0, x.findIndex((v) => v > (q === 'a' ? q1 : q2))), R = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], put = (c, f) => Object.fromEntries(R.map((i) => [`${c}${ro + i - 1}`, f(i, ro + i - 1)])), day = (w) => (i) => `${w}, day ${i}`;
        const col = (k, f) => Object.fromEntries(R.map((i) => [at[`${k}.${i}`], f(i, ro + i - 1)]));
        const P = (S, L, q, k) => ({ ...put(S, (i) => fill(`MIN({d.${i}},{$${q}})`)), ...put(L, (i, r) => fill(`{$${q}}-${S}${r}`)), ...col(k, (i, r) => fill(`{$p}*${S}${r}+{$v}*${L}${r}-{$c}*{$${q}}`)) });
        const lib = (S, L, q) => [
          { id: `s-dem-${q}`, step: `${S}${busy(q)}`, over: put(S, (i) => fill(`{d.${i}}+0`)), why: 'You sold more cakes than you baked on busy days.', fix: 'Cakes sold is the smaller of demand and cakes baked: use MIN.' },
          { id: `l-neg-${q}`, step: `${L}${busy(q)}`, over: put(L, (i) => fill(`{$${q}}-{d.${i}}`)), why: 'You took cakes baked minus demand. On busy days this goes below 0, but there are never fewer than 0 leftovers.', fix: 'Take cakes baked minus cakes sold.' } ];
        return [
          ...[['vneg', (i) => fill(`{$p}*MIN({d.${i}},{$b})-{$v}*MAX({$b}-{d.${i}},0)-{$c}*{$b}`), 'You subtracted the money that the leftover cakes bring. But the baker receives this money the day after. Your average also leaves out the first day.', 'Add leftover cakes times their value in every row. Then take the average of all days, from day 1.'], ['noleft', (i) => fill(`{$p}*MIN({d.${i}},{$b})-{$c}*{$b}`), 'You left out what the leftover cakes bring the day after. Your average also leaves out the first day.', 'Add leftover cakes times their value in every row. Then take the average of all days, from day 1.']].map(([w, f, why, fix]) => ({ id: `h-${w}-first`, step: at['h.2'], over: { ...col('h', f), [at.ha]: fill('AVERAGE({h.2},{h.3},{h.4},{h.5},{h.6},{h.7},{h.8},{h.9},{h.10})') }, why, fix })),
          ...[['vneg', (i) => fill(`{$p}*MIN({d.${i}},{$a})-{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$a}`), 'You subtracted the money that the leftover cakes bring. But the baker receives this money the day after. Your average also leaves out the first day.', 'Add leftover cakes times their value in every row. Then take the average of all days, from day 1.'], ['noleft', (i) => fill(`{$p}*MIN({d.${i}},{$a})-{$c}*{$a}`), 'You left out what the leftover cakes bring the day after. Your average also leaves out the first day.', 'Add leftover cakes times their value in every row. Then take the average of all days, from day 1.']].map(([w, f, why, fix]) => ({ id: `g-${w}-first`, step: at['g.2'], over: { ...col('g', f), [at.ga]: fill('AVERAGE({g.2},{g.3},{g.4},{g.5},{g.6},{g.7},{g.8},{g.9},{g.10})') }, why, fix })),

          // one layout for each plan, so that the leftovers of the other plan never look like a right number here
          ...[['N', 'a', 'b', 'g', 'A'], ['P', 'b', 'a', 'h', 'B']].map(([L, q, o, k, w]) => ({ alt: { ...put(L, (i) => fill(`MAX({$${q}}-{d.${i}},0)`)), ...col(k, (i, r) => fill(`{$p}*MIN({d.${i}},{$${q}})+{$v}*${L}${r}-{$c}*{$${q}}`)) },
            names: put(L, day(`Leftover cakes, plan ${w}`)),
            lib: [
              { id: `m-neg-${q}`, step: `${L}${busy(q)}`, over: put(L, (i) => fill(`{$${q}}-{d.${i}}`)), why: 'You took cakes baked minus demand. On busy days this goes below 0, but there are never fewer than 0 leftovers.', fix: 'Put MAX( , 0) around it, so that a busy day has 0 leftovers.' },
              { id: `m-rev-${q}`, step: `${L}${busy(q)}`, over: put(L, (i) => fill(`MAX({d.${i}}-{$${q}},0)`)), why: 'On a busy day your leftovers are above 0. But this number is the cakes that were missing: more people wanted a cake than you baked. Nothing is left over on such a day.', fix: 'Take cakes baked minus demand, and never less than 0: MAX(baked minus demand, 0).' }, { id: `m-rev1-${q}`, step: `${L}${ro}`, over: put(L, (i) => fill(`MAX({d.${i}}-{$${q}},0)`)), why: 'On a busy day your leftovers are above 0. But this number is the cakes that were missing: more people wanted a cake than you baked. Nothing is left over on such a day.', fix: 'Take cakes baked minus demand, and never less than 0: MAX(baked minus demand, 0).' },
              { id: `m-abs-${q}`, step: `${L}${busy(q)}`, over: put(L, (i) => fill(`ABS({$${q}}-{d.${i}})`)), why: 'On a busy day your leftovers are above 0. But this number is the cakes that were missing: more people wanted a cake than you baked. Nothing is left over on such a day.', fix: 'Take cakes baked minus demand, and never less than 0: MAX(baked minus demand, 0).' },
              { id: `m-all-${q}`, step: `${L}${ro}`, over: put(L, () => fill(`{$${q}}+0`)), why: 'You counted every cake you baked as a leftover.', fix: 'Only the cakes that nobody buys are left over: baked minus demand, and never less than 0.' },
              { id: `m-other-${q}`, step: `${L}${ro}`, over: put(L, (i) => fill(`MAX({$${o}}-{d.${i}},0)`)), why: 'You used the number of cakes of the other plan for the leftovers.', fix: 'Use the cakes baked in this plan.' }] })),
          // one for each plan: the cakes sold in the other plan never look like a right number here
          ...[['M', 'N', 'a', 'g', 'A'], ['O', 'P', 'b', 'h', 'B']].map(([S, L, q, k, w]) => ({ alt: P(S, L, q, k), names: { ...put(S, day(`Cakes sold, plan ${w}`)), ...put(L, day(`Leftover cakes, plan ${w}`)) }, lib: [...lib(S, L, q), { id: `l-rev-${q}`, step: `${L}${busy(q)}`, over: put(L, (i) => fill(`MAX({d.${i}}-{$${q}},0)`)), why: 'On a busy day your leftovers are above 0. But this number is the cakes that were missing: more people wanted a cake than you baked. Nothing is left over on such a day.', fix: 'Take cakes baked minus demand, and never less than 0: MAX(baked minus demand, 0).' }, { id: `l-rev1-${q}`, step: `${L}${ro}`, over: put(L, (i) => fill(`MAX({d.${i}}-{$${q}},0)`)), why: 'On a busy day your leftovers are above 0. But this number is the cakes that were missing: more people wanted a cake than you baked. Nothing is left over on such a day.', fix: 'Take cakes baked minus demand, and never less than 0: MAX(baked minus demand, 0).' }] })),
          // the other plan is in the cost: on a busy day, where the wrong number is not the right number of the other plan
          ...[['g', 'a', 'b', 'A', 'B'], ['h', 'b', 'a', 'B', 'A']].map(([k, q, o, w, z]) => ({ alt: {}, names: {},
            lib: [{ id: `${k}-copybusy`, step: at[`${k}.${busy('a') - ro + 1}`], over: col(k, (i) => fill(`{$p}*MIN({d.${i}},{$${q}})-{$c}*{$${o}}`)), why: `You sold the cakes of plan ${w}, but paid for the cakes of plan ${z}.${sv ? ' The money from the leftover cakes is missing too.' : ''}`, fix: `Use the number of plan ${w} in every part${sv ? ', and add leftover cakes times the next-day price' : ''}.` }] })),
          // the cost of all cakes in a column of its own
          ...[['M', 'N', 'O', 'a', 'g', 'A'], ['M', 'N', 'O', 'b', 'h', 'B']].map(([S, L, C, q, k, w]) => ({ alt: { ...put(C, () => fill(`{$c}*{$${q}}`)), ...P(S, L, q, k), ...col(k, (i, r) => fill(`{$p}*${S}${r}+{$v}*${L}${r}-${C}${r}`)) }, names: { ...put(S, day(`Cakes sold, plan ${w}`)), ...put(L, day(`Leftover cakes, plan ${w}`)), ...put(C, day(`Cost of all cakes baked, plan ${w}`)) },
            lib: [{ id: `c-sold-${q}`, step: `${C}${ro + Math.max(0, x.findIndex((v) => v < (q === 'a' ? q1 : q2)))}`, over: put(C, (i, r) => fill(`{$c}*${S}${r}`)), why: 'You paid only for the cakes you sold. But the baker pays in the morning for every cake, also for the ones that nobody buys.', fix: 'Multiply the cost of a cake by the cakes baked in this plan, the same in every row.' }] })),
        ];
      },
      slips: [
        { id: 'h-costd', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*MAX({$b}-{d.${i}},0)-{$c}*{d.${i}}`, why: 'The cost in your formula is not the cost of all the cakes that were baked. It follows the demand of that day. But the baker pays in the morning for every cake, also for the ones that nobody buys.', fix: 'Subtract the cost of a cake times the cakes baked in this plan.' },
        { id: 'g-costd', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{d.${i}}`, why: 'The cost in your formula is not the cost of all the cakes that were baked. It follows the demand of that day. But the baker pays in the morning for every cake, also for the ones that nobody buys.', fix: 'Subtract the cost of a cake times the cakes baked in this plan.' },
        { id: 'ga-full', at: 'ga', wrong: '({p}-{c})*{a}', why: 'Your number is the profit of a day on which every cake is sold. You also get this number when you put the average demand into the profit formula only once. But on quiet days some cakes are left over, and then the profit is lower.', fix: 'Work out the profit of every day in its own row, with the demand of that day. Then take the average of these profits.' },
        { id: 'ga-avgd0', at: 'ga', wrong: '{p}*MIN(AVERAGE({d}),{a})-{c}*{a}', why: 'You put the average demand into the profit formula and worked out only one profit. The average hides the quiet days, when cakes are left over, and the busy days, when customers go home without a cake.', fix: 'Work out the profit of every day in its own row first. Then take the average of these profits.' },
        { id: 'ga-avgd1', at: 'ga', wrong: '{p}*MIN(AVERAGE({d}),{a})+{v}*MAX({a}-AVERAGE({d}),0)-{c}*{a}', why: 'You put the average demand into the profit formula and worked out only one profit. The average hides the quiet days, when cakes are left over, and the busy days, when customers go home without a cake.', fix: 'Work out the profit of every day in its own row first. Then take the average of these profits.' },
        { id: 'ga-avgd2', at: 'ga', wrong: '({p}-{c})*MIN(AVERAGE({d}),{a})', why: 'You put the average demand into the profit formula and worked out only one profit. The average hides the quiet days, when cakes are left over, and the busy days, when customers go home without a cake.', fix: 'Work out the profit of every day in its own row first. Then take the average of these profits.' },
        { id: 'ha-full', at: 'ha', wrong: '({p}-{c})*{b}', why: 'Your number is the profit of a day on which every cake is sold. You also get this number when you put the average demand into the profit formula only once. But on quiet days some cakes are left over, and then the profit is lower.', fix: 'Work out the profit of every day in its own row, with the demand of that day. Then take the average of these profits.' },
        { id: 'ha-avgd0', at: 'ha', wrong: '{p}*MIN(AVERAGE({d}),{b})-{c}*{b}', why: 'You put the average demand into the profit formula and worked out only one profit. The average hides the quiet days, when cakes are left over, and the busy days, when customers go home without a cake.', fix: 'Work out the profit of every day in its own row first. Then take the average of these profits.' },
        { id: 'ha-avgd1', at: 'ha', wrong: '{p}*MIN(AVERAGE({d}),{b})+{v}*MAX({b}-AVERAGE({d}),0)-{c}*{b}', why: 'You put the average demand into the profit formula and worked out only one profit. The average hides the quiet days, when cakes are left over, and the busy days, when customers go home without a cake.', fix: 'Work out the profit of every day in its own row first. Then take the average of these profits.' },
        { id: 'ha-avgd2', at: 'ha', wrong: '({p}-{c})*MIN(AVERAGE({d}),{b})', why: 'You put the average demand into the profit formula and worked out only one profit. The average hides the quiet days, when cakes are left over, and the busy days, when customers go home without a cake.', fix: 'Work out the profit of every day in its own row first. Then take the average of these profits.' },
        // round 7
        ...[['g', 'a'], ['h', 'b']].map(([k, q]) => ({ id: `${k}-r1`, at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})-{$c}*{$${q}}`, why: 'You left out what the leftover cakes bring the day after.', fix: 'Add leftover cakes times the next-day price. The cakes sold are always MIN(demand, baked). The cakes baked are the same every day, so put $ signs in this cell before you fill the formula down.' })),
        // round 6
        // round 11: the column of the other plan copied, no money from the leftovers, and the cost of the other plan
        ...[['g', 'a', 'b', 'A', 'B'], ['h', 'b', 'a', 'B', 'A']].map(([k, q, o, w, z]) => ({ id: `${k}-copycost`, at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})-{$c}*{$${o}}`, why: `You sold the cakes of plan ${w}, but paid for the cakes of plan ${z}.${sv ? ' The money from the leftover cakes is missing too.' : ''}`, fix: `Use the number of plan ${w} in every part${sv ? ', and add leftover cakes times the next-day price' : ''}.` })),
        { id: 'g-z1', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$b}`, why: 'You sold the cakes of plan A, but paid for the cakes of plan B.', fix: 'Use the number of plan A in every part.' },
        { id: 'ha-z2', at: 'ha', wrong: '{ga}', why: 'This is the average profit of plan A. The question asks for plan B.', fix: 'Take the average of the profits in the column of plan B.' },
        // round 5
        ...[['g', 'a'], ['h', 'b']].flatMap(([k, q]) => [
          { id: k + '-revonly', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})`, why: 'This is only the money from the cakes sold. The baking cost is missing, so this is not the profit yet.', fix: 'Subtract the cost of all cakes baked. Leftover cakes also bring their next-day money.' },
          { id: k + '-nocost', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})+{$v}*MAX({$${q}}-{d.${i}},0)`, why: 'You counted only the money that comes in. The baking cost is missing.', fix: 'Subtract the cost of all cakes baked.' },
          { id: k + '-cost1', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})+{$v}*MAX({$${q}}-{d.${i}},0)-{$c}`, why: 'You subtracted the cost of only one cake.', fix: 'Multiply the cost by all cakes baked.' },
          { id: k + '-leftcost', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})-{$c}*MAX({$${q}}-{d.${i}},0)`, why: 'You paid only for the leftover cakes. The sold cakes cost money too.', fix: 'Subtract the cost of all cakes baked.' },
          { id: k + '-pricelost', at: k, wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$${q}})-{$p}*MAX({$${q}}-{d.${i}},0)`, why: 'You took off the price for every leftover cake. But a leftover costs the baker only what it cost to bake.', fix: 'Subtract the cost of all cakes baked, not the price of the leftovers.' }]),
        // more (round 8)
        ...[['g', 'a', 'A'], ['h', 'b', 'B']].flatMap(([k, q]) => [
          { id: k + '-soldcost', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})+{$v}*MAX({$${q}}-{d.${i}},0)-{$c}*MIN({d.${i}},{$${q}})`, why: 'You paid only for the cakes you sold. But the baker bakes in the morning and pays for all cakes, also for the leftovers.', fix: 'Subtract the cost times all cakes baked.' },
          { id: k + '-vneg', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})-{$v}*MAX({$${q}}-{d.${i}},0)-{$c}*{$${q}}`, why: 'You subtracted the money that the leftover cakes bring. But the baker receives this money the day after.', fix: 'Add leftover cakes times their value.' },
          { id: k + '-vall', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})+{$v}*{$${q}}-{$c}*{$${q}}`, why: 'You got the money for the day after for every cake baked. But only the leftover cakes are sold the day after.', fix: 'Use cakes baked minus cakes sold for the leftovers.' },
          { id: k + '-vone', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})+{$v}-{$c}*{$${q}}`, why: 'You added the money for only one leftover cake.', fix: 'Multiply the money of the day after by the number of leftover cakes.' },
          { id: k + '-rev', at: k, wrong: (i) => `{$p}*MIN({d.${i}},{$${q}})+{$v}*MAX({d.${i}}-{$${q}},0)-{$c}*{$${q}}`, why: 'You took demand minus cakes baked as the leftovers. These are the customers who get no cake.', fix: 'Leftovers are cakes baked minus demand, but never below 0.' },
          { id: k + 'a-first', at: k + 'a', wrong: `AVERAGE({${k}.2},{${k}.3},{${k}.4},{${k}.5},{${k}.6},{${k}.7},{${k}.8},{${k}.9},{${k}.10})`, why: 'You left out the first day.', fix: 'Use all days.' },
          { id: k + 'a-mid', at: k + 'a', wrong: `(MIN({${k}})+MAX({${k}}))/2`, why: 'You took the middle between the worst and the best day. The other days are left out.', fix: 'Use AVERAGE with all days.' },
          { id: k + 'a-c', at: k + 'a', wrong: `AVERAGE({${k}})-{c}*{${q}}`, why: 'You subtracted the cost of the cakes once more. It is already in the profit of every day.', fix: 'Take only the average of the daily profits.' },
          { id: k + 'a-n1', at: k + 'a', wrong: `SUM({${k}})/9`, why: 'You divided by one less than the number of days.', fix: 'Use AVERAGE.' },
        ]),
        { id: 'ha-diff', at: 'ha', wrong: 'AVERAGE({h})-{ga}', why: 'This is how much better plan B is than plan A. The question asks for the average profit of plan B itself.', fix: 'Do not subtract plan A.' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*{$a}`, why: 'You sold every cake on every day.', fix: 'You can never sell more than the demand: MIN(demand, baked).' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$a})`, why: 'In your formula a leftover cake costs the baker nothing. That happens when you multiply the margin by the cakes sold. It also happens when every leftover cake brings its full cost back. But the baker paid for all cakes, and a leftover brings only the next-day price.', fix: 'Take price × cakes sold, add next-day price × leftover cakes, and subtract the cost of all cakes baked.' },
        { at: 'h', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$b})`, why: 'In your formula a leftover cake costs the baker nothing. That happens when you multiply the margin by the cakes sold. It also happens when every leftover cake brings its full cost back. But the baker paid for all cakes, and a leftover brings only the next-day price.', fix: 'Take price × cakes sold, add next-day price × leftover cakes, and subtract the cost of all cakes baked.' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*{d.${i}}`, why: 'You multiplied the unit margin by the cakes that people buy. So you paid only for these cakes. But the baker also pays for the cakes that are left over.', fix: 'Take price times the cakes sold, MIN(demand, baked). Then subtract the cost of all cakes baked.' },
        // more (round 7)
        { id: 'g-m1', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})-{$c}*{$a}`, why: 'You left out what the leftover cakes bring the day after.', fix: 'Add leftover cakes times the next-day price.' },
        { id: 'g-m2', at: 'g', wrong: (i) => `{$p}*{d.${i}}+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$a}`, why: 'You sold more cakes than you baked on busy days.', fix: 'Use MIN(demand, baked) for the cakes sold.' },
        { id: 'g-m3', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$a}-({$p}-{$c})*MAX({d.${i}}-{$a},0)`, why: 'You also subtracted the sales you missed. They are already gone, because you count only cakes sold.', fix: 'Leave this part out.' },
        { id: 'g-m4', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{d.${i}}`, why: 'You paid for the demand.', fix: 'You pay for the cakes you bake.' },
        { id: 'g-m5', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})-({$c}-{$v})*MAX({$a}-{d.${i}},0)-{$c}*{$a}`, why: 'You counted the leftover cakes twice. They are already paid in the cost of all cakes.', fix: 'Add what the leftovers bring. Then subtract the cost of all cakes once.' },
        { id: 'g-m6', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*({$a}-{d.${i}})-{$c}*{$a}`, why: 'On busy days your leftovers go below 0.', fix: 'There are never fewer than 0 leftovers: use MAX(baked minus demand, 0).' },
        { id: 'g-m7', at: 'g', wrong: (i) => `{$p}*MAX({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$a}`, why: 'You took the larger of demand and cakes baked as the cakes sold. But you cannot sell more cakes than you have, and not more than people want.', fix: 'You sell the smaller of demand and cakes baked: use MIN.' },
        { id: 'g-m8', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*${i === 1 ? '{$a}' : i === 2 ? '{$b}' : '0'}`, why: 'The number of cakes baked has no $ signs in the cost part. In the next rows the formula takes the cells below it.', fix: 'Lock the cell with $ signs before you fill down.' },
        { id: 'h-m1', at: 'h', wrong: (i) => `({$p}-{$c})*{$b}+0*{d.${i}}`, why: 'You sold every cake on every day.', fix: 'You can never sell more than the demand: MIN(demand, baked).' },
        { id: 'h-m2', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})-{$c}*{$b}`, why: 'You left out what the leftover cakes bring the day after.', fix: 'Add leftover cakes times the next-day price.' },
        { id: 'h-m3', at: 'h', wrong: (i) => `{$p}*{d.${i}}+{$v}*MAX({$b}-{d.${i}},0)-{$c}*{$b}`, why: 'You sold more cakes than you baked on busy days.', fix: 'Use MIN(demand, baked) for the cakes sold.' },
        ...[['g', 'a'], ['h', 'b']].map(([k, q]) => ({ id: `${k}-nomin`, at: k, wrong: (i) => `{$p}*{d.${i}}-{$c}*{$${q}}`, why: 'You took price times demand, as if every customer gets a cake. On a busy day the baker cannot sell more cakes than were baked. On a quiet day cakes are left over, and your formula does not look at them.', fix: 'Use MIN(demand, baked) for the cakes sold, and add leftover cakes times the next-day price.' })),
        { id: 'h-m4', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*MAX({$b}-{d.${i}},0)-{$c}*{$b}-({$p}-{$c})*MAX({d.${i}}-{$b},0)`, why: 'You also subtracted the sales you missed. They are already gone, because you count only cakes sold.', fix: 'Leave this part out.' },
        { id: 'h-m5', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})-({$c}-{$v})*MAX({$b}-{d.${i}},0)-{$c}*{$b}`, why: 'You counted the leftover cakes twice. They are already paid in the cost of all cakes.', fix: 'Add what the leftovers bring. Then subtract the cost of all cakes once.' },
        { id: 'h-m6', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*({$b}-{d.${i}})-{$c}*{$b}`, why: 'On busy days your leftovers go below 0.', fix: 'There are never fewer than 0 leftovers: use MAX(baked minus demand, 0).' },
        { id: 'h-m7', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*MAX({$b}-{d.${i}},0)-{$c}*{$a}`, why: 'You sold the cakes of plan B, but paid for the cakes of plan A.', fix: 'Use the number of plan B in every part.' },
        { id: 'h-m8', at: 'h', wrong: (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*MAX({$b}-{d.${i}},0)-{$c}*${i === 1 ? '{$b}' : '0'}`, why: 'The number of cakes baked has no $ signs in the cost part. In the next rows the formula takes the cells below it.', fix: 'Lock the cell with $ signs before you fill down.' },
        { id: 'ga-m1', at: 'ga', wrong: 'SUM({g})', why: 'You added the profits of all days.', fix: 'Use AVERAGE.' },
        { id: 'ga-m2', at: 'ga', wrong: 'MEDIAN({g})', why: 'This is the profit of one middle day. The other days are not in it, and a few bad days pull the average down.', fix: 'Take the AVERAGE of the profits of all days.' },
        { id: 'ga-m3', at: 'ga', wrong: '{g.1}', why: 'This is only day 1.', fix: 'Take the average of all days.' },
        { id: 'ga-m4', at: 'ga', wrong: '{p}*MIN(AVERAGE({d}),{a})+{v}*MAX({a}-AVERAGE({d}),0)-{c}*{a}', why: 'You took the average of the demand first and put this one number into the profit formula. Then the quiet days with many leftovers disappear.', fix: 'Turn it round: first work out the profit of each day in its own row. Then take the AVERAGE of these profits.' },
        { id: 'ga-m5', at: 'ga', wrong: 'AVERAGE({g.1},{g.2},{g.3},{g.4},{g.5},{g.6},{g.7},{g.8},{g.9})', why: 'You left out the last day.', fix: 'Use the profits of all days.' },
        { id: 'ha-m1', at: 'ha', wrong: 'SUM({h})', why: 'You added the profits of all days.', fix: 'Use AVERAGE.' },
        { id: 'ha-m2', at: 'ha', wrong: 'MEDIAN({h})', why: 'This is the profit of one middle day. The other days are not in it, and a few bad days pull the average down.', fix: 'Take the AVERAGE of the profits of all days.' },
        { id: 'ha-m3', at: 'ha', wrong: '{ga}+({b}-{a})*({p}-{c})', why: 'You added the full margin for every extra cake, as if plan B sells out every day.', fix: 'On quiet days the extra cakes are left over. Work out the profit of plan B for each day.' },
        { id: 'ha-m4', at: 'ha', wrong: '{ga}*{b}/{a}', why: 'You changed the profit of plan A in line with the number of cakes.', fix: 'On quiet days the extra cakes are left over. Work out the profit of plan B for each day.' },
        { id: 'ha-m5', at: 'ha', wrong: '{p}*MIN(AVERAGE({d}),{b})+{v}*MAX({b}-AVERAGE({d}),0)-{c}*{b}', why: 'You took the average of the demand first and put this one number into the profit formula. Then the quiet days with many leftovers disappear.', fix: 'Turn it round: first work out the profit of each day in its own row. Then take the AVERAGE of these profits.' },
        { id: 'ha-m6', at: 'ha', wrong: 'AVERAGE({h.1},{h.2},{h.3},{h.4},{h.5},{h.6},{h.7},{h.8},{h.9})', why: 'You left out the last day.', fix: 'Use the profits of all days.' },
      ],
      meaning: (v) => { const A = v('ga') > v('ha'), cr = (pr - c) / (pr - sv), cost = (q) => { let t = 0; for (let k = -40; k <= 40; k++) { const z = k / 10, d = mu + sd * z; t += Math.exp(-z * z / 2) * ((pr - c) * Math.max(d - q, 0) + (c - sv) * Math.max(q - d, 0)); } return t; }, long = cost(q1) < cost(q2);
        return `On these ${N} days plan ${A ? 'A' : 'B'} earned ${n(Math.abs(v('ga') - v('ha')), 2)} more a day. But ${N} days are few, so luck can decide. Check it with the critical ratio: (${pr} − ${c}) ÷ (${pr} − ${sv}) = ${cr.toFixed(2)}. This is ${cr > 0.5 ? 'above 0.5, so in the long run the best order lies above the average demand' : cr < 0.5 ? 'below 0.5, so in the long run the best order lies below the average demand' : 'exactly 0.5, so in the long run the best order is the average demand'}. ${long === A ? `With very many days, plan ${A ? 'A' : 'B'} stays the better one.` : `With very many days, plan ${long ? 'A' : 'B'} would earn more. So these ${N} days were not normal days, and they point to the wrong plan.`} In a real report, use 1,000 days or more, and the same days for every plan.`; },
    };
  },
};

const eoq = {
  id: 'eoq', title: 'How much to order at a time (EOQ)', ch: 'Inventory',
  gen(r) {
    const f = firm(r), D = r.step(2000, 20000, 500), k = r.step(200, 900, 50), c = r.step(40, 200, 10), h = r.step(0.1, 0.3, 0.05), now = r.pick([1, 2, 4, 12]);
    return {
      text: `<p>${f} sells ${n(D, 0)} bags of coffee a year, about the same every day. Each delivery costs ${k}, no matter how large it is. A bag costs ${c}. Keeping a bag for one year costs ${ps(h)} of its value.</p><p>How many bags should the firm order each time? How many orders is that a year? What do deliveries and storage cost together per year? (Do not round your answers. Type at least 2 decimals.)</p>`,
      how: 'Two costs pull in different directions: many small orders cost deliveries, few large orders cost storage. The EOQ formula finds the balance: √(2 × yearly demand × cost per order ÷ holding cost per bag). On average, half an order is in the store, because the stock falls evenly from a full order to 0.',
      vars: `Yearly demand = ${n(D, 0)} · cost per order = ${k} · holding cost per bag = ${ps(h)} × ${c}`,
      data: [['Bags per year', K('D', D)], ['Cost per delivery', K('k', k)], ['Cost of a bag', K('c', c)], ['Holding cost per year', K('i', h)]],
      steps: [
        S('h', 'Holding cost per bag and year', '{i}*{c}', 'the percentage times the cost of one bag', 'n2'), S('q', 'Best order size (EOQ)', 'SQRT(2*{D}*{k}/{h})', 'the root of: 2 times yearly demand times cost per delivery, divided by the holding cost per bag', 'n2'),
        S('o', 'Orders per year', '{D}/{q}', 'yearly demand divided by the order size', 'n2'), S('t', 'Deliveries and storage per year', '{o}*{k}+{q}/2*{h}', 'orders times delivery cost, plus half an order in the store (the average stock) times the holding cost', 'n2'),
      ],
      answers: [{ label: 'Best order size (bags)', of: 'q' }, { label: 'Orders per year', of: 'o', how: 'How many orders of this size do you need for the whole year?' }, { label: 'Deliveries and storage per year', of: 't', kind: 'money', how: 'Deliveries: orders per year × cost per delivery. Storage: average stock (half an order) × holding cost per bag.' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          { alt: { M1: fill('{o}*{k}'), M2: fill('{q}/2'), M3: fill('M2*{h}'), [at.t]: '=M1+M3' }, names: { M1: 'Deliveries per year: orders times cost per delivery', M2: 'Bags in the store on average: half an order', M3: 'Storage per year: average stock times holding cost per bag' },
            lib: [
              { id: 't-onlyone', step: at.t, wrong: '=M1+0', why: 'You counted only one of the two costs. The question asks for deliveries and storage together. At the best order size both cost the same, so your answer is exactly half of the total.', fix: 'Add both: orders per year times the cost per delivery, plus half an order times the holding cost per bag.' },
              { id: 'de-one', step: 'M1', wrong: fill('{k}+0'), why: 'This is the cost of one delivery only. The firm gets many deliveries in a year.', fix: 'Multiply the cost per delivery by the number of orders per year.' },
              { id: 'st-fullh', step: 'M3', wrong: fill('{q}*{h}'), why: 'You stored a full order all year. But the stock goes from a full order down to 0, so on average only half an order lies in the store.', fix: 'Take half of the order size times the holding cost per bag.' },
              { id: 'st-full', step: 'M2', wrong: fill('{q}+0'), why: 'You stored a full order all year.', fix: 'The stock goes from a full order down to 0. On average it is half an order.' },
              { id: 'st-year', step: 'M2', wrong: fill('{D}/2'), why: 'You took half of the bags of the whole year.', fix: 'Take half of one order.' },
              { id: 'de-bags', step: 'M1', wrong: fill('{q}*{k}'), why: 'You multiplied the cost per delivery by the bags in an order.', fix: 'Multiply it by the number of orders per year.' } ] },
          { alt: { M1: fill('{o}*{k}'), M2: fill('{q}/2*{h}'), [at.t]: '=M1+M2' }, names: { M1: 'Deliveries per year: orders times cost per delivery', M2: 'Storage per year: half an order times holding cost per bag' },
            lib: [{ id: 'sto-full', step: 'M2', wrong: fill('{q}*{h}'), why: 'You stored a full order all year. But the stock goes from a full order down to 0, so on average only half an order lies in the store.', fix: 'Take half of the order size times the holding cost per bag.' }] },
          { alt: { M4: fill('{D}*1'), [at.q]: fill('SQRT(2*M4*{k}/{h})') }, names: { M4: 'Bags per year' },
            lib: [
              { id: 'd-month', step: 'M4', wrong: fill('{D}/12'), why: 'These are the bags of one month, but the holding cost is for a year.', fix: 'Use the bags per year.' },
              { id: 'd-week', step: 'M4', wrong: fill('{D}/52'), why: 'These are the bags of one week, but the holding cost is for a year.', fix: 'Use the bags per year.' },
              { id: 'd-day', step: 'M4', wrong: fill('{D}/365'), why: 'These are the bags of one day, but the holding cost is for a year.', fix: 'Use the bags per year.' } ] },
        ];
      },
      slips: [
        { id: 'q-pow12', at: 'q', wrong: '2*{D}*{k}/{h}/2', why: 'There is no square root in your result, and the 2 is gone too. This happens when you type ^1/2 without brackets: Excel then takes the power 1 and divides by 2.', fix: 'Use SQRT( ) around the whole fraction, or write ^(1/2) with brackets.' },
        // round 5
        { id: 'h-unit', at: 'h', wrong: '{c}', why: 'This is what a bag costs to buy. Storing it for a year costs only a percentage of that.', fix: 'Multiply it by the holding percentage.' },
        { id: 'h-day', at: 'h', wrong: '{i}*{c}/365', why: 'This is the holding cost for one day. The demand is for a year.', fix: 'Do not divide by 365.' },
        // round 5
        { id: 'q-up100', at: 'q', wrong: 'ROUNDUP(SQRT(2*{D}*{k}/{h}),-2)', why: 'You rounded the best order size up to a whole hundred. The next answers then come out a little wrong too.', fix: 'Keep the exact number in the cell. Do not round it.' },
        { id: 'q-down100', at: 'q', wrong: 'ROUNDDOWN(SQRT(2*{D}*{k}/{h}),-2)', why: 'You rounded the best order size down to a whole hundred. The next answers then come out a little wrong too.', fix: 'Keep the exact number in the cell. Do not round it.' },
        { id: 't-order', at: 't', wrong: '{o}*{k}+{o}/2*{h}', why: 'You stored half of the number of orders. But orders are not bags.', fix: 'Take half of the order size: these bags lie in the store on average.' },
        { id: 't-twice', at: 't', wrong: '2*({o}*{k})+{q}/2*{h}', why: 'One of the two parts is counted twice. Either you added the deliveries twice, or you stored a full order all year and not half of it. At the best order size both mistakes give the same number.', fix: 'Add orders × cost per delivery, plus half an order × holding cost per bag.' },
        { id: 't-perorder', at: 't', wrong: '{k}+{q}*{h}', why: 'You counted one delivery, and you stored the full order all year.', fix: 'Take orders per year times the cost per delivery, plus half an order times the holding cost.' },
        // more (round 8)
        { id: 'q-out', at: 'q', wrong: 'SQRT(2*{D}*{k})/{h}', why: 'You took the root only of the top part and divided by the holding cost after that. The holding cost belongs under the root too.', fix: 'Divide by the holding cost inside the root.' },
        { id: 'q-two', at: 'q', wrong: '2*SQRT({D}*{k}/{h})', why: 'The 2 stands in front of the root, so it counts too much.', fix: 'Put the 2 under the root.' },
        { id: 'q-i', at: 'q', wrong: 'SQRT(2*{D}*{k}/{i})', why: 'You divided by the percentage. The formula needs the holding cost of one bag in DKK.', fix: 'Use the percentage times the cost of a bag.' },
        { id: 'q-c', at: 'q', wrong: 'SQRT(2*{D}*{k}/{c})', why: 'You divided by the cost of a bag. Storing a bag for a year costs only a part of that.', fix: 'Use the holding cost: the percentage times the cost of a bag.' },
        { id: 'q-plus', at: 'q', wrong: 'SQRT(2*{D}*{k}/({c}+{h}))', why: 'You added the cost of the bag to the holding cost. You pay for the bag anyway, however much you order at a time.', fix: 'Divide only by the holding cost.' },
        { id: 'q-m', at: 'q', wrong: '{D}/12', why: 'You ordered the bags of one month each time. This is a habit, not the cheapest size.', fix: 'Use the EOQ formula with the delivery cost and the holding cost.' },
        { id: 'q-w', at: 'q', wrong: '{D}/52', why: 'You ordered the bags of one week each time. This is a habit, not the cheapest size.', fix: 'Use the EOQ formula with the delivery cost and the holding cost.' },
        { id: 'q-kh', at: 'q', wrong: '{D}*{h}/{k}', why: 'You compared the storage with the deliveries in a formula of your own.', fix: 'Use the root of: 2 times yearly bags times delivery cost, divided by the holding cost per bag.' },
        { id: 'q-exp', at: 'q', wrong: '(2*{D}*{k}/{h})^2', why: 'You squared the number. The formula needs the opposite, the square root.', fix: 'Use SQRT.' },
        { id: 'o-k', at: 'o', wrong: '{D}/{k}', why: 'You divided the bags by the cost of a delivery.', fix: 'Divide the bags of the year by the order size.' },
        { id: 'o-365', at: 'o', wrong: '365/{q}', why: 'You divided the days of the year by the order size. The order size counts bags, not days.', fix: 'Divide the bags of the year by the order size.' },
        { id: 'o-dn', at: 'o', wrong: 'ROUNDDOWN({D}/{q},0)', why: 'You rounded the number of orders. It is an average per year, so decimals are fine.', fix: 'Take yearly demand ÷ order size, without rounding.' },
        { id: 't-buy', at: 't', wrong: '{o}*{k}+{q}/2*{h}+{D}*{c}', why: 'You added the price of all the bags. The question asks only for deliveries and storage. The bags cost the same whatever the order size is.', fix: 'Leave the price of the bags out.' },
        { id: 't-c', at: 't', wrong: '{o}*{k}+{q}/2*{c}', why: 'You used the full cost of a bag as the cost of storing it. Storing costs only a percentage of that per year.', fix: 'Multiply the average stock by the holding cost per bag.' },
        { id: 't-i', at: 't', wrong: '{o}*{k}+{q}/2*{i}', why: 'You multiplied the average stock by the percentage alone. This does not give money.', fix: 'Multiply by the holding cost per bag: the percentage times the cost of a bag.' },
        { id: 't-one', at: 't', wrong: '{D}*{k}+{q}/2*{h}', why: 'You paid for a delivery for every single bag. But one delivery brings a whole order.', fix: 'Multiply the cost per delivery by the number of orders.' },
        { id: 't-12', at: 't', wrong: '{o}*{k}+{q}/2*{h}*12', why: 'You multiplied the storage by 12. The holding cost is already for a year.', fix: 'Leave the 12 out.' },
        { at: 'h', wrong: '{i}', why: 'You used the percentage itself as the holding cost.', fix: 'Multiply it by the cost of a bag to get DKK per bag.' },
        { at: 'q', wrong: 'SQRT({D}*{k}/{h})', why: 'You forgot the 2 in the formula.', fix: 'EOQ = √(2 × demand × order cost ÷ holding cost).' },
        { at: 'q', wrong: '2*{D}*{k}/{h}', why: 'You forgot the square root.', fix: 'Put SQRT( ) around it.' },
        { at: 't', wrong: '{o}*{k}+{q}*{h}', why: 'You stored a full order all year.', fix: 'The stock goes from a full order down to 0. On average it is half an order.' },
        // more (round 7)
        { id: 'h-m1', at: 'h', wrong: '{i}*{k}', why: 'You used the delivery cost.', fix: 'The percentage belongs to the value of a bag.' },
        { id: 'h-m2', at: 'h', wrong: '{c}/{i}', why: 'You divided by the percentage.', fix: 'Multiply the cost of a bag by it.' },
        { id: 'h-m3', at: 'h', wrong: '{i}*{c}/12', why: 'This is the holding cost for one month.', fix: 'The bags sold are per year, so use the holding cost for a year.' },
        { id: 'h-m4', at: 'h', wrong: '(1+{i})*{c}', why: 'You added the value of the bag itself.', fix: 'The holding cost is only the percentage of the value.' },
        { id: 'h-m5', at: 'h', wrong: '{i}*{c}/2', why: 'You halved the holding cost here.', fix: 'Half an order belongs in the storage cost at the end. Keep the full holding cost per bag.' },
        { id: 'h-m6', at: 'h', wrong: '{i}*{c}*{D}', why: 'You multiplied by all bags of the year.', fix: 'You need the holding cost of one bag for one year.' },
        { id: 'q-m1', at: 'q', wrong: 'SQRT(2*{D}/12*{k}/{h})', why: 'You used the bags of one month, but the holding cost is for a year.', fix: 'Use the bags per year.' },
        { id: 'q-m2', at: 'q', wrong: 'SQRT(2*{D}*{h}/{k})', why: 'You swapped the delivery cost and the holding cost.', fix: 'The delivery cost goes on top, the holding cost below the line.' },
        { id: 'q-m3', at: 'q', wrong: 'SQRT(2*{D}*{k}*{h})', why: 'You multiplied by the holding cost.', fix: 'Divide by it.' },
        { id: 'q-m4', at: 'q', wrong: 'SQRT(2*{D}*{k})', why: 'You left out the holding cost.', fix: 'Divide by the holding cost per bag before you take the root.' },
        { id: 'q-m5', at: 'q', wrong: 'SQRT(2*{k}/{h})', why: 'You left out the bags per year.', fix: 'Multiply by the bags per year on top.' },
        { id: 'q-m6', at: 'q', wrong: 'SQRT({D}*{k}/(2*{h}))', why: 'Your order size is only half of the best one. In the formula the 2 stands on top, under the root. The half belongs only to the average stock, when you work out the storage cost.', fix: 'Use the root of: 2 times yearly bags times delivery cost, divided by the holding cost per bag.' },
        { id: 'q-m7', at: 'q', wrong: 'SQRT(2*{D}/{h})', why: 'You left out the cost of a delivery.', fix: 'Multiply by the cost per delivery on top.' },
        { id: 'o-m1', at: 'o', wrong: '{q}/({D}/365)', why: 'This is the number of days between two orders.', fix: 'Divide the bags per year by the order size.' },
        { id: 'o-m2', at: 'o', wrong: '{q}/{D}', why: 'You divided the wrong way round.', fix: 'Divide the bags per year by the order size.' },
        { id: 'o-m3', at: 'o', wrong: '{D}/12/{q}', why: 'This is the number of orders in a month.', fix: 'Use the bags of the whole year.' },
        { id: 'o-m4', at: 'o', wrong: '{D}/({q}/2)', why: 'You divided by half an order.', fix: 'Half an order is only for the storage. Divide by the full order size.' },
        { id: 'o-m5', at: 'o', wrong: 'ROUNDUP({D}/{q},0)', why: 'You rounded the number of orders. It is an average per year, so decimals are fine.', fix: 'Take yearly demand ÷ order size, without rounding.' },
        { id: 'o-m6', at: 'o', wrong: '12*{D}/{q}', why: 'You multiplied by 12. The bags are already per year.', fix: 'Divide the bags per year by the order size.' },
        { id: 't-m2', at: 't', wrong: '{k}+{q}/2*{h}', why: 'You counted only one delivery.', fix: 'Multiply the cost per delivery by the orders per year.' },
        { id: 't-m3', at: 't', wrong: '{o}*{k}+{h}', why: 'You stored only one bag.', fix: 'The storage is half an order times the holding cost per bag.' },
        { id: 't-m4', at: 't', wrong: '{o}*{k}-{q}/2*{h}', why: 'You subtracted the storage.', fix: 'Both are costs, so add them.' },
        { id: 't-m5', at: 't', wrong: '{o}*{k}+{D}*{h}', why: 'You stored all bags of the year.', fix: 'On average half an order is in the store.' },
        { id: 't-m6', at: 't', wrong: '{o}*{k}+{D}/2*{h}', why: 'You stored half of the bags of the year.', fix: 'On average half of one order is in the store.' },
        { id: 't-m7', at: 't', wrong: '{o}*{k}/2+{q}/2*{h}', why: 'You halved the deliveries too.', fix: 'Only the storage uses half an order.' },
        { id: 't-m8', at: 't', wrong: '{q}*{k}+{q}/2*{h}', why: 'You multiplied the cost per delivery by the bags in an order.', fix: 'Multiply it by the number of orders per year.' },
      ],
      meaning: (v) => `The firm should order about ${n(v('q'), 0)} bags each time. That is about one order every ${n(365 / v('o'), 0)} days. It costs ${n(v('t'), 0)} a year. At the best order size, deliveries and storage cost exactly the same: each is half of this total. This is a quick check of your answer. Being a little off is not a disaster: the total cost curve is flat near the best point.`,
    };
  },
};

const rop = {
  id: 'reorder-point', title: 'When to order again: safety stock', ch: 'Inventory',
  gen(r) {
    const f = firm(r), m = r.step(20, 120, 5), sd = Math.max(4, Math.round(m * r.step(0.2, 0.4, 0.05))), L = r.pick([4, 5, 7, 9, 10, 14]), sl = r.pick([0.9, 0.95, 0.98, 0.99]), h = r.step(5, 40, 5);
    return {
      text: `<p>A shop of ${f} sells on average ${m} packs of nappies (soft paper pants for babies) a day, with a standard deviation of ${sd} a day. A new delivery needs ${L} days. The shop wants to be ${ps(sl)} sure that it does not run out while it waits. Keeping one pack for a year costs ${h}.</p><p>How large should the safety stock be? At which stock level should the shop order again? What does the safety stock cost per year? (Do not round your answers. Type at least 2 decimals.)</p>`,
      how: 'While you wait for the goods, you sell the daily demand times the number of days. But some weeks are busier. The safety stock is the extra for those. It depends on how safe you want to be (z) and on the spread over all the days you wait: safety stock = z × sd per day × √(days).',
      vars: `Mean = ${m} a day · sd = ${sd} a day · lead time = ${L} days · wanted safety = ${ps(sl)}`,
      data: [['Mean per day', K('m', m)], ['Standard deviation per day', K('s', sd)], ['Lead time in days', K('L', L)], ['Wanted safety', K('a', sl)], ['Holding cost per pack', K('h', h)]],
      steps: [
        S('z', 'z for the wanted safety', 'NORM.S.INV({a})', 'how many standard deviations of extra stock you need', 'p4'), S('sl', 'Spread over the lead time', '{s}*SQRT({L})', 'the spread grows with the root of the days, not with the days, because busy and quiet days partly even out', 'n2'),
        S('ss', 'Safety stock', '{z}*{sl}', 'z times the spread: the extra for busy days', 'n2'), S('r', 'Reorder point', '{m}*{L}+{ss}', 'normal sales while you wait, plus the extra', 'n2'), S('c', 'Safety stock cost per year', '{ss}*{h}', 'the safety stock times the yearly cost of one pack, because it is in the store all year', 'n2'),
      ],
      answers: [{ label: 'Safety stock (packs)', of: 'ss' }, { label: 'Reorder point (packs)', of: 'r', how: 'Add what you normally sell during the lead time to the safety stock.' }, { label: 'Safety stock cost per year', of: 'c', kind: 'money', how: 'The safety stock is there all year, so multiply it by the holding cost per pack.' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          { alt: { M1: fill('{m}*{L}'), [at.r]: fill('M1+{ss}') }, names: { M1: 'Normal sales while you wait' },
            lib: [
              { id: 'n-root', step: 'M1', wrong: fill('{m}*SQRT({L})'), why: 'You took the root of the days for the normal sales too.', fix: 'Multiply the daily sales by the days. The root is only for the spread.' },
              { id: 'n-div', step: 'M1', wrong: fill('{m}/{L}'), why: 'You divided by the lead time.', fix: 'Multiply the daily sales by the days you wait.' } ] },
          { alt: { M2: fill('{s}^2'), M3: fill('M2*{L}'), [at.sl]: '=SQRT(M3)' }, names: { M2: 'Variance of one day', M3: 'Variance over the lead time' },
            lib: [
              { id: 'v-noroot', step: at.sl, wrong: '=M3+0', why: 'This is the variance, so the spread squared. The formula needs the standard deviation.', fix: 'Take the square root.' },
              { id: 'v-sq', step: 'M3', wrong: fill('M2*{L}^2'), why: 'You squared the days too.', fix: 'Multiply the variance of one day by the number of days.' },
              { id: 'v-no', step: 'M3', wrong: fill('{s}*{L}'), why: 'You multiplied the standard deviation by the days and then took the root.', fix: 'Square the standard deviation first, then multiply by the days.' } ] },
          { alt: { M4: fill('SQRT({L})'), [at.sl]: fill('{s}*M4') }, names: { M4: 'Root of the lead time' }, lib: [
              { id: 'rl-sq', step: 'M4', wrong: fill('{L}^2'), why: 'You squared the days.', fix: 'Take the square root of the days.' } ] },
        ];
      },
      slips: [
        // round 6
        { id: 'ss-z1', at: 'ss', wrong: 'NORM.INV({a},{m},{s})', why: 'This is the sales on one very busy day, with the normal sales in it. The safety stock is only the extra, for all the days you wait.', fix: 'Multiply z by the spread over the lead time.' },
        { id: 'c-z2', at: 'c', wrong: '{ss}*{h}/100', why: 'You divided by 100. But the holding cost is an amount in DKK per pack, not a percentage.', fix: 'Leave the 100 out.' },
        // round 5
        { id: 'z-one', at: 'z', wrong: '1.645', why: 'You used 1.645. This is z for a safety of 95%, not for the safety in this question.', fix: 'Put the wanted safety into NORM.S.INV.' },
        { id: 'z-233', at: 'z', wrong: '2.576', why: 'You used 2.576. This is the number for 99% with two sides. Here only running out matters, so there is one side.', fix: 'Put the wanted safety into NORM.S.INV.' },
        { id: 'z-two', at: 'z', wrong: '2', why: 'You used 2, a rounded number from a rule of thumb.', fix: 'Put the wanted safety into NORM.S.INV.' },
        // round 5
        { id: 'r-zdays', at: 'r', wrong: '({m}+{z}*{s})*{L}', why: 'You added extra stock for every single day of the lead time. But busy and quiet days partly even out.', fix: 'Take the normal sales of all days, plus the safety stock with the root of the days.' },
        { id: 'r-spread', at: 'r', wrong: '{m}*{L}+{sl}', why: 'You added the spread itself. It is not multiplied by z yet, so it does not give the wanted safety.', fix: 'Add the safety stock: z times the spread.' },
        { id: 'r-z', at: 'r', wrong: '{m}*{L}+{z}', why: 'You added z itself. It is a number of standard deviations, not a number of packs.', fix: 'Add the safety stock: z times the spread.' },
        { id: 'c-month', at: 'c', wrong: '{ss}*{h}/12', why: 'You worked out the cost of one month. The holding cost is per year, and so is the question.', fix: 'Do not divide by 12.' },
        { id: 'c-day', at: 'c', wrong: '{ss}*{h}/365', why: 'You worked out the cost of one day. The question asks for a year.', fix: 'Do not divide by 365.' },
        { id: 'c-lead', at: 'c', wrong: '{ss}*{h}*{L}/365', why: 'You paid only for the days of the lead time. But the safety stock lies on the shelf all year.', fix: 'Multiply the safety stock by the full holding cost per year.' },
        // more (round 8)
        { id: 'ss-196', at: 'ss', wrong: '1.96*{sl}', why: 'You used 1.96, the number for a 95% range that leaves out both ends. But only one end hurts the shop: busy days, when it runs out. Quiet days are no problem.', fix: 'Take z for one side: NORM.S.INV of the wanted safety.' },
        { id: 'ss-2s', at: 'ss', wrong: 'NORM.S.INV(1-(1-{a})/2)*{sl}', why: 'Your z splits the risk over both ends, as for a range. But only one end hurts the shop: busy days, when it runs out. Quiet days are no problem.', fix: 'Take z for one side: NORM.S.INV of the wanted safety.' },
        { id: 'ss-164', at: 'ss', wrong: '1.645*{sl}', why: 'You used 1.645. This is z for a safety of 95%, not for the safety of this question.', fix: 'Take NORM.S.INV of the wanted safety.' },
        { id: 'ss-share', at: 'ss', wrong: '(1-{a})*{m}*{L}', why: 'You took the chance of running out as a share of the normal sales. But how much extra you need depends on how much the sales go up and down.', fix: 'Multiply z by the spread over the lead time.' },
        { id: 'ss-share2', at: 'ss', wrong: '{a}*{m}*{L}', why: 'You took the wanted safety as a share of the normal sales. But how much extra you need depends on how much the sales go up and down.', fix: 'Multiply z by the spread over the lead time.' },
        { id: 'ss-days', at: 'ss', wrong: '{z}*{s}*{L}', why: 'You multiplied the spread by the days. But busy and quiet days partly even out, so the spread grows more slowly.', fix: 'Multiply the daily spread by the root of the days, and then by z.' },
        { id: 'ss-year', at: 'ss', wrong: '{z}*{s}*SQRT(365)', why: 'You used the spread over a whole year. The shop only has to get through the days until the delivery comes.', fix: 'Use the root of the lead time.' },
        { id: 'ss-day', at: 'ss', wrong: '{m}', why: 'You kept the sales of one normal day as the extra. This does not look at how safe the shop wants to be.', fix: 'Multiply z by the spread over the lead time.' },
        { id: 'ss-mroot', at: 'ss', wrong: '{z}*{m}*SQRT({L})', why: 'You used the average sales. The extra depends on how much the sales go up and down.', fix: 'Use the standard deviation per day.' },
        { id: 'r-less', at: 'r', wrong: '{m}*{L}-{ss}', why: 'You subtracted the safety stock. Then the shop orders later than without any safety, and it runs out more often.', fix: 'Add the safety stock to the normal sales, so that the order goes out earlier.' },
        { id: 'r-early', at: 'r', wrong: '{m}*({L}-1)+{ss}', why: 'You counted one day too few.', fix: 'Use the lead time as it is given.' },
        { id: 'r-half', at: 'r', wrong: '{m}*{L}/2+{ss}', why: 'You halved the normal sales. While you wait, all of them leave the shelf.', fix: 'Use the full daily sales times the days.' },
        { id: 'r-year', at: 'r', wrong: '{m}*365+{ss}', why: 'You used the sales of a whole year. The shelf only has to last until the delivery comes.', fix: 'Multiply the daily sales by the lead time.' },
        { id: 'r-two', at: 'r', wrong: '{m}*{L}+2*{ss}', why: 'You added the safety stock twice.', fix: 'Add it once.' },
        { id: 'c-r', at: 'c', wrong: '{r}*{h}', why: 'You paid storage for the whole reorder point. But the normal sales leave the shelf while you wait. Only the safety stock stays there all year.', fix: 'Multiply the safety stock by the holding cost per pack.' },
        { id: 'c-plus', at: 'c', wrong: '{ss}+{h}', why: 'You added packs and money. The holding cost is for one pack.', fix: 'Multiply the safety stock by the holding cost per pack.' },
        { id: 'c-one', at: 'c', wrong: '{h}', why: 'This is the cost of only one pack.', fix: 'Multiply it by the safety stock.' },
        { at: 'sl', wrong: '{s}*{L}', why: 'You multiplied the standard deviation by the number of days.', fix: 'Use the square root of the days. Busy and quiet days partly even out.' },
        { at: 'sl', wrong: '{s}', why: 'You used the spread of one single day.', fix: 'You wait several days. Multiply by √(lead time).' },
        { at: 'z', wrong: '{a}', why: 'You used the percentage itself as z.', fix: 'Turn it into z first: =NORM.S.INV(percentage).' },
        { at: 'r', wrong: '{m}*{L}', why: 'This is only the normal demand while you wait. Then you run out half of the time.', fix: 'Add the safety stock.' },
        { at: 'r', wrong: '{m}+{ss}', why: 'You counted the demand of one day only.', fix: 'Multiply the daily demand by the lead time.' },
        // more (round 7)
        { id: 'z-m1', at: 'z', wrong: '1.96', why: 'You used 1.96. This is the number for a 95% range with two sides.', fix: 'Only running out matters, so use one side: NORM.S.INV of the wanted safety.' },
        { id: 'z-m2', at: 'z', wrong: 'NORM.S.INV(1-(1-{a})/2)', why: 'You split the risk over two sides.', fix: 'Only running out matters, so put the wanted safety itself into NORM.S.INV.' },
        { id: 'z-m3', at: 'z', wrong: 'NORM.S.INV(1-{a})', why: 'You used the chance of running out. This gives a negative number.', fix: 'Put the wanted safety into NORM.S.INV.' },
        { id: 'z-m4', at: 'z', wrong: 'NORM.S.DIST({a},TRUE)', why: 'You used DIST. It turns a value into a chance.', fix: 'You go from a chance to a value. Use NORM.S.INV.' },
        { id: 'z-m5', at: 'z', wrong: 'NORM.INV({a},{m},{s})', why: 'This is a number of packs, not z.', fix: 'Use NORM.S.INV with only the wanted safety.' },
        { id: 'sl-m1', at: 'sl', wrong: 'SQRT({s}*{L})', why: 'You took the root of the standard deviation too.', fix: 'Only the days go under the root.' },
        { id: 'sl-m2', at: 'sl', wrong: '{m}*SQRT({L})', why: 'You used the average sales.', fix: 'The spread needs the standard deviation per day.' },
        { id: 'sl-m3', at: 'sl', wrong: '{s}/SQRT({L})', why: 'You divided by the root of the days.', fix: 'The spread grows when you wait longer, so multiply.' },
        { id: 'sl-m5', at: 'sl', wrong: '{s}^2*SQRT({L})', why: 'You squared the standard deviation.', fix: 'Use the standard deviation itself.' },
        { id: 'sl-m6', at: 'sl', wrong: '{s}*{L}^2', why: 'You squared the days.', fix: 'Take the square root of the days.' },
        { id: 'sl-m7', at: 'sl', wrong: '{s}*SQRT({L}+1)', why: 'You counted one day too many.', fix: 'Use the lead time as it is given.' },
        { id: 'sl-m8', at: 'sl', wrong: '{s}/{L}', why: 'You divided by the days.', fix: 'Multiply by the square root of the days.' },
        { id: 'ss-m1', at: 'ss', wrong: '{z}+{sl}', why: 'You added z to the spread.', fix: 'Multiply them.' },
        { id: 'ss-m2', at: 'ss', wrong: '{sl}', why: 'You forgot z.', fix: 'Multiply the spread by z.' },
        { id: 'ss-m3', at: 'ss', wrong: '{z}*{s}', why: 'You used the spread of one single day.', fix: 'Use the spread over the whole lead time.' },
        { id: 'ss-m4', at: 'ss', wrong: '{a}*{sl}', why: 'You multiplied by the wanted safety itself.', fix: 'Turn it into z first, then multiply.' },
        { id: 'ss-m5', at: 'ss', wrong: '{z}*{sl}+{m}*{L}', why: 'This is already the reorder point.', fix: 'The safety stock is only the extra: z times the spread.' },
        { id: 'ss-m6', at: 'ss', wrong: '{z}*{sl}/2', why: 'You halved the safety stock.', fix: 'Do not divide by 2: it is z times the spread.' },
        { id: 'ss-m7', at: 'ss', wrong: '{z}*{m}', why: 'You multiplied z by the average sales.', fix: 'Multiply z by the spread over the lead time.' },
        { id: 'ss-m8', at: 'ss', wrong: '(1-{a})*{sl}', why: 'You multiplied by the chance of running out.', fix: 'Turn the wanted safety into z first, then multiply.' },
        { id: 'r-m1', at: 'r', wrong: '{ss}', why: 'This is only the safety stock.', fix: 'Add what you normally sell while you wait.' },
        { id: 'r-m2', at: 'r', wrong: '{m}*{L}+{sl}', why: 'You forgot z.', fix: 'Add the safety stock, not only the spread.' },
        { id: 'r-m3', at: 'r', wrong: '{m}*{L}+{z}', why: 'You added z itself.', fix: 'Add the safety stock: z times the spread.' },
        { id: 'r-m4', at: 'r', wrong: '{m}*{L}+{s}', why: 'You added the spread of one day.', fix: 'Add the safety stock.' },
        { id: 'r-m5', at: 'r', wrong: '{m}*SQRT({L})+{ss}', why: 'You took the root of the days for the normal sales too.', fix: 'The normal sales grow with the days themselves. The root is only for the spread.' },
        { id: 'r-m6', at: 'r', wrong: '{m}/{L}+{ss}', why: 'You divided by the lead time.', fix: 'Multiply the daily sales by the days you wait.' },
        { id: 'r-m7', at: 'r', wrong: '{m}*{L}*{a}+{ss}', why: 'You multiplied the normal sales by the wanted safety.', fix: 'The wanted safety is already inside the safety stock.' },
        { id: 'r-m8', at: 'r', wrong: '({m}+{ss})*{L}', why: 'You counted the safety stock for every day of waiting.', fix: 'Add it only once.' },
        { id: 'r-m9', at: 'r', wrong: '{m}*({L}+1)+{ss}', why: 'You counted one day too many.', fix: 'Use the lead time as it is given.' },
        { id: 'c-m1', at: 'c', wrong: '{ss}*{h}/2', why: 'You halved the safety stock. This is right for a normal order, but the safety stock is there all year.', fix: 'Multiply the full safety stock by the holding cost.' },
        { id: 'c-m2', at: 'c', wrong: '{ss}*{h}*12', why: 'You multiplied by 12. The holding cost is already for a year.', fix: 'Multiply the safety stock by the holding cost once.' },
        { id: 'c-m3', at: 'c', wrong: '{ss}*{h}*365', why: 'You multiplied by the days of the year. The holding cost is already for a year.', fix: 'Multiply the safety stock by the holding cost once.' },
        { id: 'c-m4', at: 'c', wrong: '{ss}*{h}/12', why: 'This is the cost of one month.', fix: 'The question asks for a year.' },
        { id: 'c-m5', at: 'c', wrong: '{ss}*{h}*{L}', why: 'You multiplied by the lead time. The holding cost is for a whole year.', fix: 'Multiply the safety stock by the holding cost once.' },
        { id: 'c-m6', at: 'c', wrong: '{ss}*{h}*{L}/365', why: 'You counted only the days of waiting.', fix: 'The safety stock is there all year.' },
        { id: 'c-m7', at: 'c', wrong: '{ss}/{h}', why: 'You divided by the holding cost.', fix: 'Multiply by it.' },
        { id: 'c-m8', at: 'c', wrong: '{m}*{L}*{h}', why: 'You used the normal sales during the lead time.', fix: 'The question asks only for the safety stock.' },
      ],
      meaning: (v) => `When the shelf is down to about ${n(v('r'), 0)} packs, it is time to order. About ${n(v('ss'), 0)} of them are the safety stock for busy days. The others are for normal sales while the shop waits. The safety stock costs ${n(v('c'), 0)} a year. The last bit of safety is the most expensive: z is 1.645 for 95% and 2.326 for 99%. So going from 95% to 99% needs about 41% more safety stock (2.326 ÷ 1.645 = 1.41).`,
    };
  },
};

// many orders at once: one formula for the whole table
const tableNV = {
  id: 'newsvendor-table', title: 'Find the best order with a table', ch: 'Newsvendor',
  gen(r) {
    const f = firm(r), c = r.step(20, 60, 5), pr = c + r.step(15, 90, 5), sv = r.step(0, 15, 5), mu = r.step(100, 200, 10), sd = Math.round(mu * 0.2), N = 10, st = r.pick([10, 15, 20]), Q = [-2, -1, 0, 1, 2].map((k) => mu + k * st), x = Array.from({ length: N }, () => { let t = 0; for (let i = 0; i < 12; i++) t += r.next(); return Math.round(mu + sd * (t - 6)); }), a = r.pick([1, 2]), b = r.pick([4, 5]), kk = [1, 2, 3, 4, 5];
    const col = (k, g) => (i) => g(`{d.${i}}`, `{$Q.${k}}`);
    return {
      text: `<p>${f} sells flowers at a market. A bunch costs ${c} and sells for ${pr}. ${sv ? `A leftover bunch brings ${sv}.` : 'A leftover bunch brings nothing.'} The sheet has the demand on ${N} simulated days.</p><p>Test five orders: ${Q.join(', ')} bunches. Find the average profit of each order. Which one is best in your table? Then check it with the critical ratio. The demand is normal with a mean of ${mu} and a standard deviation of ${sd}.</p>`,
      how: 'Make a table: one row for each day, one column for each order. Write the profit formula once. Put a $ before the letter of the demand column and a $ before the number of the row with the orders. Then fill it to the right and down.',
      vars: `Cost = ${c} · price = ${pr} · leftover = ${sv} · mean = ${mu} · sd = ${sd} · orders ${Q.join(', ')}`,
      data: [['Cost', K('c', c)], ['Price', K('p', pr)], ['Leftover brings', K('v', sv)], ['Mean demand', K('m', mu)], ['Standard deviation', K('s', sd)], ['Orders to test', ...Q.map((q, k) => K(`Q.${k + 1}`, q))], ['Demand'], ...x.map((v, i) => [K(`d.${i + 1}`, v)])],
      along: 'd',
      steps: [
        ...kk.map((k) => B(`g${k}`, N, `Profit with ${Q[k - 1]} bunches`, col(k, (d, q) => `{$p}*MIN(${d},${q})+{$v}*MAX(${q}-${d},0)-{$c}*${q}`), 'price × sold + leftover value × leftovers − cost × order. With $A8 for the demand and B$6 for the order you can also fill it to the right', 'n2')),
        ...kk.map((k) => S(`a${k}`, `Average with ${Q[k - 1]} bunches`, `AVERAGE({g${k}})`, 'over all days', 'n2')),
        S('best', 'Best order in the table', `INDEX({Q},MATCH(MAX({a1}:{a5}),{a1}:{a5},0))`, 'the order with the highest average', 'int'),
        S('cr', 'Critical ratio', '({p}-{c})/({p}-{v})', 'cost of one too few ÷ both costs added', 'p4'),
        S('nv', 'Best order with the critical ratio', 'NORM.INV({cr},{m},{s})', 'the chance of a demand up to this number is the ratio', 'n2'),
      ],
      check: (v) => { const A = kk.map((k) => v(`a${k}`)), t = [...A].sort((m, q) => q - m); return t[0] - t[1] > 3 && A[a - 1] > 0 && Math.abs(A[a - 1] - A[b - 1]) > 1 && x[0] < Q[0] && x.some((d) => d > Q[4]) && v('cr') > 0.12 && v('cr') < 0.9; }, // day 1 has leftovers in every column
      answers: [{ label: `Average profit with ${Q[a - 1]} bunches`, of: `a${a}`, kind: 'money' }, { label: `Average profit with ${Q[b - 1]} bunches`, of: `a${b}`, kind: 'money', how: 'The same formula in the next columns. Only the order changes.' }, { label: 'Best order in the table', of: 'best', dp: 0, how: 'Take the average of each column. The highest one wins. Give the number of bunches, not the profit.' }, { label: 'Best order with the critical ratio', of: 'nv', how: 'Ratio = (price − cost) ÷ (price − leftover value). Then =NORM.INV(ratio, mean, sd).' },
        { kind: 'choice', make: (v) => { const near = Q.reduce((m, q) => (Math.abs(q - v('nv')) < Math.abs(m - v('nv')) ? q : m), Q[0]) === v('best'), t = `The table says ${v('best')}, the critical ratio says ${n(v('nv'), 0)}.`; return choose('What do you tell the firm?', [[`Order about ${n(v('nv'), 0)}: both ways point to the same place`, near ? `${t} No order in the table is closer to it.` : `${t} Another order in the table is closer to it.`], ['The two ways do not agree: test many more days first', near ? `${t} That is as close as the table can be.` : `${t} Ten days are few, so luck can decide.`], ['Trust only the table, because it uses real days', 'The days are simulated, and ten of them are few.']], near ? 0 : 1, { how: 'Which order in the table is closest to the number from the critical ratio? Is it also the best one in the table?' }); } }],
      slips: [
        ...kk.flatMap((k) => [
          { id: `g${k}-left`, at: `g${k}`, wrong: col(k, (d, q) => `{$p}*MIN(${d},${q})-{$c}*${q}`), why: 'You left out what the leftover bunches bring.', fix: 'Add leftover value × MAX(order − demand, 0).' },
          { id: `g${k}-dem`, at: `g${k}`, wrong: col(k, (d, q) => `{$p}*${d}+{$v}*MAX(${q}-${d},0)-{$c}*${q}`), why: 'On busy days you sold more bunches than you had.', fix: 'Sold is the smaller number: MIN(demand, order).' },
          { id: `g${k}-cost`, at: `g${k}`, wrong: col(k, (d, q) => `{$p}*MIN(${d},${q})+{$v}*MAX(${q}-${d},0)-{$c}*MIN(${d},${q})`), why: 'You paid only for the bunches you sold.', fix: 'You pay for the whole order: cost × order.' },
          { id: `g${k}-neg`, at: `g${k}`, wrong: col(k, (d, q) => `{$p}*MIN(${d},${q})+{$v}*(${q}-${d})-{$c}*${q}`), why: 'On busy days your leftovers are below 0.', fix: 'Use MAX(order − demand, 0).' },
          { id: `g${k}-all`, at: `g${k}`, wrong: col(k, (d, q) => `({$p}-{$c})*${q}`), why: 'You sold the whole order every day. But on quiet days some bunches are left.', fix: 'Sold is the smaller number: MIN(demand, order).' },
        ].filter((o) => sv || !/-(left|neg)$/.test(o.id))),
        { id: 'best-money', at: 'best', wrong: 'MAX({a1}:{a5})+0', why: 'This is the highest average profit. The question asks for the order.', fix: 'Take the order at the top of this column.' },
        { id: 'nv-turn', at: 'cr', wrong: '({c}-{v})/({p}-{v})', why: 'You put the cost of one too many on top.', fix: 'The cost of one too few (price − cost) goes on top.' },
        { id: 'nv-price', at: 'cr', wrong: '({p}-{c})/{p}', why: 'You divided by the price.', fix: 'Divide by both costs added: price − leftover value.' },
        { id: 'nv-swap', at: 'nv', wrong: 'NORM.INV({cr},{s},{m})', why: 'You swapped the mean and the standard deviation.', fix: 'The order is: ratio, mean, standard deviation.' },
        { id: 'nv-share', at: 'nv', wrong: '{cr}*{m}', why: 'You multiplied the mean by the ratio. But the ratio is a chance, not a share of the demand.', fix: 'Use =NORM.INV(ratio, mean, sd).' },
      ].filter((o) => sv || o.id !== 'nv-price'),
      meaning: (v) => `In the table, ${n(v('best'), 0)} bunches earn the most. The critical ratio is ${v('cr').toFixed(2)}, and it gives ${n(v('nv'), 0)} bunches. The table works for every kind of demand and every rule, for example a limit on the order. The formula is fast, but it needs normal demand. In a report, show both. And use 1,000 days or more in the table.`,
    };
  },
};

const talks = [
  ['When do you use the EOQ, and when the newsvendor model?', ['Newsvendor: you order once, and leftovers lose value', 'EOQ: you sell all year and can order again', 'Newsvendor balances one too few against one too many', 'EOQ balances delivery cost against storage cost'], 'If I can order only once, like Christmas trees, I use the newsvendor model. It asks what is worse: one tree too few or one too many. If I sell the same screws all year, I use the EOQ. Then nothing is lost, and I only balance the cost of deliveries against the cost of storage.'],
  ['Your report says: “We are 95% safe with this reorder point.” What does it mean?', ['In 95% of the waiting times the shop does not run out', 'It is not 95% of the customers', 'More safety costs more stock, and the last percent are the most expensive', 'The number depends on the spread of the demand'], 'Each time we wait for a delivery, there is a 95% chance that the stock lasts. So in about one of twenty waiting times we run out. It does not mean that 5% of the customers go home without the product. That number is much smaller, because even then most customers were served before.'],
  ['The supplier sells only full pallets, so you must order 20% more than the EOQ. Is that a problem?', ['No, the cost curve is flat near the EOQ', '20% more raises the yearly cost by less than 2%', 'You need more space, and fresh goods can get old', 'A discount for full pallets can be worth it'], 'That is no big problem. The cost curve is almost flat around the best order. With 20% more, the yearly cost of ordering and storing rises by less than 2%. I would only check that we have the space, and that the goods stay fresh long enough.'],
  ['You assumed normal demand. What if this is wrong?', ['The critical ratio stays right, only the way from ratio to order changes', 'Take a list of real past demands and read the order from it', 'Or simulate many days and test several orders', 'Say in the report that it is an assumption'], 'The critical ratio does not need the bell curve. It only says how sure I want to be. If the demand is not normal, I take the real sales of past seasons, sort them, and read the amount that was enough in this share of the cases. I can also test several orders on simulated days and compare the average profit.'],
];

const bank = [
  ['When does the newsvendor model fit?', [['You order once, before you know the demand', 'Like a season, a festival or fresh food.'], ['You can order again every day, and goods arrive at once', 'Then you need a reorder point.'], ['You know the demand for sure', 'Then you simply order the demand.'], ['Leftovers can be sold at full price next year', 'Then one too many costs almost nothing.']]],
  ['The profit margin (price minus cost) of a product goes up. What happens to the best order?', [['It goes up', 'Running out now costs more, so you want to be safer.'], ['It goes down', 'It is the other way round.'], ['It stays at the average demand', 'It only equals the average when both mistakes cost the same.'], ['It doubles', 'It goes up, but not by a fixed factor.']]],
  ['Critical ratio = 0.5, normal demand. How much do you order?', [['Exactly the average demand', 'Half of the bell curve lies below the mean.'], ['Half of the average demand', '0.5 is a chance, not a share of the demand.'], ['More than the average', 'That needs a ratio above 0.5.'], ['Nothing', 'A ratio of 0 would mean that.']]],
  ['The demand becomes four times as high. What happens to the EOQ?', [['It doubles', 'The demand is under a square root.'], ['It becomes four times as high', 'You forgot the square root.'], ['It stays the same', 'More sales do need larger orders.'], ['It halves', 'Higher demand gives larger orders, not smaller.']]],
  ['Why do you need a safety stock?', [['Demand can be higher than normal while you wait', 'With no spread, you would need none.'], ['The deliveries are expensive, so you want few of them', 'That is what the EOQ is about.'], ['The average demand is unknown', 'You know the average. The problem is the spread around it.'], ['The supplier gives a discount for large orders', 'That has nothing to do with safety.']]],
  ['What is the cost of one too many (Co) for a festival T-shirt?', [['Its cost, minus what you get for it later', 'Only this money is really lost.'], ['The selling price, because you did not sell it', 'You never had that money.'], ['The price minus the cost', 'That is the cost of one too few.'], ['Zero, because you still have the T-shirt', 'Only if you get your full cost back.']]],
  ['The lead time grows from 4 to 9 days. What happens to the safety stock?', [['It becomes 1.5 times as large', '√9 ÷ √4 = 3 ÷ 2.'], ['It becomes 2.25 times as large', 'That is 9 ÷ 4. You forgot the root.'], ['It grows by 5 days of sales', 'Safety stock follows the spread, not the average sales.'], ['It stays the same', 'More days mean more that can go wrong.']]],
  ['You order 10% more than the EOQ. What happens to the total cost?', [['It rises by less than 1%', 'The cost curve is flat near the EOQ. So a round number is fine.'], ['It rises by 10%', 'Holding goes up, but you also order less often.'], ['It falls by about 10%', 'The EOQ is the cheapest, so no other order is cheaper.'], ['It doubles', 'The curve is very flat near the EOQ.']]],
  ['A shop wants to be 99% safe instead of 95%. How much more safety stock does it need?', [['About 41% more', '2.326 ÷ 1.645 = 1.41.'], ['About 4% more', 'The last few percent are the expensive ones.'], ['Exactly twice as much', 'z goes from 1.645 to 2.326.'], ['None, only faster deliveries', 'With the same lead time you need more stock.']]],
  ['Which product fits the EOQ best?', [['Screws that sell evenly all year', 'You can order them again and again.'], ['Sushi that must be sold today', 'You order once for the day: newsvendor.'], ['A calendar for next year', 'You order once for the season: newsvendor.'], ['T-shirts for one concert', 'You order once: newsvendor.']]],
  ['Demand is 120, you ordered 100, price 30, cost 10. What is the profit?', [['2,000', '30 × 100 − 10 × 100.'], ['2,600', 'You cannot sell 120 when you have only 100.'], ['2,400', 'This is 120 × 20, but you have only 100 to sell.'], ['1,600', 'Missed sales are gone, but you do not pay for them.']]],
  ['What does “95% safe” mean for the reorder point?', [['In 95% of the waiting times you do not run out', 'In about 1 of 20 waiting times you do.'], ['95% of all the customers get what they want', 'This share is normally even higher. It is a different number.'], ['The store is 95% full all the time', 'It says nothing about how full the store is.'], ['The delivery arrives on time in 95% of the cases', 'It is about the demand, not about the truck.']]],
];

export default topic(6, 'How much should you order?', 'Newsvendor · simulation · EOQ · safety stock', recap, [listNV, normNV, simNV, tableNV, eoq, rop, oral('oral-orders', 'Say it out loud: your order', talks), quiz('quiz-orders', 'Quick quiz: orders and stock', bank)]);
