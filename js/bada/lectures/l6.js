// Topic 6: how much to order. Newsvendor and simple inventory models.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, topic, chart, firm } from '../kit.js';

const cost = (k) => Array.from({ length: 40 }, (_, i) => { const q = 20 + i * 12; return [q, k === 'o' ? 20000 / q : k === 'h' ? q / 2 : 20000 / q + q / 2]; }).filter((q) => q[1] < 520);
const recap = `
<h3>The newsvendor problem</h3>
<div class="formulas">
  <div>A shop must order <b>before</b> it knows the demand, and it can only order <b>once</b>: newspapers, Christmas trees, summer clothes, fresh bread. Order too few and you lose sales. Order too many and you are left with things nobody wants.</div>
  <div class="fx">Cost of one too few: Cu = price − cost</div>
  <div class="fx">Cost of one too many: Co = cost − what you get for a leftover</div>
  <div class="fx">Critical ratio = Cu ÷ (Cu + Co)</div>
  <div>Order the amount where <b>P(demand ≤ order) = critical ratio</b>. With a high margin the ratio is high, so you order a lot. With a low margin you order little.</div>
</div>
<h3>In Excel</h3>
<div class="formulas">
  <div><b>Normal demand:</b> <code>=NORM.INV(ratio, mean, sd)</code></div>
  <div><b>Demand from a list:</b> add up the probabilities from the smallest demand. Take the first demand where the sum <b>reaches</b> the ratio.</div>
  <div>Example: price 50, cost 20, leftover 5. Cu = 30, Co = 15. Ratio = 30 ÷ 45 = 0.667. With mean 100 and sd 20: =NORM.INV(0.667,100,20) = <b>109</b>. You order more than the average, because running out hurts more than a leftover.</div>
</div>
<h3>Goods you sell all year: EOQ</h3>
<div class="formulas">
  <div>If you order often, you pay for many deliveries. If you order seldom, the store is full and that costs money too. The <b>economic order quantity</b> is the best balance.</div>
  <div class="fx">EOQ = √( 2 × yearly demand × cost per order ÷ yearly holding cost per unit )</div>
</div>
${chart({ series: [{ pts: cost('t'), c: 'clay', name: 'total', at: 30, dy: -8 }, { pts: cost('o'), c: 'thin', name: 'deliveries', at: 32, dy: 16 }, { pts: cost('h'), c: 'thin', name: 'holding', at: 24, dy: 18, dx: 20 }], marks: [[200, 200, 'EOQ', 0, 20, 'middle']], x: 'units per order', y: 'cost per year' })}
<h3>When to order: the reorder point</h3>
<div class="formulas">
  <div>The new goods need some days to arrive (the <b>lead time</b>). Order when the stock falls to:</div>
  <div class="fx">Reorder point = demand during the lead time + safety stock</div>
  <div class="fx">Safety stock = z × sd per day × √(lead time)</div>
  <div>z comes from how often you want to be safe: <code>=NORM.S.INV(0.95)</code> = 1.645 for 95%.</div>
</div>
<p class="tip">Never add up standard deviations over days. The spread grows with the <b>square root</b> of the number of days, because good and bad days partly even out.</p>`;

