// Topic 9: demand curves and the best price.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, pick, quiz, topic, chart, firm } from '../kit.js';

const recap = `
<h3>Price and demand</h3>
<div class="formulas">
  <div>When the price goes up, fewer people buy. A <b>demand curve</b> writes this as a formula. Then you can work out the profit at any price, and find the best one.</div>
</div>
<h3>A straight line</h3>
<div class="formulas">
  <div class="fx">q = a − b × p</div>
  <div>a = units you would give away at price 0. b = units you lose when the price goes up by 1.</div>
  <div>In Excel, from old data: <code>b = -SLOPE(units, prices)</code> and <code>a = INTERCEPT(units, prices)</code>. Units come first, prices second. SLOPE is negative, because the line goes down. The minus in front turns it into the number of units you lose.</div>
  <div><b>R²</b> = <code>RSQ(units, prices)</code> tells how much of the ups and downs in the sales the price explains: 1 = all, 0 = nothing. If R² is low, other things matter more: season, ads, competitors.</div>
  <div class="fx">Profit = (p − c) × q &nbsp;·&nbsp; Best price: p* = (a ÷ b + c) ÷ 2</div>
  <div>a ÷ b is the price where nobody buys any more. So the best price lies exactly in the middle between your unit cost and this highest price. The fixed cost (rent) is not in the formula: it is the same at every price, so it does not change the best price.</div>
  <div>Look at the prices you have really tried. A best price <b>between</b> them is quite safe. If it lies <b>outside</b> them, be careful: nobody knows if the line goes on like this. Test a price in that direction first. This is true for every kind of demand curve.</div>
  <div>Example (the picture below): a = 200, b = 2, c = 20. Nobody buys at 200 ÷ 2 = 100. Best price = (100 + 20) ÷ 2 = <b>60</b>. Units = 200 − 2 × 60 = 80. Profit = (60 − 20) × 80 = <b>3,200</b>.</div>
</div>
${chart({ series: [{ pts: Array.from({ length: 31 }, (_, i) => { const x = 10 + i * 3; return [x, (x - 20) * (200 - 2 * x)]; }), c: 'sage' }], marks: [[60, 3200, 'best price', 0, -10, 'middle'], [20, 0, 'price = cost: profit 0', 14, 5], [100, 0, 'nobody buys', -14, 5, 'end']], x: 'price', y: 'profit' })}
<h3>Elasticity</h3>
<div class="formulas">
  <div class="fx">Elasticity = change of units in % ÷ change of price in %</div>
  <div>−2 means: a price rise of 1% costs you about 2% of the units. The further below 0, the more the customers react to the price.</div>
  <div class="fx">Constant elasticity: q = k × p<sup>e</sup> &nbsp;·&nbsp; e = ln(q₂ ÷ q₁) ÷ ln(p₂ ÷ p₁)</div>
  <div>e = the elasticity. (It is not the fixed number 2.718 that belongs to ln.) p₁, q₁ = price and units before the change. p₂, q₂ = after it. k = a fixed number that shows how large the market is. You do not need it to find the best price.</div>
  <div>Why ln? From 100 to 120 is +20%, but from 120 back to 100 is −17%. So the result with plain percentages depends on where you start. With ln both ways give the same e.</div>
  <div class="fx">Best price: p* = c × e ÷ (1 + e) &nbsp; (only when e is below −1)</div>
  <div>Example with cost c = 80: e = −2 gives 80 × (−2) ÷ (−1) = <b>160</b>. e = −3 gives 80 × (−3) ÷ (−2) = <b>120</b>. Customers who react more get a lower price.</div>
  <div>Is e between −1 and 0, for example −0.5? Then a price rise loses only few units. You take in more money and have fewer units to pay for. So <b>raise the price</b>. There is no best price in the formula, because more is always better here.</div>
</div>
<h3>Two products that compete</h3>
<div class="formulas">
  <div>If one phone gets more expensive, some people buy the other one. Then you must find both prices <b>together</b>. Price × units is a curve, not a straight line. So use Solver with the method <b>GRG Nonlinear</b>, which is made for smooth curves. Simplex LP only works for straight lines.</div>
</div>
<h3>Two-part tariff</h3>
<div class="formulas">
  <div>A gym takes an entry fee <b>and</b> a price per visit. The idea: set the price per unit equal to your cost, so people use it a lot. Then take their gain with the fee.</div>
  <div>The <b>gain</b> is what a customer would pay for all units, minus what they really pay. For the first visit they would pay almost the highest price. For the last visit they would pay just the price you ask. In a picture this gap is a triangle, so there is a ½ in the formula:</div>
  <div class="fx">Gain of the customer = ½ × (highest price − price) × units</div>
  <div>In real life some people use a lot and some only a little. The fee brings money from everybody, also from <b>light users</b>. A price per unit that is above the cost brings extra money from <b>heavy users</b>. So phone companies often take both.</div>
</div>
<p class="tip">Always check the units: the price in the formula must be in the same unit as in the data (DKK or 1,000 DKK).</p>`;