const listNV = {
  id: 'newsvendor-list', title: 'Order once: how many Christmas trees?', ch: 'Newsvendor',
  gen(r) {
    const f = firm(r), c = r.step(80, 160, 10), pr = c + r.step(60, 260, 20), sv = r.step(0, 40, 10), lo = r.step(100, 300, 20), st = r.pick([20, 40, 50]), D = [0, 1, 2, 3, 4].map((i) => lo + i * st), P = r.shuffle([[0.1, 0.2, 0.35, 0.2, 0.15], [0.15, 0.25, 0.3, 0.2, 0.1], [0.05, 0.25, 0.4, 0.2, 0.1], [0.2, 0.25, 0.25, 0.2, 0.1], [0.1, 0.15, 0.3, 0.25, 0.2]])[0];
    return {
      text: `<p>${f} sells Christmas trees and can order only once. A tree costs ${c} and sells for ${pr}. After Christmas, a leftover tree brings ${sv ? `only ${sv}` : 'nothing'}. The expected demand:</p>${table(['Trees', ...D], [['Probability', ...P.map(ps)]])}<p>Find the critical ratio and the best number of trees to order. What is the expected profit with this order?</p>`,
      how: 'First ask: what does one tree too few cost me, and what does one tree too many cost me? This gives the critical ratio. Then add up the probabilities from the left until the sum reaches the ratio.',
      vars: `Cost = ${c} · price = ${pr} · leftover = ${sv}`,
      data: [['Cost of a tree', K('c', c)], ['Price', K('p', pr)], ['Leftover brings', K('v', sv)], ['Demand', 'Probability'], ...D.map((x, i) => [K(`d.${i + 1}`, x), K(`q.${i + 1}`, P[i])])],
      along: 'd',
      steps: [
        S('cu', 'Cost of one too few (Cu)', '{p}-{c}', 'the profit you miss', 'num'), S('co', 'Cost of one too many (Co)', '{c}-{v}', 'what you lose on a leftover', 'num'),
        S('cr', 'Critical ratio', '{cu}/({cu}+{co})', 'how safe you want to be', 'p4'),
        B('F', 5, 'Probabilities added up', (i) => `SUM({$q.1}:{q.${i}})`, 'the chance that demand is this high or lower', 'num'),
        S('Q', 'Best order', 'INDEX({d},COUNTIF({F},"<"&{cr})+1)', 'the first demand where the sum reaches the ratio', 'int'),
        B('g', 5, 'Profit at this demand', (i) => `{$p}*MIN({d.${i}},{$Q})+{$v}*MAX({$Q}-{d.${i}},0)-{$c}*{$Q}`, 'sold trees, leftovers, minus all trees bought', 'n2'),
        S('e', 'Expected profit', 'SUMPRODUCT({q},{g})', 'averaged with the probabilities', 'n2'),
      ],
      check: (v) => { for (let i = 1; i <= 5; i++) if (Math.abs(v(`F.${i}`) - v('cr')) < 0.02) return false; return v('e') > 0; },
      answers: [{ label: 'Critical ratio', of: 'cr', dp: 3 }, { label: 'Best number of trees', of: 'Q', how: 'Make a column with the added-up probabilities. Go down until the number is at or above the critical ratio. Order that demand.' }, { label: 'Expected profit', of: 'e', kind: 'money', how: 'For each demand: trees sold = the smaller of demand and order. Leftovers = order minus sold. Work out the profit in each row, and average with the probabilities.' }],
      slips: [
        { at: 'cr', wrong: '{co}/({cu}+{co})', why: 'You turned the two costs around.', fix: 'The cost of one too few (Cu) goes on top. A high margin must give a high ratio.' },
        { at: 'co', wrong: '{c}', why: 'You forgot that a leftover still brings some money.', fix: 'Cost of one too many = cost − leftover value.' },
        { at: 'cr', wrong: '{cu}/{p}', why: 'This is margin divided by price. It is only right when a leftover brings nothing.', fix: 'Use Cu ÷ (Cu + Co).' },
        { at: 'Q', wrong: 'SUMPRODUCT({d},{q})', why: 'This is the average demand.', fix: 'The best order depends on the critical ratio. Look for it in the added-up probabilities.' },
        { at: 'e', wrong: 'AVERAGE({g})', why: 'You gave all demands the same weight.', fix: 'Use the probabilities as weights: SUMPRODUCT.' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$Q})`, why: 'You forgot the trees that are left over.', fix: 'You pay for all trees you order. Add what the leftovers bring.' },
      ].filter((x) => sv > 0 || !(x.at === 'co' || x.wrong === '{cu}/{p}')),
      meaning: (v) => `The firm accepts to run out of trees sometimes. With this order, the chance of having enough is at least ${p(v('cr'), 0)}.`,
    };
  },
};

const normNV = {
  id: 'newsvendor-normal', title: 'Order once with normal demand', ch: 'Newsvendor',
  gen(r) {
    const f = firm(r), c = r.step(100, 300, 20), pr = c + r.step(80, 500, 20), sv = Math.round(c * r.step(0.2, 0.7, 0.1) / 10) * 10, mu = r.step(400, 2000, 100), sd = Math.round(mu * r.step(0.15, 0.35, 0.05) / 10) * 10;
    return {
      text: `<p>${f} orders winter jackets in May for the whole season. A jacket costs ${c} and sells for ${pr}. In January the leftovers go for ${sv}. The demand is normal with a mean of ${n(mu, 0)} and a standard deviation of ${sd}.</p><p>What does one jacket too few cost? And one too many? How many jackets should the firm order? What would it order if leftovers brought 0?</p>`,
      how: 'Find the two costs first. Their ratio tells you how sure you want to be that everybody gets a jacket. Then NORM.INV turns this chance into a number of jackets.',
      vars: `Cost = ${c} · price = ${pr} · leftover = ${sv} · mean = ${n(mu, 0)} · sd = ${sd}`,
      data: [['Cost', K('c', c)], ['Price', K('p', pr)], ['Leftover brings', K('v', sv)], ['Mean demand', K('m', mu)], ['Standard deviation', K('s', sd)]],
      steps: [
        S('cu', 'Cost of one too few (Cu)', '{p}-{c}', 'the profit you miss', 'num'), S('co', 'Cost of one too many (Co)', '{c}-{v}', 'the loss on a leftover', 'num'),
        S('cr', 'Critical ratio', '{cu}/({cu}+{co})', 'the chance of having enough that you aim for', 'p4'),
        S('Q', 'Best order', 'NORM.INV({cr},{m},{s})', 'the demand with this chance to its left', 'n2'),
        S('cr0', 'Critical ratio if leftovers bring 0', '{cu}/({cu}+{c})', 'now one too many costs the full cost price', 'p4'),
        S('Q0', 'Best order if leftovers bring 0', 'NORM.INV({cr0},{m},{s})', 'the same step with the new ratio', 'n2'),
      ],
      check: (v) => Math.abs(v('cr') - 0.5) > 0.03,
      answers: [{ label: 'Cost of one too few', of: 'cu', kind: 'money' }, { label: 'Cost of one too many', of: 'co', kind: 'money' }, { label: 'Best order', of: 'Q', how: 'Critical ratio = cost of one too few ÷ (both costs added). Then use =NORM.INV(ratio, mean, sd).' }, { label: 'Best order if leftovers bring 0', of: 'Q0', how: 'Only the cost of one too many changes. Work out the new ratio and use NORM.INV again.' }],
      slips: [
        { at: 'cr', wrong: '{co}/({cu}+{co})', why: 'You put the wrong cost on top.', fix: 'The cost of one too few goes on top.' },
        { at: 'co', wrong: '{c}', why: 'You forgot that a leftover still brings money.', fix: 'One too many costs you: cost − leftover value.' },
        { at: 'co', wrong: '{p}-{v}', why: 'You used the price. But you never paid the price, you paid the cost.', fix: 'One too many costs you: cost − leftover value.' },
        { at: 'cu', wrong: '{p}', why: 'You used the full price.', fix: 'You also save the cost of the jacket you do not have. You only miss the margin: price − cost.' },
        { at: 'Q', wrong: '{cr}*{m}', why: 'You multiplied the mean by the ratio.', fix: 'The ratio is a chance. Turn it into jackets with NORM.INV(ratio, mean, sd).' },
        { at: 'Q', wrong: '{m}', why: 'You ordered the average demand.', fix: 'That is only best when one too few and one too many cost the same.' },
      ],
      meaning: (v) => `The ratio is ${p(v('cr'), 0)}. It is ${v('cr') > 0.5 ? 'above 50%, so the firm orders more than the average demand' : 'below 50%, so the firm orders less than the average demand'}. If leftovers are worth nothing, it must be more careful and orders less.`,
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
        B('g', N, 'Profit of plan A', (i) => `{$p}*MIN({d.${i}},{$a})+{$v}*MAX({$a}-{d.${i}},0)-{$c}*{$a}`, 'sold, leftover, minus the cost of all cakes', 'n2'),
        B('h', N, 'Profit of plan B', (i) => `{$p}*MIN({d.${i}},{$b})+{$v}*MAX({$b}-{d.${i}},0)-{$c}*{$b}`, 'the same with the other amount', 'n2'),
        S('ga', 'Average profit of plan A', 'AVERAGE({g})', 'over all days', 'n2'), S('ha', 'Average profit of plan B', 'AVERAGE({h})', 'over all days', 'n2'),
      ],
      check: (v) => Math.abs(v('ga') - v('ha')) > 5 && v('ga') > 0,
      answers: [{ label: 'Profit of plan A on day 1', of: 'g.1', kind: 'money' }, { label: `Average profit of plan A (${q1} cakes)`, of: 'ga', kind: 'money', how: 'Fill your formula down for all days, then take the average.' }, { label: `Average profit of plan B (${q2} cakes)`, of: 'ha', kind: 'money', how: 'Make a second column. Only the number of cakes baked changes.' },
        { kind: 'choice', make: (v) => { const A = v('ga') > v('ha'); return choose('Which plan do you choose, if only the average counts?', [[`Plan A: ${q1} cakes`, A ? 'It has the higher average on these days.' : 'It has the lower average on these days.'], [`Plan B: ${q2} cakes`, A ? 'It has the lower average on these days.' : 'It has the higher average on these days.']], A ? 0 : 1); } }],
      slips: [
        { at: 'g', wrong: (i) => `({$p}-{$c})*{$a}`, why: 'You sold every cake on every day.', fix: 'You can never sell more than the demand: MIN(demand, baked).' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$a})`, why: 'You only paid for the cakes you sold.', fix: 'You pay for all cakes you bake. Leftovers bring only the next-day price.' },
        { at: 'h', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$b})`, why: 'You only paid for the cakes you sold.', fix: 'You pay for all cakes you bake. Leftovers bring only the next-day price.' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*{d.${i}}`, why: 'You sold more cakes than you baked on busy days.', fix: 'Use MIN(demand, baked) for the cakes sold.' },
      ],
      meaning: 'In a real report you would test many amounts with 1,000 days or more. Use the same random days for every plan. Then the difference comes from the plan, not from luck.',
    };
  },
};

const eoq = {
  id: 'eoq', title: 'How much to order at a time (EOQ)', ch: 'Inventory',
  gen(r) {
    const f = firm(r), D = r.step(2000, 20000, 500), k = r.step(200, 900, 50), c = r.step(40, 200, 10), h = r.step(0.1, 0.3, 0.05), now = r.pick([1, 2, 4, 12]);
    return {
      text: `<p>${f} sells ${n(D, 0)} bags of coffee a year, about the same every day. Each delivery costs ${k}, no matter how large it is. A bag costs ${c}. Keeping a bag for one year costs ${ps(h)} of its value.</p><p>How many bags should the firm order each time? How many orders is that a year? What do deliveries and storage cost together per year?</p>`,
      how: 'Two costs pull in different directions: many small orders cost deliveries, few large orders cost storage. The EOQ formula finds the balance. On average, half an order is in the store.',
      vars: `D = ${n(D, 0)} a year · cost per order = ${k} · holding cost per bag = ${ps(h)} × ${c}`,
      data: [['Bags per year', K('D', D)], ['Cost per delivery', K('k', k)], ['Cost of a bag', K('c', c)], ['Holding cost per year', K('i', h)]],
      steps: [
        S('h', 'Holding cost per bag and year', '{i}*{c}', 'a percentage of the value', 'n2'), S('q', 'Best order size (EOQ)', 'SQRT(2*{D}*{k}/{h})', 'the EOQ formula', 'n2'),
        S('o', 'Orders per year', '{D}/{q}', 'yearly demand divided by the order size', 'n2'), S('t', 'Deliveries and storage per year', '{o}*{k}+{q}/2*{h}', 'orders times delivery cost, plus half an order in the store', 'n2'),
      ],
      answers: [{ label: 'Best order size (bags)', of: 'q' }, { label: 'Orders per year', of: 'o', how: 'How many orders of this size do you need for the whole year?' }, { label: 'Deliveries and storage per year', of: 't', kind: 'money', how: 'Deliveries: orders per year × cost per delivery. Storage: average stock (half an order) × holding cost per bag.' }],
      slips: [
        { at: 'h', wrong: '{i}', why: 'You used the percentage itself as the holding cost.', fix: 'Multiply it by the cost of a bag to get DKK per bag.' },
        { at: 'q', wrong: 'SQRT({D}*{k}/{h})', why: 'You forgot the 2 in the formula.', fix: 'EOQ = √(2 × demand × order cost ÷ holding cost).' },
        { at: 'q', wrong: '2*{D}*{k}/{h}', why: 'You forgot the square root.', fix: 'Put SQRT( ) around it.' },
        { at: 't', wrong: '{o}*{k}+{q}*{h}', why: 'You stored a full order all year.', fix: 'The stock goes from a full order down to 0. On average it is half an order.' },
        { at: 't', wrong: '{o}*{k}', why: 'You only counted the deliveries.', fix: 'Add the storage: half an order × holding cost per bag.' },
      ],
      meaning: 'At the best order size, deliveries and storage cost exactly the same. This is a quick check of your answer. Being a little off is not a disaster: the total cost curve is flat near the best point.',
    };
  },
};