const line = {
  id: 'price-two-points', title: 'From two prices to the best price', ch: 'Demand curve',
  gen(r) {
    const f = firm(r), b = r.step(2, 12, 1), c = r.step(40, 120, 10), p1 = c + r.step(20, 60, 10), p2 = p1 + r.step(10, 40, 10), top = Math.max(p2 + 20, 2 * (p1 + r.step(0, 60, 5)) - c), a = b * top, q1 = a - b * p1, q2 = a - b * p2;
    return {
      text: `<p>${f} sells backpacks. At a price of ${p1} it sold ${q1} a week. At a price of ${p2} it sold ${q2} a week. A backpack costs ${c} to buy. Assume that demand is a straight line.</p><p>How many units are lost for each 1 DKK? What is the best price, and what profit per week does it give?</p>`,
      how: 'Two points make a line. First find how many units you lose per 1 DKK (b). Then find the units at price 0 (a). With a and b you can use the best-price formula.',
      vars: `(price, units): (${p1}, ${q1}) and (${p2}, ${q2}) · unit cost c = ${c}`,
      data: [['', 'Price', 'Units'], ['Before', K('p1', p1), K('q1', q1)], ['After', K('p2', p2), K('q2', q2)], ['Unit cost', K('c', c)]],
      steps: [
        S('b', 'Units lost per 1 DKK (b)', '({q1}-{q2})/({p2}-{p1})', 'change in units divided by change in price', 'num'),
        S('a', 'Units at price 0 (a)', '{q1}+{b}*{p1}', 'go from the first price down to 0. Each 1 DKK less brings b more units', 'num'),
        S('ps', 'Best price', '({a}/{b}+{c})/2', 'a ÷ b is the highest price, where nobody buys any more. The best price is the middle between it and the unit cost', 'n2'),
        S('q', 'Units at the best price', '{a}-{b}*{ps}', 'the demand line', 'n2'), S('g', 'Best profit per week', '({ps}-{c})*{q}', 'margin (price minus unit cost) times units', 'n2'),
      ],
      answers: [{ label: 'Units lost per 1 DKK (b)', of: 'b' }, { label: 'Best price', of: 'ps', kind: 'money', how: 'Find a first: units at price 0 = units now + b × price now. Then best price = (a ÷ b + cost) ÷ 2.' }, { label: 'Best profit per week', of: 'g', kind: 'money', how: 'Put the best price into the demand line to get the units. Then multiply by the margin: (best price − unit cost) × units.' }],
      slips: [
        { at: 'b', wrong: '({p2}-{p1})/({q1}-{q2})', why: 'You divided the wrong way round.', fix: 'b = change in units ÷ change in price.' },
        { at: 'a', wrong: '{q1}', why: 'You used the units at the first price as a.', fix: 'a is the number of units at price 0: units + b × price.' },
        { at: 'ps', wrong: '{a}/{b}/2', why: 'This is the price with the highest revenue. You left out the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '{a}/{b}', why: 'At this price nobody buys any more.', fix: 'Take the middle between this price and the unit cost.' },
        { at: 'g', wrong: '{ps}*{q}', why: 'This is the revenue.', fix: 'Subtract the unit cost from the price first.' },
      ],
      meaning: (v) => `The firm loses ${s(v('b'), 2)} units for each 1 DKK. It should ask ${n(v('ps'), 2)}. Then it sells about ${n(v('q'), 0)} backpacks and earns ${n(v('g'), 0)} a week. ${v('ps') < p1 || v('ps') > p2 ? `Be careful: this price lies outside the two prices the firm has tried (${p1} and ${p2}). Nobody knows if the line goes on like this, so test it first. Also, two` : 'But two'} points are a weak basis. In a real project you would test more prices, and check if something else changed at the same time, like the season.`,
    };
  },
};

const fit = {
  id: 'price-fit-line', title: 'Fit a demand curve to data', ch: 'Demand curve',
  gen(r) {
    const f = firm(r), b = r.step(1.5, 6, 0.5), c = r.step(60, 140, 10), p0 = c + r.step(20, 50, 10), st = r.pick([10, 15, 20]), a = Math.round(b * (2 * (p0 + 2.5 * st) - c + r.step(-20, 40, 10))), N = 6, P = r.shuffle(Array.from({ length: N }, (_, i) => p0 + i * st)), Q = P.map((x) => Math.round(a - b * x + (r.next() - 0.5) * 2 * b * st * 1.1)), np = p0 + r.int(1, 4) * st + 5;
    return {
      text: `<p>${f} has changed the price of a coffee machine a few times. The sheet shows the price and the units sold in ${N} months. One machine costs ${c}.</p><p>Fit a straight line. What are b and a? What is the best price? How many units do you expect at a price of ${np}?</p>`,
      how: 'Let Excel find the line that fits best. SLOPE gives the units per 1 DKK (it is negative), and INTERCEPT gives the units at price 0. Units first, prices second.',
      vars: `Prices in column A · units in column B · unit cost = ${c}`,
      data: [['Price', 'Units'], ...P.map((x, i) => [K(`p.${i + 1}`, x), K(`q.${i + 1}`, Q[i])]), ['Unit cost', K('c', c)], ['New price', K('np', np)]],
      along: 'p',
      steps: [
        S('b', 'Units lost per 1 DKK (b)', '-SLOPE({q},{p})', 'the slope is negative, so put a minus in front', 'n2'), S('a', 'Units at price 0 (a)', 'INTERCEPT({q},{p})', 'where the line starts', 'n2'),
        S('ps', 'Best price', '({a}/{b}+{c})/2', 'a ÷ b is the highest price, where nobody buys any more. The best price is the middle between it and the unit cost', 'n2'), S('qn', `Units at a price of ${np}`, '{a}-{b}*{np}', 'put the price into the line', 'n2'), S('R', 'R² of the line', 'RSQ({q},{p})', 'how much of the ups and downs the price explains', 'pct'),
      ],
      check: (v) => Q.every((x) => x > 10) && v('ps') > c + 5 && v('R') < 0.995,
      answers: [{ label: 'Units lost per 1 DKK (b)', of: 'b', dp: 3 }, { label: 'Units at price 0 (a)', of: 'a' }, { label: 'Best price', of: 'ps', kind: 'money', how: 'Use the formula p* = (a ÷ b + cost) ÷ 2 with your own a and b.' }, { label: `Units expected at a price of ${np}`, of: 'qn', how: 'Put this price into units = a − b × price.' },
        { kind: 'choice', make: (v) => { const inside = v('ps') >= Math.min(...P) && v('ps') <= Math.max(...P); return choose('How safe is this best price?', [['Quite safe: it lies between the prices we tested', inside ? 'The line is based on real sales around this price.' : 'Look again. It lies outside the prices in the data.'], ['Be careful: it lies outside the prices we tested', inside ? 'Look again. There are tested prices below and above it.' : 'Nobody knows if the line goes on like this. Test a price in that direction first.']], inside ? 0 : 1, { how: 'The line is made from real sales at the prices in the data. Between these prices you can trust it. Outside them nobody has tested it.', hint: 'Compare your best price with the lowest and the highest price in the data.' }); } }],
      slips: [
        { at: 'b', wrong: '-SLOPE({p},{q})', why: 'You swapped units and prices.', fix: 'Units go first, prices second: SLOPE(units, prices).' },
        { at: 'b', wrong: 'SLOPE({q},{p})', why: 'You kept the minus sign.', fix: 'b is the number of units lost, so it is positive: −SLOPE(units, prices).' },
        { at: 'a', wrong: 'INTERCEPT({p},{q})', why: 'You swapped units and prices.', fix: 'Units go first, prices second: INTERCEPT(units, prices).' },
        { at: 'a', wrong: 'AVERAGE({q})', why: 'This is the average number of units.', fix: 'Use INTERCEPT(units, prices) for the units at price 0.' },
        { at: 'ps', wrong: '{a}/{b}/2', why: 'You left out the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
      ],
      meaning: (v) => { const lo = Math.min(...P), hi = Math.max(...P), x = v('ps'), inside = x >= lo && x <= hi; return `The best price is about ${n(x, 2)}. The tested prices go from ${lo} to ${hi}. ${inside ? 'The best price lies between them, so the firm can use it quite safely.' : 'The best price lies outside them, so the firm should first test a price in that direction.'} R² says that the price explains ${p(v('R'), 0)} of the ups and downs in the sales. The rest is luck, season, and other things.`; },
    };
  },
};

const elastic = {
  id: 'price-elasticity', title: 'Price with constant elasticity', ch: 'Elasticity',
  gen(r) {
    const f = firm(r), e = -r.step(1.5, 4, 0.1), c = r.step(20, 90, 5), p1 = Math.round((c * e) / (1 + e) * r.step(0.8, 1.3, 0.05)), p2 = Math.round(p1 * (1 + r.pick([0.1, 0.15, 0.2, -0.1, -0.15]))), q1 = r.step(500, 4000, 100), q2 = Math.round(q1 * (p2 / p1) ** e);
    return {
      text: `<p>${f} sells sunglasses online. When it changed the price from ${p1} to ${p2}, the sales went from ${n(q1, 0)} to ${n(q2, 0)} a month. A pair costs ${c}. Assume that the elasticity is the same at every price: q = k × p<sup>e</sup>.</p><p>Find the elasticity e. What is the best price? How many pairs does the firm sell at that price?</p>`,
      how: 'First find the elasticity e. It is the same at every price here, so use logarithms and not plain percentages: e = ln(new units ÷ old units) ÷ ln(new price ÷ old price). Then the best price follows from the cost and e.',
      vars: `Prices ${p1} and ${p2} · units ${n(q1, 0)} and ${n(q2, 0)} · unit cost = ${c}`,
      data: [['', 'Price', 'Units'], ['Before', K('p1', p1), K('q1', q1)], ['After', K('p2', p2), K('q2', q2)], ['Unit cost', K('c', c)]],
      steps: [S('e', 'Elasticity e', 'LN({q2}/{q1})/LN({p2}/{p1})', 'change of the units ÷ change of the price, both measured with logarithms. Here e is the elasticity, not the number 2.718', 'p4'), S('ps', 'Best price', '{c}*{e}/(1+{e})', 'cost × e ÷ (1 + e). The part e ÷ (1 + e) says how many times the cost you should ask', 'n2'), S('q', 'Units at the best price', '{q1}*({ps}/{p1})^{e}', 'start from the old units and see how they change when the price goes from the old price to the best price', 'n2'), S('g', 'Profit per month', '({ps}-{c})*{q}', 'margin (price minus unit cost) times units', 'n2')],
      answers: [{ label: 'Elasticity e', of: 'e' }, { label: 'Best price', of: 'ps', kind: 'money', how: 'Best price = cost × e ÷ (1 + e). Both e and 1 + e are negative, so the result is positive.' }, { label: 'Units at the best price', of: 'q', how: 'You do not need k. Units = old units × (best price ÷ old price)^e.' },
        { ...pick(r, 'Customers become more sensitive to the price (e goes from −2 to −3). What happens to the best price?', [['It goes down', 'With e = −2 the price is 2 × cost. With e = −3 it is only 1.5 × cost.'], ['It goes up', 'Sensitive customers run away from high prices.'], ['It stays the same', 'How many times the cost you should ask depends on e.'], ['It falls below the cost', 'The best price is always above the cost.']], { how: 'Work out e ÷ (1 + e) for e = −2 and then for e = −3. The best price is this number times the cost.' }) }],
      slips: [
        { at: 'e', wrong: '(({q2}-{q1})/{q1})/(({p2}-{p1})/{p1})', why: 'You used plain percentage changes. That is a good quick estimate, but not exact here.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: 'LN({p2}/{p1})/LN({q2}/{q1})', why: 'You divided the wrong way round.', fix: 'Units go on top, price below.' },
        { at: 'ps', wrong: '{c}*{e}/(1-{e})', why: 'The sign in the formula is wrong.', fix: 'Best price = cost × e ÷ (1 + e), with the negative e.' },
        { at: 'ps', wrong: '{c}*(1+{e})/{e}', why: 'You turned the fraction upside down.', fix: 'Best price = cost × e ÷ (1 + e). It must be above the cost.' },
      ],
      check: (v) => v('e') < -1.4 && v('ps') < 5 * c && Math.abs(p2 - p1) >= 2,
      meaning: (v) => `A price rise of 1% costs about ${s(-v('e'), 1)}% of the units. The best price is ${s(v('ps') / c, 2)} times the cost. ${Math.abs(v('ps') - p2) < 1 ? `The price of today (${p2}) is already very close to it.` : `So the firm should ${v('ps') < p2 ? 'lower' : 'raise'} the price from ${p2} to about ${n(v('ps'), 0)}.`} Then it sells about ${n(v('q'), 0)} pairs a month and earns ${n(v('g'), 0)}. ${v('ps') < 0.98 * Math.min(p1, p2) || v('ps') > 1.02 * Math.max(p1, p2) ? `But be careful: the firm has only tried ${p1} and ${p2}, and the best price lies outside these two. So it should first test a price in that direction. ` : ''}If the customers become more sensitive, the best price goes down: with e = −2 it is −2 ÷ −1 = 2 times the cost, with e = −3 only −3 ÷ −2 = 1.5 times.`,
    };
  },
};

const two = {
  id: 'price-two-products', title: 'Two products that compete (GRG)', ch: 'Solver',
  gen(r) {
    const f = firm(r), c = [r.step(20, 50, 5), r.step(40, 80, 5)], b = [r.step(8, 16, 1), r.step(6, 12, 1)], g = r.step(1, 4, 1), a = [Math.round(b[0] * (c[0] + r.step(50, 100, 10)) / 10) * 10, Math.round(b[1] * (c[1] + r.step(60, 120, 10)) / 10) * 10];
    return {
      text: `<p>${f} sells two running watches, Basic and Pro. If one of them gets more expensive, some customers take the other one:</p><ul><li>Basic units = ${a[0]} − ${b[0]} × price Basic + ${g} × price Pro</li><li>Pro units = ${a[1]} − ${b[1]} × price Pro + ${g} × price Basic</li></ul><p>A Basic costs ${c[0]} to make, a Pro ${c[1]}. (All prices and costs are in 10 DKK, so ${c[0]} means ${c[0] * 10} DKK. The profit is then in 10 DKK too.) Find the two prices that give the highest total profit.</p>`,
      how: 'Put both prices in cells. Next to them, work out both numbers of units with the formulas from the text, then the total profit. Let Solver change both prices at the same time. Price times units makes a curve, so choose GRG Nonlinear.',
      vars: `Unit costs ${c[0]} and ${c[1]} · each product loses ${b[0]} or ${b[1]} units per 1 of its own price, and wins ${g} per 1 of the other price`,
      data: [['', 'Basic', 'Pro'], ['Price', K('x.1', c[0]), K('x.2', c[1])], ['Unit cost', K('c.1', c[0]), K('c.2', c[1])], ['Units at price 0', K('a.1', a[0]), K('a.2', a[1])], ['Lost per 1 of own price', K('b.1', b[0]), K('b.2', b[1])], ['Won per 1 of the other price', K('g', g)]],
      steps: [S('q1', 'Units Basic', '{a.1}-{b.1}*{x.1}+{g}*{x.2}', 'the demand formula of Basic from the text. Solver stops when it is very close to the best prices. So your last decimals can be a little different, and that is fine', 'n2'), S('q2', 'Units Pro', '{a.2}-{b.2}*{x.2}+{g}*{x.1}', 'the demand formula of Pro from the text', 'n2'), S('z', 'Total profit', '({x.1}-{c.1})*{q1}+({x.2}-{c.2})*{q2}', 'price minus unit cost, times units, for both watches, added', 'n2')],
      solver: { goal: 'z', vars: 'x', names: ['Price of Basic', 'Price of Pro'], rules: [], method: 'grg' },
      check: (v) => v('q1') > 30 && v('q2') > 30,
      answers: [{ label: 'Best price of Basic', of: 'x.1' }, { label: 'Best price of Pro', of: 'x.2' }, { label: 'Highest total profit', of: 'z', how: 'Read the profit cell after Solver has found the prices.' }],
      slips: [],
      meaning: (v) => `The firm should ask about ${s(v('x.1'), 1)} for Basic and ${s(v('x.2'), 1)} for Pro (in 10 DKK). The total profit is then ${n(v('z'), 0)} (in 10 DKK), so about ${n(v('z') * 10, 0)} DKK. Both prices are higher than if you looked at each watch alone. A customer who leaves Basic is not fully lost, because some of them buy the Pro.`,
    };
  },
};

const tariff = {
  id: 'price-two-part', title: 'Entry fee plus price per visit', ch: 'Nonlinear pricing',
  gen(r) {
    const f = firm(r), b = r.pick([0.1, 0.2, 0.25, 0.5]), c = r.step(10, 30, 5), top = c + r.step(40, 120, 10), a = +(b * top).toFixed(2), N = r.step(200, 1200, 100);
    return {
      text: `<p>${f} opens a climbing hall. It has ${n(N, 0)} members who are all alike. At a price of p per visit, each member comes <b>${a} − ${b} × p</b> times a month. One visit costs the hall ${c}.</p><p><b>Plan 1:</b> one price per visit, no fee. <b>Plan 2:</b> the price per visit equals the cost of ${c}, and there is a monthly fee as high as the members will accept. Find the profit per month of both plans.</p>`,
      how: 'Plan 1 is a normal best-price problem for one member: take the middle between the cost and the price where nobody comes (a ÷ b). In plan 2 the visits earn nothing, because the price only pays the cost. All profit comes from the fee. The highest fee is the whole gain that a member gets from the visits: ½ × (highest price − price) × visits.',
      vars: `a = ${a} · b = ${b} · cost per visit = ${c} · members = ${n(N, 0)}`,
      data: [['Visits at price 0', K('a', a)], ['Visits lost per 1 DKK', K('b', b)], ['Cost per visit', K('c', c)], ['Members', K('N', N)]],
      steps: [
        S('top', 'Price where nobody comes', '{a}/{b}', 'visits at price 0 ÷ visits lost per 1 DKK. The demand is 0 at this price', 'n2'), S('p1', 'Plan 1: best price per visit', '({top}+{c})/2', 'the middle between the highest price and the cost', 'n2'),
        S('g1', 'Plan 1: profit', '({p1}-{c})*({a}-{b}*{p1})*{N}', 'margin times visits times members', 'n2'), S('q', 'Plan 2: visits per member', '{a}-{b}*{c}', 'put the price of plan 2, which equals the cost, into the demand line', 'n2'),
        S('fee', 'Plan 2: highest fee', '0.5*({top}-{c})*{q}', 'the gain of one member: a triangle, so half of (highest price − price) times visits', 'n2'), S('g2', 'Plan 2: profit', '{fee}*{N}', 'the fee of all members', 'n2'),
      ],
      answers: [{ label: 'Plan 1: best price per visit', of: 'p1', kind: 'money' }, { label: 'Plan 1: profit per month', of: 'g1', kind: 'money', how: 'Margin per visit × visits per member × members.' }, { label: 'Plan 2: highest monthly fee', of: 'fee', kind: 'money', how: 'Visits at a price equal to the cost, times the distance from the cost to the highest price, divided by 2.' }, { label: 'Plan 2: profit per month', of: 'g2', kind: 'money', how: 'The visits only cover their cost. So the profit is the fee times the members.' }],
      slips: [
        { at: 'p1', wrong: '{top}/2', why: 'You left out the cost per visit.', fix: 'Take the middle between the highest price and the cost.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}-{b}*{p1})', why: 'This is the profit from one member.', fix: 'Multiply by the number of members.' },
        { at: 'fee', wrong: '({top}-{c})*{q}', why: 'You took the full rectangle.', fix: 'The gain is a triangle, so divide by 2.' },
        { at: 'fee', wrong: '0.5*{top}*{a}', why: 'This is the gain if the visits were free.', fix: 'The member pays the cost for each visit. Use (highest price − cost) and the visits at that price.' },
      ],
      meaning: (v) => `Plan 2 earns ${n(v('g2'), 0)} a month, plan 1 only ${n(v('g1'), 0)}. So the hall should choose plan 2: a low price of ${c} per visit and a fee of up to ${n(v('fee'), 2)}. Plan 2 earns exactly twice as much here. In real life members are different, so a fee this high scares the light users away. That is why many firms offer two or three plans.`,
    };
  },
};

const bank = [
  ['The elasticity is −0.5. What should the firm do?', [['Raise the price', 'It loses few units, and the revenue goes up while the costs fall.'], ['Lower the price', 'It would win few units and lose a lot per unit.'], ['Keep the price', 'With e above −1, a higher price always brings more profit.'], ['Stop selling', 'Customers hardly react to the price. That is good news.']]],
  ['Which price gives the highest profit with a straight demand line?', [['The middle between the unit cost and the price where nobody buys', 'p* = (a ÷ b + c) ÷ 2.'], ['The price that sells the most units', 'That would be price 0.'], ['The price with the highest revenue', 'This one forgets the unit cost.'], ['The highest price somebody pays', 'Then you sell almost nothing.']]],
  ['The fixed cost goes up. What happens to the best price?', [['Nothing', 'Fixed cost is the same at every price, so the best price does not move.'], ['It goes up', 'Only the unit cost moves the best price.'], ['It goes down', 'The rent does not change what customers do.'], ['It goes up by the same percentage', 'Fixed cost lowers the profit, but not the best price.']]],
  ['Which Solver method fits the best price of two competing products?', [['GRG Nonlinear', 'Price times units makes a smooth curve.'], ['Simplex LP', 'It needs straight-line formulas. Price times units is not one.'], ['Goal Seek', 'It can only change one cell, and it does not look for a maximum.'], ['No method, you must guess', 'Solver handles this well.']]],
  ['R² of the demand line is 0.35. What does it tell you?', [['The price explains only a small part of the sales', 'Look for other reasons: season, ads, competitors.'], ['The price has no effect', 'It can still have an effect. There is just a lot of other movement.'], ['35% of the customers buy', 'R² is not a share of customers.'], ['The elasticity is 0.35', 'These two numbers have nothing to do with each other.']]],
  ['Why do phone companies take a monthly fee and a price per GB?', [['To earn money on heavy and on light users', 'A two-part tariff captures more of what each user is willing to pay.'], ['Because a law says so', 'It is a pricing choice.'], ['To sell less data', 'A low price per GB makes people use more.'], ['Because the costs are unknown', 'It works best when you know the cost per unit.']]],
];

export default topic(9, 'Demand curves and the best price', 'Lines · elasticity · two products · fees', recap, [line, fit, elastic, two, tariff, quiz('quiz-pricing', 'Quick quiz: pricing', bank)]);