const rop = {
  id: 'reorder-point', title: 'When to order again: safety stock', ch: 'Inventory',
  gen(r) {
    const f = firm(r), m = r.step(20, 120, 5), sd = Math.max(4, Math.round(m * r.step(0.2, 0.4, 0.05))), L = r.pick([4, 5, 7, 9, 10, 14]), sl = r.pick([0.9, 0.95, 0.98, 0.99]), h = r.step(5, 40, 5);
    return {
      text: `<p>A shop of ${f} sells on average ${m} packs of nappies a day, with a standard deviation of ${sd} a day. A new delivery needs ${L} days. The shop wants to be ${ps(sl)} sure that it does not run out while it waits. Keeping one pack for a year costs ${h}.</p><p>How large should the safety stock be? At which stock level should the shop order again? What does the safety stock cost per year?</p>`,
      how: 'While you wait for the goods, you sell the daily demand times the number of days. But some weeks are busier. The safety stock is the extra for those. It depends on how safe you want to be (z) and on the spread over all the days you wait.',
      vars: `Mean = ${m} a day · sd = ${sd} a day · lead time = ${L} days · wanted safety = ${ps(sl)}`,
      data: [['Mean per day', K('m', m)], ['Standard deviation per day', K('s', sd)], ['Lead time in days', K('L', L)], ['Wanted safety', K('a', sl)], ['Holding cost per pack', K('h', h)]],
      steps: [
        S('z', 'z for the wanted safety', 'NORM.S.INV({a})', 'how many standard deviations to add', 'p4'), S('sl', 'Spread over the lead time', '{s}*SQRT({L})', 'grows with the root of the days', 'n2'),
        S('ss', 'Safety stock', '{z}*{sl}', 'the extra for busy days', 'n2'), S('r', 'Reorder point', '{m}*{L}+{ss}', 'normal sales while you wait, plus the extra', 'n2'), S('c', 'Safety stock cost per year', '{ss}*{h}', 'it is in the store all year', 'n2'),
      ],
      answers: [{ label: 'Safety stock (packs)', of: 'ss' }, { label: 'Reorder point (packs)', of: 'r', how: 'Add what you normally sell during the lead time to the safety stock.' }, { label: 'Safety stock cost per year', of: 'c', kind: 'money', how: 'The safety stock is there all year, so multiply it by the holding cost per pack.' }],
      slips: [
        { at: 'sl', wrong: '{s}*{L}', why: 'You multiplied the standard deviation by the number of days.', fix: 'Use the square root of the days. Busy and quiet days partly even out.' },
        { at: 'sl', wrong: '{s}', why: 'You used the spread of one single day.', fix: 'You wait several days. Multiply by √(lead time).' },
        { at: 'z', wrong: '{a}', why: 'You used the percentage itself as z.', fix: 'Turn it into z first: =NORM.S.INV(percentage).' },
        { at: 'r', wrong: '{m}*{L}', why: 'This is only the normal demand while you wait. Then you run out half of the time.', fix: 'Add the safety stock.' },
        { at: 'r', wrong: '{m}+{ss}', why: 'You counted the demand of one day only.', fix: 'Multiply the daily demand by the lead time.' },
      ],
      meaning: (v) => `When the shelf is down to about ${n(v('r'), 0)} packs, it is time to order. The last bit of safety is the most expensive: going from 95% to 99% needs about 40% more safety stock.`,
    };
  },
};

const bank = [
  ['When does the newsvendor model fit?', [['You order once, before you know the demand', 'Like a season, a festival or fresh food.'], ['You can order again every day', 'Then you need a reorder point.'], ['You know the demand for sure', 'Then you simply order the demand.'], ['Leftovers can be sold at full price next year', 'Then one too many costs almost nothing.']]],
  ['The profit margin on a product goes up. What happens to the best order?', [['It goes up', 'Running out now costs more, so you want to be safer.'], ['It goes down', 'It is the other way round.'], ['It stays at the average demand', 'It only equals the average when both mistakes cost the same.'], ['It doubles', 'It goes up, but not by a fixed factor.']]],
  ['Critical ratio = 0.5, normal demand. How much do you order?', [['Exactly the average demand', 'Half of the bell curve lies below the mean.'], ['Half of the average demand', '0.5 is a chance, not a share of the demand.'], ['More than the average', 'That needs a ratio above 0.5.'], ['Nothing', 'A ratio of 0 would mean that.']]],
  ['The demand becomes four times as high. What happens to the EOQ?', [['It doubles', 'The demand is under a square root.'], ['It becomes four times as high', 'You forgot the square root.'], ['It stays the same', 'More sales do need larger orders.'], ['It halves', 'Higher demand gives larger orders, not smaller.']]],
  ['Why do you need a safety stock?', [['Because the demand while you wait can be higher than normal', 'With no spread, you would need none.'], ['Because the deliveries are expensive', 'That is what the EOQ is about.'], ['Because the average demand is unknown', 'You know the average. The problem is the spread around it.'], ['To get a quantity discount', 'That has nothing to do with safety.']]],
  ['What is a cost of one too many (Co) for a festival T-shirt?', [['What it cost, minus what you get for it later', 'Only this money is really lost.'], ['The selling price', 'You never had that money.'], ['The price minus the cost', 'That is the cost of one too few.'], ['Zero', 'Only if you get your full cost back.']]],
];

export default topic(6, 'How much should you order?', 'Newsvendor · simulation · EOQ · safety stock', recap, [listNV, normNV, simNV, eoq, rop, quiz('quiz-orders', 'Quick quiz: orders and stock', bank)]);
