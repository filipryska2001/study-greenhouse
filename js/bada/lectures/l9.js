// Topic 9: demand curves and the best price.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, pick, quiz, oral, topic, chart, firm } from '../kit.js';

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
  <div><b>Only two prices?</b> Then b = (units before − units after) ÷ (new price − old price), and a = units before + b × old price. Example: 100 units at price 50, and 80 units at price 60. Then b = 20 ÷ 10 = 2 and a = 100 + 2 × 50 = 200. SLOPE and INTERCEPT give the same.</div>
  <div><b>R²</b> = <code>RSQ(units, prices)</code> tells how much of the ups and downs in the sales the price explains: 1 = all, 0 = nothing. If R² is low, other things matter more: season, ads, competitors.</div>
  <div class="fx">Profit = (p − c) × q &nbsp;·&nbsp; Best price: p* = (a ÷ b + c) ÷ 2</div>
  <div>a ÷ b is the price where nobody buys any more. So the best price lies exactly in the middle between your unit cost and this highest price. The fixed cost (rent) is not in the formula: it is the same at every price, so it does not change the best price.</div>
  <div>Look at the prices you have really tried. A best price <b>between</b> them is quite safe. If it lies <b>outside</b> them, be careful: nobody knows if the line goes on like this. Test a price in that direction first. This is true for every kind of demand curve.</div>
  <div>Example (the picture below): a = 200, b = 2, c = 20. Nobody buys at 200 ÷ 2 = 100. Best price = (100 + 20) ÷ 2 = <b>60</b>. Units = 200 − 2 × 60 = 80. Profit = (60 − 20) × 80 = <b>3,200</b>.</div>
</div>
${chart({ series: [{ pts: Array.from({ length: 31 }, (_, i) => { const x = 20 + i * 80 / 30; return [x, (x - 20) * (200 - 2 * x)]; }), c: 'sage' }], marks: [[60, 3200, 'best price 60: profit 3,200', 0, -6, 'middle'], [20, 0, 'price 20 = cost: profit 0', 14, -8], [100, 0, '100: nobody buys', -14, -8, 'end']], x: 'price', y: 'profit' })}
<h3>Elasticity</h3>
<div class="formulas">
  <div class="fx">Elasticity = change of units in % ÷ change of price in %</div>
  <div>−2 means: a price rise of 1% costs you about 2% of the units. The further below 0, the more the customers react to the price.</div>
  <div class="fx">Constant elasticity: q = k × p<sup>e</sup> &nbsp;·&nbsp; e = ln(q₂ ÷ q₁) ÷ ln(p₂ ÷ p₁)</div>
  <div>e = the elasticity. (It is not the fixed number 2.718 that belongs to ln.) p₁, q₁ = price and units before the change. p₂, q₂ = after it. k = a fixed number that shows how large the market is. You do not need it to find the best price.</div>
  <div>Why ln? From 100 to 120 is +20%, but from 120 back to 100 is −17%. So the result with plain percentages depends on where you start. With ln both ways give the same e.</div>
  <div class="fx">Best price: p* = c × e ÷ (1 + e) &nbsp; (only when e is below −1)</div>
  <div>Example with cost c = 80: e = −2 gives 80 × (−2) ÷ (−1) = <b>160</b>. e = −3 gives 80 × (−3) ÷ (−2) = <b>120</b>. Customers who react more get a lower price.</div>
  <div class="fx">Units at a new price: q = q₁ × (new price ÷ p₁)<sup>e</sup></div>
  <div>Example: 100 units at price 200, and e = −2. At price 160 you sell 100 × (160 ÷ 200)<sup>−2</sup> = <b>156</b> units. In Excel: <code>=100*(160/200)^-2</code>.</div>
  <div>Is e between −1 and 0, for example −0.5? Then a price rise loses only few units. You take in more money and have fewer units to pay for. So <b>raise the price</b>. There is no best price in the formula, because more is always better here.</div>
</div>
<h3>Line or curve?</h3>
<div class="formulas">
  <div>With more than two prices you can fit both. For the curve, take the logarithm of all prices and all units. Then <code>e = SLOPE(ln units, ln prices)</code> and <code>k = EXP(INTERCEPT(ln units, ln prices))</code>.</div>
  <div>Which one fits better? For every price, take the real units minus the units from the formula, and square this error. Add the squared errors. The smaller sum wins. Use its best-price formula.</div>
</div>
<h3>Two products that compete</h3>
<div class="formulas">
  <div>If one phone gets more expensive, some people buy the other one. Then you must find both prices <b>together</b>. Price × units is a curve, not a straight line. So use Solver with the method <b>GRG Nonlinear</b>, which is made for smooth curves. Simplex LP only works for straight lines.</div>
  <div class="fx">Units 1 = a₁ − b₁ × p₁ + g × p₂ &nbsp;·&nbsp; Units 2 = a₂ − b₂ × p₂ + g × p₁</div>
  <div>g = the units a product wins when the other price goes up by 1. Total profit = (p₁ − c₁) × units 1 + (p₂ − c₂) × units 2. In Solver: <b>Objective</b> = total profit, Max. <b>Changing cells</b> = the two prices. <b>Method</b> = GRG Nonlinear.</div>
</div>
<h3>Two-part tariff</h3>
<div class="formulas">
  <div>A gym takes an entry fee <b>and</b> a price per visit. The idea: set the price per unit equal to your cost, so people use it a lot. Then take their gain with the fee.</div>
  <div>The <b>gain</b> is what a customer would pay for all units, minus what they really pay. For the first visit they would pay almost the highest price. For the last visit they would pay just the price you ask. In a picture this gap is a triangle, so there is a ½ in the formula:</div>
  <div class="fx">Gain of the customer = ½ × (highest price − price) × units</div>
  <div>Example with the line from above for all customers together: a = 200, b = 2, c = 20. The price is 20, so they buy 200 − 2 × 20 = 160 units. All fees together can be ½ × (100 − 20) × 160 = <b>6,400</b>. With one normal price the best profit was only 3,200. The profit of this plan is the fee × the number of members, because the price only pays the cost.</div>
</div>
${chart({ series: [{ pts: [[0, 200], [100, 0]], c: 'sage', name: 'demand', at: 0, dx: 14, dy: 0, an: 'start' }], area: [[20, 0], [20, 160], [100, 0]], marks: [[20, 160, 'price 20: 160 units', 10, -4], [100, 0, '100', 0, -10, 'middle']], x: 'price', y: 'units' })}
<div class="formulas"><div>The coloured triangle is the gain of the customers at a price of 20. The fee can take all of it.</div>
  <div>In real life some people use a lot and some only a little. The fee brings money from everybody, also from <b>light users</b>. A price per unit that is above the cost brings extra money from <b>heavy users</b>. So phone companies often take both.</div>
</div>
<p class="tip">Always check the units: the price in the formula must be in the same unit as in the data (DKK or 1,000 DKK).</p>`;

const line = {
  id: 'price-two-points', title: 'From two prices to the best price', ch: 'Demand curve',
  gen(r) {
    const f = firm(r), b = r.step(2, 12, 1), c = r.step(40, 120, 10), p1 = c + r.step(20, 60, 10), p2 = p1 + r.step(10, 40, 10), top = Math.max(p2 + 20, 2 * (p1 + r.step(0, 60, 5)) - c), a = b * top, q1 = a - b * p1, q2 = a - b * p2;
    return {
      text: `<p>${f} sells backpacks. At a price of ${p1} it sold ${n(q1, 0)} a week. At a price of ${p2} it sold ${n(q2, 0)} a week. A backpack costs ${c} to buy. Assume that demand is a straight line.</p><p>How many units are lost for each 1 DKK? What is the best price, and what profit per week does it give?</p>`,
      how: 'Two points make a line. First find how many units you lose per 1 DKK (b). Then find the units at price 0 (a). With a and b you can use the best-price formula.',
      vars: `(price, units): (${p1}, ${q1}) and (${p2}, ${q2}) · unit cost c = ${c}`,
      // both changes as a percent in cells of their own: the division then gives an elasticity
      ways: ({ val, text, mine, same }) => { const U = mine.find((c) => same(Math.abs(val(c)), (q1 - q2) / q1)), W = mine.find((c) => same(Math.abs(val(c)), (p2 - p1) / p1)); if (!U || !W) return null; const B = mine.find((c) => { const t = text(c).replace(/[()]/g, ''); return t === `=${U}/${W}` || t === `=-${U}/${W}`; }); if (!B) return null;
        return [{ cell: B, why: `You divided the change of the units in percent (${U}) by the change of the price in percent (${W}). That gives an elasticity: how many percent of the units are lost when the price goes up by 1%. But b must say how many <b>units</b> are lost when the price goes up by <b>1 DKK</b>.`, fix: `Use the changes themselves and not the percentages: ${n(q1, 0)} − ${n(q2, 0)} units, divided by ${p2} − ${p1} DKK.`, f: '=(C2-C3)/(B3-B2)' }]; },
      data: [['', 'Price', 'Units'], ['Before', K('p1', p1), K('q1', q1)], ['After', K('p2', p2), K('q2', q2)], ['Unit cost', K('c', c)]],
      steps: [
        S('b', 'Units lost per 1 DKK (b)', '({q1}-{q2})/({p2}-{p1})', 'change in units divided by change in price', 'num'),
        S('a', 'Units at price 0 (a)', '{q1}+{b}*{p1}', 'go from the first price down to 0. Each 1 DKK less brings b more units', 'num'),
        S('ps', 'Best price', '({a}/{b}+{c})/2', 'a ÷ b is the highest price, where nobody buys any more. The best price is the middle between it and the unit cost', 'n2'),
        S('q', 'Units at the best price', '{a}-{b}*{ps}', 'the demand line', 'n2'), S('g', 'Best profit per week', '({ps}-{c})*{q}', 'margin (price minus unit cost) times units', 'n2'),
      ],
      more: (at, fill) => [ // another layout: the two changes and the highest price in their own cells
        { alt: { H1: fill('{q1}-{q2}'), H2: fill('{p2}-{p1}'), [at.b]: '=H1/H2', H3: fill('{a}/{b}'), [at.ps]: fill('(H3+{c})/2'), H4: fill('{ps}-{c}'), [at.g]: fill('H4*{q}') },
          names: { H1: 'Units lost in the price step', H2: 'Price step', H3: 'Price where nobody buys: a divided by b', H4: 'Profit per unit at the best price' },
          lib: [
            { id: 'h1sign', step: 'H1', wrong: fill('{q2}-{q1}'), why: 'You took new minus old, so the lost units get a minus sign. Here b counts the lost units as a positive number.', fix: 'Take the old units minus the new units.' },
            { id: 'h1pct', step: 'H1', wrong: fill('({q1}-{q2})/{q1}'), why: 'This is the change in percent. The line needs the change in units.', fix: 'Do not divide by the old units.' },
            { id: 'h2pct', step: 'H2', wrong: fill('({p2}-{p1})/{p1}'), why: 'This is the change in percent. The line needs the change in DKK.', fix: 'Do not divide by the old price.' },
            { id: 'h3times', step: 'H3', wrong: fill('{a}*{b}'), why: 'You multiplied. The units fall by b per 1 DKK, so they reach 0 at a divided by b.', fix: 'Divide a by b.' },
            { id: 'h4cost', step: 'H4', wrong: fill('{c}-{ps}'), why: 'You took cost minus price. The profit per unit is price minus cost.', fix: 'Turn it round: best price minus unit cost.' },
          ] },
        { alt: { H5: fill('{ps}-{p1}'), [at.q]: fill('{q1}-{b}*H5') }, // the units at the best price, from the first price
          names: { H5: 'Price change from the first price to the best price' },
          lib: [
            { id: 'h5sign', step: 'H5', wrong: fill('{p1}-{ps}'), why: 'You took the old price minus the best price. The change is new minus old.', fix: 'Take the best price minus the first price.' },
            { id: 'q5plus', step: at.q, wrong: fill('{q1}+{b}*H5'), why: 'You added the units for this price change. When the price goes up, units are lost. When it goes down, units are won.', fix: 'Use minus: units before − b × price change.' },
            { id: 'q5nob', step: at.q, wrong: fill('{q1}-H5'), why: 'You took off the price change itself. But each 1 DKK costs b units, not one.', fix: 'Multiply the price change by b first.' },
          ] },
      ],
      answers: [{ label: 'Units lost per 1 DKK (b)', of: 'b' }, { label: 'Best price', of: 'ps', kind: 'money', how: 'Find a first: units at price 0 = units now + b × price now. Then best price = (a ÷ b + cost) ÷ 2.' }, { label: 'Best profit per week', of: 'g', kind: 'money', how: 'Put the best price into the demand line to get the units. Then multiply by the margin: (best price − unit cost) × units.' }],
      slips: [
        { id: 'ps-half2t', at: 'ps', wrong: `{a}/${b}/2+{c}`, why: 'You halved only a ÷ b and then added the whole unit cost. The best price is the middle between the two, so the cost must be halved too.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { id: 'ps-minust', at: 'ps', wrong: `({a}/${b}-{c})/2`, why: 'You subtracted the unit cost. A higher cost must give a higher price, not a lower one.', fix: 'Add the unit cost to a ÷ b, then divide by 2.' },
        { id: 'b-pu10', at: 'b', wrong: '({q1}-{q2})/{q1}/({p2}-{p1})', why: 'You turned the lost units into a percentage of the units before. But b is a number of units, not a percentage.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pp10', at: 'b', wrong: '({q1}-{q2})/(({p2}-{p1})/{p1})', why: 'You turned the price step into a percentage. But b tells how many units are lost for each 1 DKK, so the price step must stay in DKK.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pu14', at: 'b', wrong: '({q1}-{q2})/{q1}/({p2}-{p1})*100', why: 'You turned the lost units into a percentage of the units before. But b is a number of units, not a percentage.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pp14', at: 'b', wrong: '({q1}-{q2})/(({p2}-{p1})/{p1}*100)', why: 'You turned the price step into a percentage. But b tells how many units are lost for each 1 DKK, so the price step must stay in DKK.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pu20', at: 'b', wrong: '({q1}-{q2})/{q2}/({p2}-{p1})', why: 'You turned the lost units into a percentage of the units before. But b is a number of units, not a percentage.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pp20', at: 'b', wrong: '({q1}-{q2})/(({p2}-{p1})/{p2})', why: 'You turned the price step into a percentage. But b tells how many units are lost for each 1 DKK, so the price step must stay in DKK.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pu24', at: 'b', wrong: '({q1}-{q2})/{q2}/({p2}-{p1})*100', why: 'You turned the lost units into a percentage of the units before. But b is a number of units, not a percentage.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-pp24', at: 'b', wrong: '({q1}-{q2})/(({p2}-{p1})/{p2}*100)', why: 'You turned the price step into a percentage. But b tells how many units are lost for each 1 DKK, so the price step must stay in DKK.', fix: 'Divide the change in units by the change in price. Do not turn either of them into a percentage.' },
        { id: 'b-mar1', at: 'b', wrong: '({q1}-{q2})/({p1}-{c})', why: 'You divided by the margin (price minus unit cost). But the units did not fall because of the cost. They fell because the price went up.', fix: 'Divide by the price step: price after minus price before.' },
        { id: 'b-mar2', at: 'b', wrong: '({q1}-{q2})/({p2}-{c})', why: 'You divided by the margin (price minus unit cost). But the units did not fall because of the cost. They fell because the price went up.', fix: 'Divide by the price step: price after minus price before.' },
        { id: 'ps-top2', at: 'ps', wrong: '({p2}+{c})/2', why: 'You took the price after the change as the highest price. But people still bought at this price. The highest price is the one where nobody buys any more.', fix: 'Work out the highest price first: a ÷ b. Then take the middle between it and the unit cost.' },
        { id: 'ps-top1', at: 'ps', wrong: '({p1}+{c})/2', why: 'You took the price before the change as the highest price. But people still bought at this price. The highest price is the one where nobody buys any more.', fix: 'Work out the highest price first: a ÷ b. Then take the middle between it and the unit cost.' },
        { id: 'ps-elast', at: 'ps', wrong: '{c}*(LN({q2}/{q1})/LN({p2}/{p1}))/(1+LN({q2}/{q1})/LN({p2}/{p1}))', why: 'You used the rule with the elasticity e: cost × e ÷ (1 + e). That rule is for a demand curve with the same elasticity at every price. Here the demand is a straight line.', fix: 'For a straight line: best price = (a ÷ b + cost) ÷ 2.' },
        { id: 'ps-better', at: 'ps', wrong: 'IF(({p1}-{c})*{q1}>({p2}-{c})*{q2},{p1},{p2})', why: 'You compared the profit at the two old prices and took the better one. But these were only two tests. The line lets you work out the profit at every price, and the best price can lie anywhere on it.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' },
        { id: 'g-better', at: 'g', wrong: 'MAX(({p1}-{c})*{q1},({p2}-{c})*{q2})', why: 'This is the better one of the two old profits. At the best price the firm earns more.', fix: 'Use the best price and the units at the best price: (best price − cost) × units.' },
        { id: 'q-from1', at: 'q', wrong: '{q1}+{b}*({ps}-{p1})', why: 'You went from the price before to the best price, but you turned plus and minus round. When the price goes up, units are lost. When it goes down, units are won.', fix: 'Units = units before − b × (best price − price before).' },
        { id: 'q-from2', at: 'q', wrong: '{q2}+{b}*({ps}-{p2})', why: 'You went from the price after to the best price, but you turned plus and minus round. When the price goes up, units are lost. When it goes down, units are won.', fix: 'Units = units after − b × (best price − price after).' },
        { id: 'q-nob1', at: 'q', wrong: '{q1}-({ps}-{p1})', why: 'You took off the change in price itself. But each 1 DKK costs b units, not one.', fix: 'Units = units before − b × (best price − price before).' },
        { id: 'ps-half2', at: 'ps', wrong: '{a}/(2*{b})+{c}', why: 'You halved only a ÷ b and then added the whole unit cost. The best price is the middle between the two, so the cost must be halved too.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { id: 'q-old1', at: 'q', wrong: '{q1}', why: 'You used the units of the first old price. At the best price another number of people buys.', fix: 'Put the best price into the line: units = a − b × best price.' },
        { id: 'q-old2', at: 'q', wrong: '{q2}', why: 'You used the units of the second old price. At the best price another number of people buys.', fix: 'Put the best price into the line: units = a − b × best price.' },
        { id: 'q-a', at: 'q', wrong: '{a}', why: 'These are the units at price 0. At the best price fewer people buy.', fix: 'Take off b × best price.' },
        { id: 'q-p1', at: 'q', wrong: '{a}-{b}*{c}', why: 'You put the unit cost into the line. Customers look at the price, not at the cost.', fix: 'Put the best price into the line: units = a − b × best price.' },
        { id: 'q-times', at: 'q', wrong: '{a}*{ps}', why: 'You multiplied the units at price 0 by the price. A higher price means fewer units.', fix: 'Put the best price into the line: units = a − b × best price.' },
        { id: 'g-plus', at: 'g', wrong: '({ps}+{c})*{q}', why: 'You added the unit cost to the price. A cost makes the profit smaller.', fix: 'Subtract the unit cost from the price first.' },
        { id: 'g-year', at: 'g', wrong: '({ps}-{c})*{q}*52', why: 'This is the profit of a whole year. The question asks for one week.', fix: 'Stop after margin times units.' },
        { id: 'g-half', at: 'g', wrong: '({ps}-{c})*{q}/2', why: 'You divided the profit by 2. The 2 belongs only to the best price.', fix: 'Stop after margin times units.' },
        { id: 'g-more', at: 'g', wrong: '({ps}-{c})*{q}-({p1}-{c})*{q1}', why: 'This is only how much more you earn than with the first old price. The question asks for the whole profit.', fix: 'Do not subtract the old profit.' },
        { at: 'b', wrong: '(({q1}-{q2})/{q1})/(({p2}-{p1})/{p1})', why: 'You divided percentages. That gives an elasticity: the percent of units lost per 1% of price. Here b is counted in units per 1 DKK.', fix: 'Divide the change in units by the change in price, without percentages.' },
        { at: 'b', wrong: '({q2}-{q1})/({p2}-{p1})', why: 'Your b has a minus sign. b is the number of units you lose, so it is positive. The minus already stands in the line a − b × price.', fix: 'Take the first units minus the second units on top.' },
        { at: 'b', wrong: '{q1}/{p1}', why: 'You divided the units by the price. That says nothing about what happens when the price changes.', fix: 'Use both points: change in units divided by change in price.' },
        { at: 'b', wrong: '{q2}/{p2}', why: 'You divided the units by the price. That says nothing about what happens when the price changes.', fix: 'Use both points: change in units divided by change in price.' },
        { at: 'b', wrong: '({q1}-{q2})/{p1}', why: 'You divided by the whole price. The units changed because of the price step.', fix: 'Divide by the change in price.' },
        { at: 'b', wrong: '({q1}-{q2})/{p2}', why: 'You divided by the whole price. The units changed because of the price step.', fix: 'Divide by the change in price.' },
        { id: 'a-minus-typed', at: 'a', wrong: `{q1}-${b}*{p1}`, why: 'You used minus, so you went the wrong way. At a lower price more people buy, so the units at price 0 must be higher.', fix: 'Add b × price to the units.' },
        { id: 'a-minus', at: 'a', wrong: '{q1}-{b}*{p1}', why: 'You used minus, so you went the wrong way. At a lower price more people buy, so the units at price 0 must be higher.', fix: 'Add b × price to the units.' },
        { at: 'a', wrong: '{q1}+{b}*{p2}', why: 'You mixed the two points: units of the first with the price of the second.', fix: 'Take units and price from the same row.' },
        { at: 'a', wrong: '{q2}+{b}*{p1}', why: 'You mixed the two points: units of the second with the price of the first.', fix: 'Take units and price from the same row.' },
        { at: 'a', wrong: '{q1}+{b}*({p1}-{c})', why: 'You went back only to the unit cost, not to price 0.', fix: 'Multiply b by the whole price.' },
        { at: 'a', wrong: '{q1}+{b}*({p2}-{p1})', why: 'You went back only by the price step, not to price 0.', fix: 'Multiply b by the whole first price.' },
        { at: 'a', wrong: '{q1}+{p1}', why: 'You added the price itself. You win b units for each 1 DKK, not one.', fix: 'Multiply the price by b first.' },
        { at: 'ps', wrong: '{a}/{b}+{c}/2', why: 'Brackets. Only the unit cost was divided by 2, not the whole sum.', fix: 'Put a ÷ b + cost in brackets and then divide by 2.' },
        { at: 'ps', wrong: '({a}/{b}-{c})/2', why: 'You subtracted the unit cost. A higher cost must give a higher price, not a lower one.', fix: 'Add the unit cost to a ÷ b, then divide by 2.' },
        { at: 'ps', wrong: '{a}/{b}+{c}', why: 'You did not divide by 2. This price is even above the price where nobody buys.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({a}+{c})/2', why: 'You used the units at price 0 as if they were a price.', fix: 'Divide a by b first. That gives the highest price.' },
        { at: 'ps', wrong: '({a}*{b}+{c})/2', why: 'You multiplied a by b. The highest price is a divided by b.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({b}/{a}+{c})/2', why: 'You divided b by a. The highest price is a divided by b.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({p1}+{p2})/2', why: 'This is only the middle of the two old prices. They were only tests, and they do not tell where the best price is.', fix: 'Use a (units at price 0) and b (units lost per 1 DKK), and the unit cost: best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'q', wrong: '{q1}*{p1}/{ps}', why: 'You let the units move in step with the price. But the demand is a straight line, not a fixed product of price and units.', fix: 'Put the best price into the line: units = a − b × price.' },
        { at: 'q', wrong: '{q2}*{p2}/{ps}', why: 'You let the units move in step with the price. But the demand is a straight line, not a fixed product of price and units.', fix: 'Put the best price into the line: units = a − b × price.' },
        { at: 'q', wrong: '{a}+{b}*{ps}', why: 'You added b × price. A higher price means fewer units.', fix: 'Use minus: units = a − b × price.' },
        { at: 'q', wrong: '{a}-{b}*({ps}-{c})', why: 'Your number shows the units that are lost between price 0 and the best price, not the units that are sold.', fix: 'Put the whole best price into the line, not the margin: units = a − b × best price.' },
        { at: 'q', wrong: '{a}-{ps}', why: 'You forgot b. Each 1 DKK takes away b units, not one.', fix: 'Units = a − b × price.' },
        { at: 'q', wrong: '({q1}+{q2})/2', why: 'This is the average of the two old numbers of units. At the best price the demand is different.', fix: 'Put the best price into the line: units = a − b × price.' },
        { at: 'g', wrong: '({ps}-{c})*{q1}', why: 'You used the units of the old price. At the best price another number of people buys.', fix: 'Use the units at the best price.' },
        { at: 'g', wrong: '({ps}-{c})*{q2}', why: 'You used the units of the old price. At the best price another number of people buys.', fix: 'Use the units at the best price.' },
        { at: 'g', wrong: '({ps}-{c})*{a}', why: 'You used the units at price 0. At the best price fewer people buy.', fix: 'Use the units at the best price.' },
        { at: 'g', wrong: '{ps}*{q}-{c}', why: 'You subtracted the cost of only one unit. Every unit costs money.', fix: 'Subtract the unit cost from the price first, then multiply by the units.' },
        { at: 'b', wrong: '({p2}-{p1})/({q1}-{q2})', why: 'You divided the wrong way round.', fix: 'b = change in units ÷ change in price.' },
        { at: 'ps', wrong: '{a}/{b}/2', why: 'This is the price with the highest revenue. You left out the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'g', wrong: '{ps}*{q}', why: 'Your number is the revenue: price times units. That happens when you forget the unit cost. It also happens when you put the margin (price minus cost) into the demand line in place of the price.', fix: 'Profit = (best price − cost) × units. For the units, put the whole best price into the line.' },
        { at: 'b', wrong: '{q1}-{q2}', why: 'These are the units lost for the whole price step, not for 1 DKK.', fix: 'Divide by the change in price.' },
        { at: 'a', wrong: '{q2}', why: 'You used the units at the second price as a.', fix: 'a is the number of units at price 0: units + b × price.' },
        { at: 'ps', wrong: '{a}/2', why: 'This is half of the units at price 0. It is not a price.', fix: 'Divide a by b, add the unit cost, and take half.' },
        { at: 'q', wrong: '{b}*{ps}', why: 'Your number shows the units that are lost between price 0 and the best price, not the units that are sold.', fix: 'Put the whole best price into the line, not the margin: units = a − b × best price.' },
        { at: 'g', wrong: '{ps}-{c}', why: 'This is the profit of one unit.', fix: 'Multiply by the units at the best price.' },
        { at: 'g', wrong: '({p1}-{c})*{q1}', why: 'This is the profit at the first old price, not at the best price.', fix: 'Use the best price and the units at the best price.' },
        { at: 'g', wrong: '({p2}-{c})*{q2}', why: 'This is the profit at the second old price, not at the best price.', fix: 'Use the best price and the units at the best price.' },
        { at: 'a', wrong: '{q1}', why: 'You used the units at the first price as a.', fix: 'a is the number of units at price 0: units + b × price.' },
        { at: 'ps', wrong: '{a}/{b}', why: 'At this price nobody buys any more.', fix: 'Take the middle between this price and the unit cost.' },
        { at: 'b', wrong: '{p2}-{p1}', why: 'This is the change in price. It does not tell how many units are lost.', fix: 'Divide the change in units by the change in price.' },
        { at: 'b', wrong: '{q1}/{p1}-{q2}/{p2}', why: 'You divided units by price in each row and then subtracted. That is not the change per 1 DKK.', fix: 'Subtract first: change in units divided by change in price.' },
        { at: 'b', wrong: '({q1}+{q2})/({p1}+{p2})', why: 'You added the numbers. A slope needs the changes between the two points.', fix: 'Subtract: change in units divided by change in price.' },
        { at: 'ps', wrong: '({a}/{b}+{p1})/2', why: 'You used an old price in place of the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({a}/{b}+{p2})/2', why: 'You used an old price in place of the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '{p1}', why: 'You kept the first price. Both tried prices can be away from the best one.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '{p2}', why: 'You kept the second price. Both tried prices can be away from the best one.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '2*{c}', why: 'You doubled the cost. This rule does not look at the customers.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'g', wrong: '({ps}-{c})*({q1}+{q2})/2', why: 'You used the average of the two old numbers of units. They belong to the old prices.', fix: 'Use the units at the best price.' },
        ...(c === 100 ? [['({q2}-{q1})/({p2}-{p1})', '', 'Your b has a minus sign. b is the number of units you lose, so it is positive.', 'Take the first units minus the second units on top.', 'b'], ['{q1}-{b}*{p1}', '', 'You used minus, so you went the wrong way. At a lower price more people buy, so the units at price 0 must be higher.', 'Add b × price to the units.', 'a'], [`{q1}-${b}*{p1}`, '', 'You used minus, so you went the wrong way. At a lower price more people buy, so the units at price 0 must be higher.', 'Add b × price to the units.', 'a']].map(([w, , why, fix, at], i) => ({ id: `${at}-c100-${i}`, at, over: { [at]: w, ps: '({a}/{b}+100)/2' }, why, fix })) : []),
      ],
      meaning: (v) => `The firm loses ${s(v('b'), 2)} units for each 1 DKK. It should ask ${n(v('ps'), 2)}. Then it sells about ${n(v('q'), 0)} backpacks and earns ${n(v('g'), 0)} a week. ${v('ps') < p1 || v('ps') > p2 ? `Be careful: this price lies outside the two prices the firm has tried (${p1} and ${p2}). Nobody knows if the line goes on like this, so test it first. Also, two` : 'But two'} points are a weak basis. In a real project you would test more prices, and check if something else changed at the same time, like the season.`,
    };
  },
};

const fit = {
  id: 'price-fit-line', title: 'Fit a demand curve to data', ch: 'Demand curve',
  gen(r) {
    const f = firm(r), b = r.step(1.5, 6, 0.5), c = r.step(60, 140, 10), p0 = c + r.step(20, 50, 10), st = r.pick([10, 15, 20]), far = r.chance(0.35) ? r.pick([-1, 1, 1]) * r.step(5 * st + 20, 5 * st + 50, 10) : r.step(-20, 40, 10), a = Math.round(b * (2 * (p0 + 2.5 * st) - c + far)), N = 6, P = r.shuffle(Array.from({ length: N }, (_, i) => p0 + i * st)), Q = P.map((x) => Math.round(a - b * x + (r.next() - 0.5) * 2 * b * st * 1.1)), np = p0 + r.int(1, 4) * st + 5;
    const Ps = [...P].sort((x, y) => x - y), pm = Ps.reduce((x, y) => x + y, 0) / N, lo = P.indexOf(Ps.filter((x) => x < np).pop()), hi = P.indexOf(Ps.find((x) => x > np)); // for the slips
    return {
      text: `<p>${f} has changed the price of a coffee machine a few times. The sheet shows the price and the units sold in ${N} months. One machine costs the firm ${c} to buy.</p><p>Fit a straight line. What are b and a? What is the best price? How many units do you expect at a price of ${np}? (Do not round your answers. Type at least 2 decimals.)</p>`,
      how: 'Let Excel find the line that fits best. SLOPE gives the units per 1 DKK (it is negative), and INTERCEPT gives the units at price 0. Units first, prices second.',
      vars: `Prices in column A · units in column B · unit cost = ${c}`,
      data: [['Price', 'Units'], ...P.map((x, i) => [K(`p.${i + 1}`, x), K(`q.${i + 1}`, Q[i])]), ['Unit cost', K('c', c)], ['New price', K('np', np)]],
      along: 'p',
      steps: [
        S('b', 'Units lost per 1 DKK (b)', '-SLOPE({q},{p})', 'the slope is negative, so put a minus in front', 'p4'), S('a', 'Units at price 0 (a)', 'INTERCEPT({q},{p})', 'where the line starts', 'n2'),
        S('ps', 'Best price', '({a}/{b}+{c})/2', 'a ÷ b is the highest price, where nobody buys any more. The best price is the middle between it and the unit cost', 'n2'), S('qn', `Units at a price of ${np}`, '{a}-{b}*{np}', 'put the price into the line', 'n2'), S('R', 'R² of the line', 'RSQ({q},{p})', 'how much of the ups and downs the price explains', 'pct'),
      ],
      check: (v) => Q.every((x) => x > 10) && v('ps') > c + 5 && v('R') < 0.995 && Math.abs(v('ps') - Ps[0]) > 3 && Math.abs(v('ps') - Ps[N - 1]) > 3, // never right at the edge of the tested prices
      more: (at, fill) => [ // another layout: slope with its minus sign, and the highest price in its own cell
        { alt: { H1: fill('SLOPE({q},{p})'), [at.b]: '=-H1', H2: fill('{a}/{b}'), [at.ps]: fill('(H2+{c})/2') },
          names: { H1: 'Slope of the line (negative)', H2: 'Price where nobody buys: a divided by b' },
          lib: [
            { id: 'h1swap', step: 'H1', wrong: fill('SLOPE({p},{q})'), why: 'You swapped units and prices. This gives the change in price per unit.', fix: 'Units go first, prices second: SLOPE(units, prices).' },
            { id: 'h2times', step: 'H2', wrong: fill('{a}*{b}'), why: 'You multiplied. The units fall by b per 1 DKK, so they reach 0 at a divided by b.', fix: 'Divide a by b.' },
          ] },
      ],
      answers: [{ label: 'Units lost per 1 DKK (b, 3 decimals)', of: 'b', dp: 3 }, { label: 'Units at price 0 (a)', of: 'a' }, { label: 'Best price', of: 'ps', kind: 'money', how: 'Use the formula p* = (a ÷ b + cost) ÷ 2 with your own a and b.' }, { label: `Units expected at a price of ${np}`, of: 'qn', how: 'Put this price into units = a − b × price.' },
        { kind: 'choice', make: (v) => { const inside = v('ps') >= Math.min(...P) && v('ps') <= Math.max(...P); return choose('How safe is this best price?', [['Quite safe: it lies between the prices we tested', inside ? 'The line is based on real sales around this price.' : 'Look again. It lies outside the prices in the data.'], ['Be careful: it lies outside the prices we tested', inside ? 'Look again. There are tested prices below and above it.' : 'Nobody knows if the line goes on like this. Test a price in that direction first.']], inside ? 0 : 1, { how: 'The line is made from real sales at the prices in the data. Between these prices you can trust it. Outside them nobody has tested it.', hint: 'Compare your best price with the lowest and the highest price in the data.' }); } }],
      slips: [
        { id: 'b-steps', at: 'b', wrong: '(({q.1}-{q.2})/({p.2}-{p.1})+({q.2}-{q.3})/({p.3}-{p.2})+({q.3}-{q.4})/({p.4}-{p.3})+({q.4}-{q.5})/({p.5}-{p.4})+({q.5}-{q.6})/({p.6}-{p.5}))/5', why: 'You worked out the units lost per 1 DKK from each month to the next one, and took the average. Each of these steps uses only two months, and good or bad luck in them changes it a lot.', fix: 'Let Excel find one line through all six months: −SLOPE(all units, all prices).' },
        ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `qn-from${i}`, at: 'qn', wrong: `{q.${i}}-{b}*({np}-{p.${i}})`, why: 'You started from the units of one single month and moved along the slope. But this month does not lie exactly on the line: it had some good or bad luck.', fix: 'Start from a, the units at price 0 on the line: a − b × new price.' })),
        { id: 'ps-half2', at: 'ps', wrong: '{a}/(2*{b})+{c}', why: 'You halved only a ÷ b and then added the whole unit cost. The best price is the middle between the two, so the cost must be halved too.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `ps-old${i}`, at: 'ps', wrong: `{p.${i}}`, why: 'This is only one of the old prices. The best price can lie between the prices that were tested, and one month also has good or bad luck in it.', fix: 'Work out the best price from the line: (a ÷ b + cost) ÷ 2.' })),
        { at: 'ps', wrong: '(MAX({p})+{c})/2', why: 'You took the highest price of the table as the price where nobody buys any more. But people still bought at this price. The demand falls to 0 at a higher price.', fix: 'Work out the highest price from the line: a ÷ b. Then take the middle between it and the unit cost.' },
        { at: 'ps', wrong: '(MAX({p})+MIN({p}))/2', why: 'You took the middle of the old prices. That does not look at the demand line and not at the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: 'MAX({p})/2', why: 'You halved the highest price of the table. But people still bought at this price, and the unit cost is missing.', fix: 'Best price = (a ÷ b + cost) ÷ 2, where a ÷ b is the price where nobody buys.' },
        { at: 'a', wrong: 'AVERAGE({q})', why: 'This is the average number of units at the old prices, not the number at price 0.', fix: 'Use INTERCEPT(units, prices).' },
        { at: 'b', wrong: '({q.1}-{q.6})/({p.6}-{p.1})', why: 'You used only the first and the last row. The other months do not count then, and two single points can be far away from the line.', fix: 'Let Excel use all rows: −SLOPE(all units, all prices).' },
        { at: 'b', wrong: '(MAX({q})-MIN({q}))/(MAX({p})-MIN({p}))', why: 'You used only the highest and the lowest numbers. The other months do not count then.', fix: 'Let Excel use all rows: −SLOPE(all units, all prices).' },
        { at: 'b', wrong: `-(${Ps.map((x, i) => `{q.${i + 1}}*(${x - pm})`).join("+")})/${Ps.reduce((t, x) => t + (x - pm) ** 2, 0)}`, why: 'You sorted the prices from low to high, but not the units with them. So each price stands next to the units of another month.', fix: 'Use the prices and units as they stand in the table. When you sort, always sort both columns together.' },
        { at: 'b', wrong: '-SLOPE({q.1}:{q.5},{p.1}:{p.5})', why: 'Your ranges stop one row too early. The last month is not in the line.', fix: 'Mark all six rows of units and all six rows of prices.' },
        { at: 'b', wrong: '-SLOPE({q.2}:{q.6},{p.2}:{p.6})', why: 'Your ranges start one row too late. The first month is not in the line.', fix: 'Mark all six rows of units and all six rows of prices.' },
        { at: 'b', wrong: 'AVERAGE({q})/AVERAGE({p})', why: 'You divided the average units by the average price. That says nothing about what happens when the price changes.', fix: 'Use −SLOPE(units, prices).' },
        { at: 'b', wrong: '-CORREL({q},{p})', why: 'This is the correlation. It shows how closely the two move together, not how many units you lose per 1 DKK.', fix: 'Use −SLOPE(units, prices).' },
        { at: 'b', wrong: 'RSQ({q},{p})', why: 'This is R². It shows how well the line fits, not how many units you lose per 1 DKK.', fix: 'Use −SLOPE(units, prices).' },
        { at: 'b', wrong: 'INTERCEPT({q},{p})', why: 'This is where the line starts, so it is a. The question here is about b.', fix: 'Use −SLOPE(units, prices).' },
        { at: 'a', wrong: '{q.1}+{b}*{p.1}', why: 'You went back to price 0 from the first row only. This month does not lie exactly on the line.', fix: 'Use INTERCEPT(all units, all prices).' },
        { at: 'a', wrong: '{q.6}+{b}*{p.6}', why: 'You went back to price 0 from the last row only. This month does not lie exactly on the line.', fix: 'Use INTERCEPT(all units, all prices).' },
        { at: 'a', wrong: `AVERAGE({q})-(${Ps.map((x, i) => `{q.${i + 1}}*(${x - pm})`).join("+")})/${Ps.reduce((t, x) => t + (x - pm) ** 2, 0)}*${pm}`, why: 'You sorted the prices from low to high, but not the units with them. So each price stands next to the units of another month.', fix: 'Use the prices and units as they stand in the table. When you sort, always sort both columns together.' },
        { at: 'a', wrong: 'INTERCEPT({q.1}:{q.5},{p.1}:{p.5})', why: 'Your ranges stop one row too early. The last month is not in the line.', fix: 'Mark all six rows of units and all six rows of prices.' },
        { at: 'a', wrong: 'INTERCEPT({q.2}:{q.6},{p.2}:{p.6})', why: 'Your ranges start one row too late. The first month is not in the line.', fix: 'Mark all six rows of units and all six rows of prices.' },
        { at: 'a', wrong: 'AVERAGE({q})-{b}*AVERAGE({p})', why: 'You subtracted b × price. Your b is the positive number of units lost, so at price 0 there are more units than on average.', fix: 'Add b × average price, which is what INTERCEPT(units, prices) does.' },
        { at: 'a', wrong: 'MAX({q})', why: 'This is the highest number of units in the data. It was sold at a real price, not at price 0.', fix: 'Use INTERCEPT(units, prices).' },
        { at: 'a', wrong: 'SLOPE({q},{p})', why: 'This is the slope of the line. The question here is where the line starts.', fix: 'Use INTERCEPT(units, prices).' },
        { at: 'ps', wrong: '{a}/{b}+{c}/2', why: 'Brackets. Only the unit cost was divided by 2, not the whole sum.', fix: 'Put a ÷ b + cost in brackets and then divide by 2.' },
        { at: 'ps', wrong: '({a}/{b}-{c})/2', why: 'You subtracted the unit cost. A higher cost must give a higher price, not a lower one.', fix: 'Add the unit cost to a ÷ b, then divide by 2.' },
        { at: 'ps', wrong: '{a}/{b}+{c}', why: 'You did not divide by 2. This price is even above the price where nobody buys.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({a}+{c})/2', why: 'You used the units at price 0 as if they were a price.', fix: 'Divide a by b first. That gives the highest price.' },
        { at: 'ps', wrong: '({a}*{b}+{c})/2', why: 'You multiplied a by b. The highest price is a divided by b.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({b}/{a}+{c})/2', why: 'You divided b by a. The highest price is a divided by b.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: 'AVERAGE({p})', why: 'This is the average of the tested prices. It does not tell which price earns the most.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({a}/-{b}+{c})/2', why: 'You used b with a minus sign, so the highest price becomes negative.', fix: 'Use the positive b: best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'qn', wrong: `{q.${lo + 1}}+({q.${hi + 1}}-{q.${lo + 1}})*({np}-{p.${lo + 1}})/({p.${hi + 1}}-{p.${lo + 1}})`, why: 'You read the units between the two nearest months. These two months also have good or bad luck in them.', fix: 'Use the line through all months: a − b × new price.' },
        { at: 'qn', wrong: `({q.${lo + 1}}+{q.${hi + 1}})/2`, why: 'You took the average of the two nearest months. These two months also have good or bad luck in them.', fix: 'Use the line through all months: a − b × new price.' },
        { at: 'qn', wrong: `{q.${lo + 1}}`, why: 'You copied the units of the nearest lower price. The new price is a bit higher, and one month also has luck in it.', fix: 'Use the line: a − b × new price.' },
        { at: 'qn', wrong: '{a}-{b}*{ps}', why: 'You put the best price into the line. The question asks about the new price.', fix: 'Use the new price from the question.' },
        { at: 'qn', wrong: '{a}+{b}*{np}', why: 'You added b × price. A higher price means fewer units.', fix: 'Use minus: a − b × new price.' },
        { at: 'qn', wrong: '{a}-{np}', why: 'You forgot b. Each 1 DKK takes away b units, not one.', fix: 'Units = a − b × new price.' },
        { at: 'qn', wrong: '{a}-{b}*({np}-{c})', why: 'You put the margin into the line. Customers react to the price, not to your margin.', fix: 'Multiply b by the whole new price.' },
        { at: 'qn', wrong: 'AVERAGE({q})', why: 'This is the average of all months. It does not look at the new price.', fix: 'Use the line: a − b × new price.' },
        { at: 'b', wrong: '-SLOPE({p},{q})', why: 'You swapped units and prices.', fix: 'Units go first, prices second: SLOPE(units, prices).' },
        { at: 'b', wrong: 'SLOPE({q},{p})', why: 'You kept the minus sign.', fix: 'b is the number of units lost, so it is positive: −SLOPE(units, prices).' },
        { at: 'a', wrong: 'INTERCEPT({p},{q})', why: 'You swapped units and prices.', fix: 'Units go first, prices second: INTERCEPT(units, prices).' },
        { at: 'a', wrong: 'AVERAGE({q})', why: 'This is the average number of units.', fix: 'Use INTERCEPT(units, prices) for the units at price 0.' },
        { at: 'ps', wrong: '{a}/{b}/2', why: 'You left out the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '{a}/2', why: 'This is half of the units at price 0. It is not a price.', fix: 'Divide a by b, add the unit cost, and take half.' },
        { at: 'ps', wrong: '{a}/{b}', why: 'At this price nobody buys any more.', fix: 'Take the middle between this price and the unit cost.' },
        { at: 'qn', wrong: '{b}*{np}', why: 'These are the units you lose, not the units you sell.', fix: 'Subtract them from a.' },
        { at: 'a', wrong: 'AVERAGE({q})+{b}*{p.1}', why: 'You started from the average units, but went back by a single price from the table. The average units belong to the average price.', fix: 'Use b × the average price. INTERCEPT(units, prices) does this for you.' },
        { at: 'a', wrong: 'AVERAGE({q})+{b}*{p.6}', why: 'You started from the average units, but went back by a single price from the table. The average units belong to the average price.', fix: 'Use b × the average price. INTERCEPT(units, prices) does this for you.' },
        { at: 'a', wrong: 'AVERAGE({q})+{b}*MAX({p})', why: 'You started from the average units, but went back by a single price from the table. The average units belong to the average price.', fix: 'Use b × the average price. INTERCEPT(units, prices) does this for you.' },
        { at: 'a', wrong: 'AVERAGE({q})+{b}*MIN({p})', why: 'You started from the average units, but went back by a single price from the table. The average units belong to the average price.', fix: 'Use b × the average price. INTERCEPT(units, prices) does this for you.' },
        { at: 'a', wrong: 'MAX({q})+{b}*MIN({p})', why: 'You went back to price 0 from the month with the most units. This month has luck in it and does not lie exactly on the line.', fix: 'Use INTERCEPT(all units, all prices).' },
        { at: 'a', wrong: 'AVERAGE({q})+{b}', why: 'You added b only once. From the average price down to 0 there are many steps of 1 DKK.', fix: 'Use INTERCEPT(all units, all prices).' },
        { at: 'a', wrong: '{b}*AVERAGE({p})', why: 'These are only the units you win when the price goes from the average down to 0. The units at the average price are missing.', fix: 'Use INTERCEPT(all units, all prices).' },
        { at: 'b', wrong: '({q.1}-{q.2})/({p.2}-{p.1})', why: 'You used only the first two rows. The other months do not count then.', fix: 'Let Excel use all rows: −SLOPE(all units, all prices).' },
        { at: 'b', wrong: 'ROUND(-SLOPE({q},{p}),0)', why: 'You rounded b to a whole number. The later steps then work with the rounded number.', fix: 'Keep all decimals of b in the cell.' },
        { at: 'b', wrong: '-SLOPE({q},{p})/AVERAGE({q})', why: 'You divided by the average units. That gives a share, but b is counted in units.', fix: 'Stop after −SLOPE(units, prices).' },
        { at: 'ps', wrong: '({a}/{b}+{np})/2', why: 'You used the new price in place of the unit cost. The new price belongs to the last question.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '({a}/{b}+{c})/2+{c}', why: 'You added the cost once more at the end. It is already inside the middle.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        ...((R, W) => (R === W ? [{ id: 'ps-tested', sure: true, at: 'ps', wrong: `{p.${R + 1}}`, why: 'You took the best one of the tested prices, the row that brings the most money. But the best price can lie between the tested prices, and one month can be good or bad by chance.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' }] : [{ id: 'ps-rev', at: 'ps', wrong: `{p.${R + 1}}`, why: 'You took the tested price with the highest revenue (price times units). Revenue leaves out the unit cost. And the best price can lie between the tested prices.', fix: 'Use the line and the unit cost: best price = (a ÷ b + cost) ÷ 2.' }]))(...[0, c].map((k0) => [0, 1, 2, 3, 4, 5].reduce((k, i) => ((P[i] - k0) * Q[i] > (P[k] - k0) * Q[k] ? i : k), 0))),
        ...((U) => (U ? [{ id: 'ps-units', at: 'ps', wrong: `{p.${U}}`, why: 'You took the tested price with the most units sold. But many units at a low price do not bring the most profit.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' }] : []))(((u, bestOnes) => (bestOnes.includes(u) ? 0 : u + 1))(Q.indexOf(Math.max(...Q)), [0, c].map((k0) => [0, 1, 2, 3, 4, 5].reduce((k, i) => ((P[i] - k0) * Q[i] > (P[k] - k0) * Q[k] ? i : k), 0)))),
        { at: 'ps', wrong: `{p.${[0, 1, 2, 3, 4, 5].reduce((k, i) => ((P[i] - c) * Q[i] > (P[k] - c) * Q[k] ? i : k), 0) + 1}}`, why: 'You took the tested price with the highest profit. The best price can lie between the tested prices.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: `{p.${[0, 1, 2, 3, 4, 5].reduce((k, i) => (P[i] * Q[i] > P[k] * Q[k] ? i : k), 0) + 1}}`, why: 'You took the tested price with the highest revenue. The unit cost does not count then, and only the tested prices are compared.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'qn', wrong: '{a}-{b}*AVERAGE({p})', why: 'You put the average price into the line. The question asks about the new price.', fix: 'Use the new price from the question.' },
        { at: 'qn', wrong: '{a}*(1-{b}*{np}/100)', why: 'You read b as a percentage. It is a number of units per 1 DKK.', fix: 'Units = a − b × new price.' },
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
      text: `<p>${f} sells sunglasses online. When it changed the price from ${p1} to ${p2}, the sales went from ${n(q1, 0)} to ${n(q2, 0)} a month. A pair costs the firm ${c} to buy. Assume that the elasticity is the same at every price: q = k × p<sup>e</sup>.</p><p>Find the elasticity e. What is the best price? How many pairs does the firm sell at that price?</p>`,
      how: 'First find the elasticity e. It is the same at every price here, so use logarithms and not plain percentages: e = ln(new units ÷ old units) ÷ ln(new price ÷ old price). Then the best price follows from the cost and e.',
      vars: `Prices ${p1} and ${p2} · units ${n(q1, 0)} and ${n(q2, 0)} · unit cost = ${c}`,
      data: [['', 'Price', 'Units'], ['Before', K('p1', p1), K('q1', q1)], ['After', K('p2', p2), K('q2', q2)], ['Unit cost', K('c', c)]],
      steps: [S('e', 'Elasticity e', 'LN({q2}/{q1})/LN({p2}/{p1})', 'change of the units ÷ change of the price, both measured with logarithms. Here e is the elasticity, not the number 2.718', 'p4'), S('ps', 'Best price', '{c}*{e}/(1+{e})', 'cost × e ÷ (1 + e). The part e ÷ (1 + e) says how many times the cost you should ask', 'n2'), S('q', 'Units at the best price', '{q1}*({ps}/{p1})^{e}', 'start from the old units and see how they change when the price goes from the old price to the best price', 'n2'), S('g', 'Profit per month', '({ps}-{c})*{q}', 'margin (price minus unit cost) times units', 'n2')],
      more: (at, fill) => [ // another layout: the two logarithms and k in their own cells
        { alt: { H1: fill('LN({q2}/{q1})'), H2: fill('LN({p2}/{p1})'), [at.e]: '=H1/H2', H3: fill('{q1}/{p1}^{e}'), [at.q]: fill('H3*{ps}^{e}') },
          names: { H1: 'Logarithm of new units divided by old units', H2: 'Logarithm of new price divided by old price', H3: 'k: old units divided by old price to the power e' },
          lib: [
            { id: 'h1pct', step: 'H1', wrong: fill('{q2}/{q1}-1'), why: 'You used the plain percentage change. For constant elasticity you need the logarithm of the ratio.', fix: 'Use LN(new units ÷ old units).' },
            { id: 'h2pct', step: 'H2', wrong: fill('{p2}/{p1}-1'), why: 'You used the plain percentage change. For constant elasticity you need the logarithm of the ratio.', fix: 'Use LN(new price ÷ old price).' },
            { id: 'h1noln', step: 'H1', wrong: fill('{q2}/{q1}'), why: 'You divided new units by old units, but you did not take the logarithm. The change must be measured in the same way for units and price.', fix: 'Put LN around it: LN(new units ÷ old units).' },
            { id: 'h2noln', step: 'H2', wrong: fill('{p2}/{p1}'), why: 'You divided new price by old price, but you did not take the logarithm. The change must be measured in the same way for units and price.', fix: 'Put LN around it: LN(new price ÷ old price).' },
            { id: 'h12pct', step: 'H2', over: { H1: fill('{q2}/{q1}-1'), H2: fill('{p2}/{p1}-1') }, why: 'You used plain percentage changes, for the units and for the price. That is a quick estimate, but for constant elasticity you need logarithms.', fix: 'Use LN(new ÷ old) in both cells.' },
            { id: 'h12noln', step: 'H2', over: { H1: fill('{q2}/{q1}'), H2: fill('{p2}/{p1}') }, why: 'You divided new by old, but you did not take the logarithm of the two ratios.', fix: 'Put LN around both ratios: LN(new ÷ old).' },
            { id: 'h1turn', step: 'H1', wrong: fill('LN({q1}/{q2})'), why: 'You divided old by new. The sign turns round, and e gets the wrong sign.', fix: 'Divide new by old, for the units and for the prices.' },
            { id: 'h2turn', step: 'H2', wrong: fill('LN({p1}/{p2})'), why: 'You divided old by new. The sign turns round, and e gets the wrong sign.', fix: 'Divide new by old, for the units and for the prices.' },
            { id: 'h3times', step: 'H3', wrong: fill('{q1}*{p1}^{e}'), why: 'You multiplied by the power. To find k you must turn the demand formula round.', fix: 'Divide the units by price to the power e.' },
            { id: 'h3mix', step: 'H3', wrong: fill('{q1}/{p2}^{e}'), why: 'You mixed the two points: units of the first with the price of the second.', fix: 'Take units and price from the same row.' },
            { id: 'h3lin', step: 'H3', wrong: fill('{q1}-{e}*{p1}'), why: 'This is the start of a straight line. Here the demand is k times price to the power e.', fix: 'k = units divided by price to the power e.' },
          ] },
      ],
      answers: [{ label: 'Elasticity e', of: 'e' }, { label: 'Best price', of: 'ps', kind: 'money', how: 'Best price = cost × e ÷ (1 + e). Both e and 1 + e are negative, so the result is positive.' }, { label: 'Units at the best price', of: 'q', how: 'You do not need k. Units = old units × (best price ÷ old price)^e.' },
        r.pick([
          { ...pick(r, 'Customers become more sensitive to the price (e goes from −2 to −3). What happens to the best price?', [['It goes down', 'With e = −2 the price is 2 × cost. With e = −3 it is only 1.5 × cost.'], ['It goes up', 'Sensitive customers run away from high prices.'], ['It stays the same', 'How many times the cost you should ask depends on e.'], ['It falls below the cost', 'The best price is always above the cost.']], { how: 'Work out e ÷ (1 + e) for e = −2 and then for e = −3. The best price is this number times the cost.' }) },
          { ...pick(r, 'The brand becomes famous, and customers care less about the price (e goes from −3 to −2). What happens to the best price?', [['It goes up', 'With e = −3 the price is 1.5 × cost. With e = −2 it is 2 × cost.'], ['It goes down, because more people know the brand', 'Customers who care less about the price accept a higher one.'], ['It stays the same', 'How many times the cost you should ask depends on e.'], ['There is no best price any more', 'This happens only when e is above −1.']], { how: 'Work out e ÷ (1 + e) for e = −3 and then for e = −2. The best price is this number times the cost.' }) },
          { ...pick(r, 'The unit cost goes up by 10%. The elasticity stays the same. What happens to the best price?', [['It goes up by 10%', 'Best price = cost × a number that depends only on e.'], ['It goes up, but by less than 10%', 'That is true for a straight line, but not here.'], ['It stays the same', 'The unit cost is in the formula.'], ['It goes down, to keep the customers', 'A higher cost never makes a lower price better.']], { how: 'Look at the formula: best price = cost × e ÷ (1 + e). Only the cost changes.' }) },
          { ...pick(r, 'The market becomes twice as large: at every price the firm sells double. What happens to the best price?', [['It stays the same', 'k is not in the formula of the best price. Only the profit doubles.'], ['It doubles', 'The size of the market is not in the formula.'], ['It goes down, because the firm sells more', 'The best price depends only on the cost and on e.'], ['It goes up a little', 'The best price depends only on the cost and on e.']], { how: 'Which numbers are in the formula of the best price? Is the size of the market one of them?' }) },
          { ...pick(r, 'For another product the firm finds e = −0.6. What should it do?', [['Raise the price', 'It loses few units, takes in more money and has fewer units to pay for.'], ['Use the formula: the best price is −1.5 × cost', 'The formula works only when e is below −1. A price below 0 makes no sense.'], ['Lower the price to sell more', 'It would win few units and earn less on each of them.'], ['Keep the price, because the customers do not react', 'They react only a little. That is a reason to raise it.']], { how: 'The best-price formula works only when e is below −1. Is it here?' }) },
        ])],
      slips: [
        { id: 'ps-r1', at: 'ps', wrong: '{c}*ROUND({e},1)/(1+ROUND({e},1))', why: 'Your rule is right, but you used a rounded e. A small change of e moves the best price, so the result is not exact.', fix: 'Click the cell with e. Then Excel uses all its decimals.' },
        { id: 'ps-r2', at: 'ps', wrong: '{c}*ROUND({e},2)/(1+ROUND({e},2))', why: 'Your rule is right, but you used a rounded e. A small change of e moves the best price, so the result is not exact.', fix: 'Click the cell with e. Then Excel uses all its decimals.' },
        { id: 'q-slope', at: 'q', wrong: '{q1}+{e}*({ps}-{p1})', why: 'You used e as the units lost per 1 DKK, like the slope of a straight line. But e is an elasticity: it says how many percent the units change when the price changes by 1%. With constant elasticity it is a power.', fix: 'Units = old units × (best price ÷ old price) to the power e.' },
        { id: 'q-kps', at: 'q', wrong: '{q1}/{p1}^{e}*{ps}', why: 'You multiplied k by the price itself. In q = k × p^e the price has the power e, so a higher price gives fewer units.', fix: 'Raise the best price to the power e, then multiply by k.' },
        { id: 'q-kpse', at: 'q', wrong: '{q1}/{p1}^{e}*{ps}*{e}', why: 'You multiplied by e. In q = k × p^e the e is a power.', fix: 'Raise the best price to the power e, then multiply by k.' },
        { id: 'ps-factor', at: 'ps', wrong: '{e}/(1+{e})', why: 'This is not a price yet. It only says how many times the unit cost you should ask.', fix: 'Multiply it by the unit cost.' },
        { id: 'ps-factor2', at: 'ps', wrong: '-{c}/{e}', why: 'You divided the unit cost by e. This gives a price far below the cost.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { id: 'ps-mid2', at: 'ps', wrong: '({p2}+{c})/2', why: 'You took the middle between the new price and the cost. The middle rule is for a straight demand line, and even there it needs the price where nobody buys. With constant elasticity the demand is a curve, and the best price follows from e.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { id: 'ps-round', at: 'ps', wrong: '{c}*ROUND({e},0)/(1+ROUND({e},0))', why: 'You rounded e to a whole number before you used it. A small change of e moves the best price a lot.', fix: 'Use the cell with e, with all its decimals.' },
        { id: 'q-old1', at: 'q', wrong: '{q1}', why: 'You used the units at the old price. At the best price another number of people buys.', fix: 'Units = old units × (best price ÷ old price) to the power e.' },
        { id: 'q-old2', at: 'q', wrong: '{q2}', why: 'You used the units at the new price. At the best price another number of people buys.', fix: 'Units = old units × (best price ÷ old price) to the power e.' },
        { id: 'q-turn2', at: 'q', wrong: '{q2}*({p2}/{ps})^{e}', why: 'You turned the price ratio upside down. Then a higher price gives more units.', fix: 'Use best price divided by the known price, then raise it to the power e.' },
        { id: 'q-neg', at: 'q', wrong: '{q1}*({ps}/{p2})^-{e}', why: 'You mixed the two points and turned the sign of e round.', fix: 'Take units and price from the same row, and use e with its minus sign.' },
        { at: 'e', wrong: 'LN(ABS({q2}-{q1}))/LN(ABS({p2}-{p1}))', why: 'You subtracted first and then took the logarithm. Constant elasticity works with ratios: how many times larger is the new number?', fix: 'Divide inside the logarithm: LN(new units ÷ old units) ÷ LN(new price ÷ old price).' },
        { at: 'e', wrong: 'LN({q1}/{q2})/LN({p2}/{p1})', why: 'The size of your e is right, but the minus sign is gone. A plus would mean that more units are sold at a higher price. ABS takes the minus away. An extra minus in front of LN does the same, and so does one ratio that is turned round.', fix: 'Use no ABS, and put no minus in front. Use new divided by old for the units and also for the prices. Then e comes out negative.' },
        { at: 'e', wrong: '({q2}-{q1})/({p2}-{p1})', why: 'This is the change in units per 1 DKK, the slope of a straight line. An elasticity compares percentages.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: '(({q2}-{q1})/{q2})/(({p2}-{p1})/{p2})', why: 'You used plain percentage changes, measured from the new numbers. That is only a rough estimate here.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: '(({q2}-{q1})/({q1}+{q2}))/(({p2}-{p1})/({p1}+{p2}))', why: 'You used percentage changes from the middle of the two points. That comes close, but it is not exact for this curve.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: '(({p2}-{p1})/{p1})/(({q2}-{q1})/{q1})', why: 'You divided the price change by the change in units. It must be the other way round, and with logarithms.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: '({q2}/{q1})/({p2}/{p1})', why: 'You divided the two ratios, but forgot the logarithms.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: 'LN({q2}/{q1})/({p2}/{p1}-1)', why: 'You used the logarithm for the units, but a plain percentage for the price.', fix: 'Take the logarithm of both ratios.' },
        { at: 'e', wrong: 'LN({q2})/LN({p2})', why: 'You used only the second point. An elasticity compares two points.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: 'LN({q1})/LN({p1})', why: 'You used only the first point. An elasticity compares two points.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: 'LN({q2}/{q1})-LN({p2}/{p1})', why: 'You subtracted the two logarithms. An elasticity is one change divided by the other.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: 'ROUND(LN({q2}/{q1})/LN({p2}/{p1}),0)', why: 'You rounded e to a whole number. The later steps then work with the rounded number.', fix: 'Keep all decimals of e in the cell.' },
        { at: 'e', wrong: 'ROUND(LN({q2}/{q1})/LN({p2}/{p1}),1)', why: 'You rounded e to one decimal. The later steps then work with the rounded number.', fix: 'Keep all decimals of e in the cell.' },
        { at: 'ps', wrong: '{c}*(1-1/{e})', why: 'You added 1 ÷ e (without its minus sign) to 1 and multiplied the cost by it. The mark-up comes out too small.', fix: 'Best price = cost × e ÷ (1 + e), with the negative e.' },
        { at: 'ps', wrong: '{c}*(1+1/{e})', why: 'You multiplied the cost by 1 + 1 ÷ e. This gives a price below the cost.', fix: 'Divide the cost by 1 + 1 ÷ e. That is the same as cost × e ÷ (1 + e).' },
        ...[1, 2].filter((k) => k === 1 || (+e).toFixed(2) !== `${(+e).toFixed(1)}0`).map((k) => ({ id: `ps-minus${k}`, at: 'ps', wrong: `{c}*ROUND(-{e},${k})/(1+ROUND(-{e},${k}))`, why: 'You used e without its minus sign: a plus number, and rounded too. The rule is e ÷ (1 + e) with the negative e. With a plus number the price comes out below the cost.', fix: 'Do not type e. Click the cell with e, so that the minus sign and all decimals stay.' })),
        { at: 'ps', wrong: '-{c}*{e}/(1-{e})', why: 'There is a plus where a minus is, or the other way round. The rule is e ÷ (1 + e), with the negative e. Your number is what e ÷ (e − 1) gives. It is also what you get when you leave the minus of e away. Then the price comes out below the cost.', fix: 'Put 1 + e below the line, not e − 1, and keep the minus sign of e.' },
        { at: 'ps', wrong: '{c}*{e}/1+{e}', why: 'Brackets. Only the 1 is below the line, and e is added at the end.', fix: 'Put 1 + e in brackets: cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{p1}*{e}/(1+{e})', why: 'You put the mark-up on the old price. It belongs on the unit cost.', fix: 'Best price = unit cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{p2}*{e}/(1+{e})', why: 'You put the mark-up on the new price. It belongs on the unit cost.', fix: 'Best price = unit cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{c}/(1+{e})', why: 'You left e out on top of the fraction.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '({q1}/{p1}+{c})/2', why: 'This is the rule for a straight demand line. Here the elasticity is constant, so the demand is a curve.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'q', wrong: '{q1}*({p1}/{ps})^{e}', why: 'In your formula a higher price gives more units. It must be the other way round. This number comes out when the price ratio is upside down. It is the same number when e has lost its minus sign.', fix: 'Take best price divided by old price, and raise it to the power e with its minus sign.' },
        { at: 'q', wrong: '{q1}*(1+{e}*({ps}-{p1})/{p1})', why: 'You moved along a straight line: e times the price change in percent. With constant elasticity the demand is a curve.', fix: 'Units = old units × (best price ÷ old price) to the power e.' },
        { at: 'q', wrong: '{q2}*({ps}/{p1})^{e}', why: 'You mixed the two points: units of the second with the price of the first.', fix: 'Take units and price from the same row.' },
        { at: 'q', wrong: '{q1}*({ps}/{p2})^{e}', why: 'You mixed the two points: units of the first with the price of the second.', fix: 'Take units and price from the same row.' },
        { at: 'q', wrong: '{q1}*({ps}/{p1})*{e}', why: 'You multiplied by e. The e belongs in the power.', fix: 'Units = old units × (best price ÷ old price) to the power e.' },
        { at: 'q', wrong: '{q1}*{p1}/{ps}', why: 'You let the units fall in step with the price. That would be right only for e = −1.', fix: 'Raise best price ÷ old price to the power e.' },
        { at: 'q', wrong: '{q1}*{ps}/{p1}', why: 'You forgot the power e. Then more units are sold at a higher price.', fix: 'Raise best price ÷ old price to the power e.' },
        { at: 'q', wrong: '{q1}+({ps}-{p1})*({q2}-{q1})/({p2}-{p1})', why: 'You drew a straight line through the two points. With constant elasticity the demand is a curve.', fix: 'Units = old units × (best price ÷ old price) to the power e.' },
        { at: 'q', wrong: '{ps}^{e}', why: 'You left out k. The power alone says nothing about how many people buy.', fix: 'Start from a known point: old units × (best price ÷ old price) to the power e.' },
        { at: 'g', wrong: '{ps}*{q}', why: 'This is the revenue. The unit cost is missing.', fix: 'Subtract the unit cost from the price first.' },
        { at: 'g', wrong: '({ps}-{c})*{q1}', why: 'You used the units at the old price.', fix: 'Use the units at the best price.' },
        { at: 'e', wrong: '(({q2}-{q1})/{q1})/(({p2}-{p1})/{p1})', why: 'You used plain percentage changes. That is a good quick estimate, but not exact here.', fix: 'For constant elasticity use logarithms: ln(q2 ÷ q1) ÷ ln(p2 ÷ p1).' },
        { at: 'e', wrong: 'LN({p2}/{p1})/LN({q2}/{q1})', why: 'You divided the wrong way round.', fix: 'Units go on top, price below.' },
        { at: 'ps', wrong: '{c}*{e}/(1-{e})', why: 'Below the line you wrote 1 − e. But the rule needs 1 + e. Your e is negative, so 1 − e is positive, and the price comes out below 0.', fix: 'Best price = cost × e ÷ (1 + e), with the negative e.' },
        { at: 'ps', wrong: '{c}*(1+{e})/{e}', why: 'You turned the fraction upside down.', fix: 'Best price = cost × e ÷ (1 + e). It must be above the cost.' },
        { at: 'ps', wrong: '-{c}*{e}', why: 'You only multiplied the cost by the size of e.', fix: 'Divide by (1 + e) too: cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{c}*{e}', why: 'You only multiplied the cost by e.', fix: 'Divide by (1 + e) too: cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '({p1}+{q1}/(({q1}-{q2})/({p2}-{p1}))+{c})/2', why: 'You used a straight demand line through the two points. But here the elasticity is constant, so the demand is a curve and the best price follows from e.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'q', id: 'q-line', over: { ps: '({p1}+{q1}/(({q1}-{q2})/({p2}-{p1}))+{c})/2', q: '{q1}-(({q1}-{q2})/({p2}-{p1}))*({ps}-{p1})' }, why: 'You used a straight demand line through the two points. But here the elasticity is constant, so the demand is a curve and the best price follows from e.', fix: 'Best price = cost × e ÷ (1 + e). Then units = old units × (best price ÷ old price) to the power e.' },
        { at: 'ps', wrong: '{c}*(1+{e}/(1+{e}))', why: 'You added the cost once more. The part e ÷ (1 + e) already is the whole price as a multiple of the cost.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{c}+{e}/(1+{e})', why: 'You added the part with e to the cost. It says how many times the cost you should ask.', fix: 'Multiply: best price = cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '({p1}+{p2})/2', why: 'You took the middle of the two old prices. That says nothing about the profit.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '({p1}+{c})/2', why: 'You took the middle between the old price and the cost. The middle rule needs the price where nobody buys, and this curve has no such price.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{p1}*(1+1/{e})', why: 'You used the old price and turned the rule round. This gives the cost that would fit the old price.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'ps', wrong: '{c}*2', why: 'You doubled the cost. That is right only when e is exactly −2.', fix: 'Best price = cost × e ÷ (1 + e).' },
        { at: 'q', wrong: '{q1}*({c}/{p1})^{e}', why: 'You put the unit cost into the demand curve. Customers react to the price.', fix: 'Use the best price: old units × (best price ÷ old price) to the power e.' },
        { at: 'q', wrong: '({q1}+{q2})/2', why: 'You took the average of the two old numbers of units. They belong to the old prices.', fix: 'Use old units × (best price ÷ old price) to the power e.' },
        { at: 'q', wrong: '{q1}*(1+{e}*({ps}-{p1})/100)', why: 'You multiplied e by a change in DKK. e works on percentages, and only for very small changes.', fix: 'Use old units × (best price ÷ old price) to the power e.' },
        { at: 'q', wrong: '{q1}*({ps}/{p1})^(1+{e})', why: 'You raised the ratio to the power 1 + e. This shows how the revenue changes, not the units.', fix: 'Use the power e.' },
        { at: 'e', wrong: '({q2}/{q1}-1)/LN({p2}/{p1})', why: 'You used a plain percentage for the units, but the logarithm for the price.', fix: 'Take the logarithm of both ratios.' },
      ],
      check: (v) => v('e') < -1.4 && v('ps') < 5 * c && Math.abs(p2 - p1) >= 2 && Math.min(p1, p2) > 1.05 * c,
      meaning: (v) => `A price rise of 1% costs about ${s(-v('e'), 1)}% of the units. The best price is ${s(v('ps') / c, 2)} times the cost. ${Math.abs(v('ps') - p2) < 1 ? `The price of today (${p2}) is already very close to it.` : `So the firm should ${v('ps') < p2 ? 'lower' : 'raise'} the price from ${p2} to about ${n(v('ps'), 0)}.`} Then it sells about ${n(v('q'), 0)} pairs a month and earns ${n(v('g'), 0)}. ${v('ps') < 0.98 * Math.min(p1, p2) || v('ps') > 1.02 * Math.max(p1, p2) ? `But be careful: the firm has only tried ${p1} and ${p2}, and the best price lies outside these two. So it should first test a price in that direction. ` : ''}If the customers become more sensitive, the best price goes down: with e = −2 it is −2 ÷ −1 = 2 times the cost, with e = −3 only −3 ÷ −2 = 1.5 times.`,
    };
  },
};

// for the solver traps: the best price of one watch while the other price stays (joint = with the profit of the other watch)
const one1 = (v, i, other, joint) => (v(`a.${i}`) + v('g') * other + v(`b.${i}`) * v(`c.${i}`) + (joint ? v('g') * (other - v(`c.${3 - i}`)) : 0)) / (2 * v(`b.${i}`));
// both prices together, with other unit costs or another g than in the table (for the wrong ideas)
const joint2 = (v, c1, c2, g1 = v('g'), g2 = v('g')) => { const A = 2 * v('b.1'), D = 2 * v('b.2'), G = g1 + g2, e = v('a.1') + v('b.1') * c1 - g2 * c2, f = v('a.2') + v('b.2') * c2 - g1 * c1, t = A * D - G * G; return [(e * D + G * f) / t, (A * f + G * e) / t]; };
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
      solver: { traps: [
        { plan: (v) => [1, 2].map((i) => (v(`a.${i}`) / v(`b.${i}`) + v(`c.${i}`)) / 2), why: 'You found the best price of each watch as if it were alone: the middle between the price where nobody buys and the unit cost. But customers switch between the two watches. When one gets more expensive, some of its customers buy the other one, and the firm still earns money. So both prices can be higher.', fix: 'Let Solver change both prices at the same time, with the customers who switch in both demand formulas' },
        { plan: (v) => [1, 2].map((i) => v(`a.${i}`) / v(`b.${i}`) / 2), why: 'You took half of the highest price for each watch. That leaves out the unit cost and the customers who switch between the two watches.', fix: 'The price must come from the demand formulas, not from a rule of thumb. Both prices must be changed together' },
        { plan: (v) => joint2(v, 0, 0), why: 'These are the two prices with the highest revenue, not with the highest profit. Revenue forgets that every watch costs money to make. So both prices are too low: you sell many watches, but each one earns too little.', fix: 'The goal must be the profit: price minus unit cost, times units, for both watches. Check which cell stands as the objective' },
        { plan: (v) => joint2(v, v('c.2'), v('c.1')), why: 'These are the best prices when the two unit costs have changed places: the Basic got the cost of the Pro, and the Pro got the cost of the Basic.', fix: 'Take each unit cost from the column of the same watch' },
        { plan: (v) => joint2(v, 0, v('c.2')), why: 'These are the best prices when the Basic costs nothing to make. So the Basic is too cheap.', fix: 'Subtract the unit cost of the Basic from its price in the total profit' },
        { plan: (v) => joint2(v, v('c.1'), 0), why: 'These are the best prices when the Pro costs nothing to make. So the Pro is too cheap.', fix: 'Subtract the unit cost of the Pro from its price in the total profit' },
        { plan: (v) => [1, 2].map((i) => v(`a.${i}`) / v(`b.${i}`)), why: 'These are the prices where each watch alone has no buyers any more (units at price 0, divided by the units lost). That is the end of the demand line, not the best price.', fix: 'A good price lies between the unit cost and this end of the line. Look for the highest total profit' },
        { plan: (v) => { const c1 = v('c.1'), c2 = v('c.2'), k1 = v('b.1') - v('g'), k2 = v('b.2') - v('g'), t = (v('a.1') + v('a.2') + c1 * k1 + c2 * k2) / (2 * (k1 + k2)); return [t, t]; }, why: 'You used one price for both watches. But they have different costs and different customers, so each needs its own price.', fix: 'Use two price cells and change both' },
        { plan: (v) => [v('x.2'), v('x.1')], why: 'The two prices stand the wrong way round: the price of the Pro is in the cell of the Basic, and the other way round.', fix: 'The first changing cell is the Basic and the second one is the Pro. Swap the two numbers' },
        { plan: (v) => [10 * v('x.1'), 10 * v('x.2')], why: 'You multiplied the best prices by 10 to get DKK. But all prices and costs in the table are in 10 DKK, and the answer must use the same unit.', fix: 'Take the numbers in the two price cells as they are' },
        { over: { q2: '{a.2}-{b.2}*{x.2}' }, anyway: true, why: 'The customers who change from the Basic to the Pro are missing in the units of the Pro.', fix: 'Units Pro get + g × price Basic.' },
        { over: { q1: '{a.1}-{b.1}*{x.1}' }, anyway: true, why: 'The customers who change from the Pro to the Basic are missing in the units of the Basic.', fix: 'Units Basic get + g × price Pro.' },
        { when: (x, v, broken, b) => x.some((t, i) => Math.abs(t - v(`c.${i + 1}`)) < 1e-6), why: (x, v) => { const i = Math.abs(x[0] - v('c.1')) < 1e-6 ? 0 : 1, w = ['Basic', 'Pro']; return `The price of the ${w[i]} is still its unit cost, ${s(x[i], 2)}. At this price each ${w[i]} earns nothing.`; }, fix: 'Both price cells must stand in “By changing”, not only one of them' },
        { when: (x, v) => { const k = x[0] / v('c.1'); return k > 1.01 && Math.abs(k - 2) > 1e-6 && Math.abs(x[1] / v('c.2') - k) < 1e-6; }, why: (x, v) => `Both prices are the unit cost plus ${s((x[0] / v('c.1') - 1) * 100, 1)}%: ${s(v('c.1'), 2)} became ${s(x[0], 2)} and ${s(v('c.2'), 2)} became ${s(x[1], 2)}. Such a fixed markup looks only at the cost. It does not ask how many customers leave when the price goes up.`, fix: 'Do not work the prices out from the cost. Type plain numbers into the two price cells as a start and let Solver change them' },
        { when: (x, v) => { const k = x[0] - v('c.1'); return k > 0.5 && Math.abs(x[1] - v('c.2') - k) < 1e-6; }, why: (x, v) => `Both prices are the unit cost plus the same amount, ${s(x[0] - v('c.1'), 2)}. Such a fixed markup looks only at the cost. It does not ask how many customers leave when the price goes up.`, fix: 'Do not work the prices out from the cost. Type plain numbers into the two price cells as a start and let Solver change them' },
        { plan: (v) => [1, 2].map((i) => 2 * v(`c.${i}`)), why: 'You doubled the unit cost of each watch. This rule does not look at the customers at all.', fix: 'The price must come from the demand formulas, not from a rule of thumb. Both prices must be changed together' },
        { over: { q1: '{a.1}-{b.1}*{x.1}', q2: '{a.2}-{b.2}*{x.2}' }, why: 'You left out the customers who change to the other watch. So each watch is priced as if it were alone, and both prices are too low.', fix: 'Units Basic get + g × price Pro, and units Pro get + g × price Basic.' },
        { over: { q1: '{a.1}-{b.1}*{x.1}+{g}*{x.1}', q2: '{a.2}-{b.2}*{x.2}+{g}*{x.2}' }, why: 'You used the own price again for the customers won. They depend on the price of the other watch.', fix: 'Units Basic get + g × price Pro, and units Pro get + g × price Basic.' },
        { over: { q1: '{a.1}-{b.1}*{x.1}-{g}*{x.2}', q2: '{a.2}-{b.2}*{x.2}-{g}*{x.1}' }, why: 'You subtracted the customers from the other watch in both formulas. A higher price of the other watch brings customers.', fix: 'Units Basic get + g × price Pro, and units Pro get + g × price Basic.' },
        { plan: (v) => { const x = one1(v, 1, v('c.2'), true); return [x, one1(v, 2, x, true)]; }, why: 'You found the prices one after the other: first the best Basic price while the Pro still had its start price, then the best Pro price. But with the new Pro price the Basic price is no longer the best one.', fix: 'Let Solver change both price cells at the same time.' },
        { plan: (v) => { const x = one1(v, 2, v('c.1'), true); return [one1(v, 1, x, true), x]; }, why: 'You found the prices one after the other: first the best Pro price while the Basic still had its start price, then the best Basic price. But with the new Basic price the Pro price is no longer the best one.', fix: 'Let Solver change both price cells at the same time.' },
        { plan: (v) => [one1(v, 1, v('c.2')), one1(v, 2, v('c.1'))], why: (x, v) => `You found the best price of each watch alone, while the other watch still had its start price: Basic with the Pro at ${v('c.2')}, and Pro with the Basic at ${v('c.1')}. But then you changed both prices. With the new price of the other watch, your price is no longer the best one. And each price only looks at the profit of its own watch, although customers switch between the two.`, fix: 'Do not work the two prices out one by one. Let Solver change both price cells at the same time, with the total profit as the goal' },
        { plan: (v) => [one1(v, 1, v('c.2'), true), one1(v, 2, v('c.1'), true)], why: (x, v) => `You found the best price of each watch alone, while the other watch still had its start price: Basic with the Pro at ${v('c.2')}, and Pro with the Basic at ${v('c.1')}. But then you changed both prices. With the new price of the other watch, your price is no longer the best one.`, fix: 'Do not work the two prices out one by one. Let Solver change both price cells at the same time, with the total profit as the goal' },
        { plan: (v) => { const x = one1(v, 1, v('c.2')); return [x, one1(v, 2, x)]; }, why: 'You found the prices one after the other: first the best Basic price, then the best Pro price, each for its own profit. But when the Pro price changes, the Basic price is no longer the best one.', fix: 'Set the total profit as the goal and let Solver change both price cells at the same time.' },
        { plan: (v) => { let x = [v('c.1'), v('c.2')]; for (let i = 0; i < 200; i++) x = [one1(v, 1, x[1]), one1(v, 2, x[0])]; return x; }, why: 'Each of your prices is the best one for the profit of its own watch. But the firm owns both: a customer who leaves one watch and buys the other is not lost.', fix: 'Set the total profit of both watches as the goal.' },
      ], goal: 'z', vars: 'x', names: ['Price of Basic', 'Price of Pro'], rules: [], method: 'grg' },
      check: (v) => v('q1') > 30 && v('q2') > 30 && c[1] > c[0] && v('x.2') > v('x.1') + 2, // the Pro costs more and has the higher price
      answers: [{ label: 'Best price of Basic', of: 'x.1' }, { label: 'Best price of Pro', of: 'x.2' }, { label: 'Highest total profit', of: 'z', how: 'Read the profit cell after Solver has found the prices.' }],
      slips: [
        { id: 'z-unit2', at: 'z', wrong: '({x.1}-{c.1})*{q1}+{q2}', why: 'You added the units of the Pro in place of its profit. Units are a number of watches, not money.', fix: 'Multiply the units of the Pro by its margin (price minus unit cost) first.' },
        { id: 'z-unit1', at: 'z', wrong: '{q1}+({x.2}-{c.2})*{q2}', why: 'You added the units of the Basic in place of its profit. Units are a number of watches, not money.', fix: 'Multiply the units of the Basic by its margin (price minus unit cost) first.' },
        { id: 'z-both1', at: 'z', wrong: '({x.1}-{c.1})*{q1}+({x.2}-{c.2})*{q1}', why: 'You multiplied both margins by the units of the Basic. The Pro has its own number of buyers.', fix: 'Multiply the margin of the Pro by the units of the Pro.' },
        { id: 'z-both2', at: 'z', wrong: '({x.1}-{c.1})*{q2}+({x.2}-{c.2})*{q2}', why: 'You multiplied both margins by the units of the Pro. The Basic has its own number of buyers.', fix: 'Multiply the margin of the Basic by the units of the Basic.' },
        { id: 'z-dkk', at: 'z', wrong: '({x.1}-{c.1}*10)*{q1}+({x.2}-{c.2}*10)*{q2}', why: 'You used the unit costs in DKK, but the prices are in 10 DKK. The two units do not fit together.', fix: 'Take the unit costs from the table as they are. They are in 10 DKK, like the prices.' },
        { id: 'z-ten', at: 'z', wrong: '(({x.1}-{c.1})*{q1}+({x.2}-{c.2})*{q2})*10', why: 'You multiplied the profit by 10. The prices and the costs already use the unit of the question, so the profit comes out in this unit too.', fix: 'Take the “times 10” out and keep the unit of the table.' },
        { id: 'z-tenth', at: 'z', wrong: '(({x.1}-{c.1})*{q1}+({x.2}-{c.2})*{q2})/10', why: 'You divided the profit by 10. The prices and the costs already use the unit of the question, so the profit comes out in this unit too.', fix: 'Take the “divided by 10” out and keep the unit of the table.' },
        { id: 'z-avg', at: 'z', wrong: '(({x.1}-{c.1})*{q1}+({x.2}-{c.2})*{q2})/2', why: 'You divided by the number of watches. That is an average, but the question asks for the profit of both together.', fix: 'Add the profit of both watches and stop there.' },
        { id: 'z-start', at: 'z', wrong: '({x.1}-{c.1})*{a.1}+({x.2}-{c.2})*{a.2}', why: 'You used the units at price 0. At a real price fewer people buy.', fix: 'Multiply each margin by the units from the demand formula.' },
        { id: 'z-minus', at: 'z', wrong: '({x.1}-{c.1})*{q1}-({x.2}-{c.2})*{q2}', why: 'You subtracted the profit of the Pro. The firm earns both.', fix: 'Put a plus between the two watches.' },
        { at: 'z', wrong: '({x.1}-{c.1})*{q1}+{x.2}*{q2}', why: 'You took the unit cost off the Basic only. Each Pro costs money to make too.', fix: 'Subtract the unit cost of the Pro from the price of the Pro, in the same way as for the Basic.' },
        { at: 'z', wrong: '{x.1}*{q1}+({x.2}-{c.2})*{q2}', why: 'You took the unit cost off the Pro only. Each Basic costs money to make too.', fix: 'Subtract the unit cost of the Basic from the price of the Basic, in the same way as for the Pro.' },
        { at: 'z', wrong: '{x.1}*{q1}+{x.2}*{q2}-{c.1}-{c.2}', why: 'You subtracted each unit cost only once. But every watch that is made costs this much.', fix: 'Subtract the unit cost from the price first, then multiply by the units.' },
        { at: 'z', wrong: '({x.1}-{c.2})*{q1}+({x.2}-{c.1})*{q2}', why: 'The two unit costs have changed places: the Basic got the cost of the Pro, and the Pro got the cost of the Basic.', fix: 'Take the unit cost from the column of the same watch.' },
        { at: 'z', wrong: '({x.1}+{x.2}-{c.1}-{c.2})*({q1}+{q2})', why: 'You added the two margins, added the units, and multiplied the two sums. That gives every watch the margin of both watches.', fix: 'Work out margin times units for each watch, then add the two profits.' },
        { at: 'z', wrong: '({x.1}-{c.1})*{q2}+({x.2}-{c.2})*{q1}', why: 'You crossed the units: the margin of one watch is multiplied by the units of the other one.', fix: 'Multiply the margin of each watch by its own units.' },
        { at: 'q1', wrong: '{a.1}-{b.1}*{x.1}', why: 'You left out the customers who come from the other watch. When the other watch gets more expensive, some of its customers buy this one.', fix: 'Add the units won per 1 of the other price, times the other price.' },
        { at: 'q1', wrong: '{a.1}-{b.1}*{x.1}+{g}*{x.1}', why: 'You used the price of the same watch again for the customers won. They depend on the price of the other watch.', fix: 'Multiply the units won by the price of the other watch.' },
        { at: 'q1', wrong: '{a.1}-{b.1}*{x.1}-{g}*{x.2}', why: 'You subtracted the customers from the other watch. A higher price of the other watch brings customers, it does not take them away.', fix: 'Add this part.' },
        { at: 'q1', wrong: '{a.1}+{b.1}*{x.1}+{g}*{x.2}', why: 'You added the units for the own price. A higher price of this watch costs units.', fix: 'Subtract units lost per 1 of own price, times the own price.' },
        { at: 'q1', wrong: '{a.1}-{b.1}*{x.2}+{g}*{x.1}', why: 'You swapped the two prices in this formula. The units lost belong to the own price, the units won to the other price.', fix: 'Own price with the units lost, other price with the units won.' },
        { at: 'q1', wrong: '{a.1}-{b.2}*{x.1}+{g}*{x.2}', why: 'You used the units lost of the other watch.', fix: 'Take the number from the column of this watch.' },
        { at: 'q1', wrong: '{a.1}-{b.1}*({x.1}-{x.2})', why: 'You used the difference of the two prices with the units lost. But only a small part of the lost customers goes to the other watch.', fix: 'Use the own price with the units lost, and the other price with the units won.' },
        { at: 'q1', wrong: '{a.1}-{b.1}*{x.1}+{g}', why: 'You added the units won only once. They come for each 1 of the other price.', fix: 'Multiply them by the price of the other watch.' },
        { at: 'q2', wrong: '{a.2}-{b.2}*{x.2}', why: 'You left out the customers who come from the other watch. When the other watch gets more expensive, some of its customers buy this one.', fix: 'Add the units won per 1 of the other price, times the other price.' },
        { at: 'q2', wrong: '{a.2}-{b.2}*{x.2}+{g}*{x.2}', why: 'You used the price of the same watch again for the customers won. They depend on the price of the other watch.', fix: 'Multiply the units won by the price of the other watch.' },
        { at: 'q2', wrong: '{a.2}-{b.2}*{x.2}-{g}*{x.1}', why: 'You subtracted the customers from the other watch. A higher price of the other watch brings customers, it does not take them away.', fix: 'Add this part.' },
        { at: 'q2', wrong: '{a.2}+{b.2}*{x.2}+{g}*{x.1}', why: 'You added the units for the own price. A higher price of this watch costs units.', fix: 'Subtract units lost per 1 of own price, times the own price.' },
        { at: 'q2', wrong: '{a.2}-{b.2}*{x.1}+{g}*{x.2}', why: 'You swapped the two prices in this formula. The units lost belong to the own price, the units won to the other price.', fix: 'Own price with the units lost, other price with the units won.' },
        { at: 'q2', wrong: '{a.2}-{b.1}*{x.2}+{g}*{x.1}', why: 'You used the units lost of the other watch.', fix: 'Take the number from the column of this watch.' },
        { at: 'q2', wrong: '{a.2}-{b.2}*({x.2}-{x.1})', why: 'You used the difference of the two prices with the units lost. But only a small part of the lost customers goes to the other watch.', fix: 'Use the own price with the units lost, and the other price with the units won.' },
        { at: 'q2', wrong: '{a.2}-{b.2}*{x.2}+{g}', why: 'You added the units won only once. They come for each 1 of the other price.', fix: 'Multiply them by the price of the other watch.' },
        { at: 'z', wrong: '({x.1}-{c.1})*{q1}+({x.2}-{c.1})*{q2}', why: 'You used the unit cost of the Basic for both watches. The Pro costs more to make.', fix: 'Subtract the cost of the Pro from the price of the Pro.' },
        { at: 'z', wrong: '({x.1}-{c.2})*{q1}+({x.2}-{c.2})*{q2}', why: 'You used the unit cost of the Pro for both watches.', fix: 'Subtract the cost of the Basic from the price of the Basic.' },
        { at: 'z', wrong: '({x.1}-{c.2})*{q1}+({x.2}-{c.1})*{q2}', why: 'You swapped the two unit costs.', fix: 'Each price goes with the cost of the same watch.' },
        { at: 'z', wrong: '{x.1}*{q1}+{x.2}*{q2}', why: 'This is the revenue. The costs of making the watches are missing.', fix: 'Subtract the unit cost from each price first.' },
        { at: 'z', wrong: '({x.1}-{c.1}+{x.2}-{c.2})*({q1}+{q2})', why: 'You added the two margins and multiplied by all units. Then every watch earns the margin of both.', fix: 'Work out margin times units for each watch, then add the two.' },
        { at: 'z', wrong: '({x.1}-{c.1})*{q2}+({x.2}-{c.2})*{q1}', why: 'You crossed the watches: the margin of one is multiplied by the units of the other.', fix: 'Margin and units must belong to the same watch.' },
        { at: 'z', wrong: '{x.1}*{q1}+{x.2}*{q2}-{c.1}-{c.2}', why: 'You subtracted the cost of only one watch of each kind.', fix: 'Every unit costs money: subtract the unit cost from the price before you multiply.' },
        { at: 'z', wrong: '({x.1}-{c.1})*{q1}', why: 'This is the profit of the Basic only.', fix: 'Add margin times units of the Pro.' },
        { at: 'z', wrong: '({x.2}-{c.2})*{q2}', why: 'This is the profit of the Pro only.', fix: 'Add margin times units of the Basic.' },
      ],
      meaning: (v) => `The firm should ask about ${s(v('x.1'), 1)} for Basic and ${s(v('x.2'), 1)} for Pro (in 10 DKK). The total profit is then ${n(v('z'), 0)} (in 10 DKK), so about ${n(v('z') * 10, 0)} DKK. Both prices are higher than if you looked at each watch alone. A customer who leaves Basic is not fully lost, because some of them buy the Pro.`,
    };
  },
};

const tariff = {
  id: 'price-two-part', title: 'Entry fee plus price per visit', ch: 'Nonlinear pricing',
  gen(r) {
    const f = firm(r), b = r.pick([0.05, 0.1, 0.15, 0.2]), c = r.step(10, 30, 5), top = c + r.step(40, 120, 10), a = +(b * top).toFixed(2), N = r.step(200, 1200, 100);
    return {
      text: `<p>${f} opens a climbing hall. It has ${n(N, 0)} members who are all alike. At a price of p per visit, each member comes <b>${a} − ${b} × p</b> times a month. One visit costs the hall ${c}.</p><p><b>Plan 1:</b> one price per visit, no fee. <b>Plan 2:</b> the price per visit equals the cost of ${c}, and there is a monthly fee as high as the members will accept. Find the profit per month of both plans.</p>`,
      // the margin of plan 1 in its own cell, made with the highest price: the number is the same as with the visits of plan 2, so look at the cells
      diag: ({ vals, ai, cell, raw }) => {
        const P1 = (top + c) / 2, near = (x, y) => typeof x === 'number' && Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)); if (ai !== 1 || !near(vals[1], (top - c) * (a - b * P1) * N)) return null;
        const all = 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('').flatMap((k) => Array.from({ length: 30 }, (_, i) => k + (i + 1))).filter((k) => raw(k).startsWith('=')), used = (k) => (raw(k).replace(/[$\s]/g, '').match(/[A-Z]\d+/g) || []);
        const g = all.filter((k) => near(cell(k), vals[1])), K = all.filter((k) => /^=[A-Z]\d+-([A-Z]\d+|[\d.]+)$/.test(raw(k).replace(/[$\s]/g, '')) && near(cell(k), top - c) && g.some((q) => used(q).includes(k))), T = K.length === 1 ? used(K[0]).find((k) => near(cell(k), top)) : null, Q = all.find((k) => near(cell(k), P1)); if (!T || !Q) return null;
        return { cell: K[0], why: `This is the margin of a visit in plan 1. But you used the highest price (${n(top, 2)}, cell ${T}). At this price nobody comes. In plan 1 members pay the best price of plan 1 (${n(P1, 2)}, cell ${Q}).`, fix: 'Margin = best price of plan 1 minus the cost of a visit.', f: raw(K[0]).replace(/\$/g, '').replace(new RegExp(`\\b${T}\\b`), Q) };
      },
      how: 'Plan 1 is a normal best-price problem for one member: take the middle between the cost and the price where nobody comes (a ÷ b). In plan 2 the visits earn nothing, because the price only pays the cost. All profit comes from the fee. The highest fee is the whole gain that a member gets from the visits: ½ × (highest price − price) × visits.',
      vars: `a = ${a} · b = ${b} · cost per visit = ${c} · members = ${n(N, 0)}`,
      data: [['Visits at price 0', K('a', a)], ['Visits lost per 1 DKK', K('b', b)], ['Cost per visit', K('c', c)], ['Members', K('N', N)]],
      steps: [
        S('top', 'Price where nobody comes', '{a}/{b}', 'visits at price 0 ÷ visits lost per 1 DKK. The demand is 0 at this price', 'n2'), S('p1', 'Plan 1: best price per visit', '({top}+{c})/2', 'the middle between the highest price and the cost', 'n2'),
        S('g1', 'Plan 1: profit', '({p1}-{c})*({a}-{b}*{p1})*{N}', 'margin times visits times members', 'n2'), S('q', 'Plan 2: visits per member', '{a}-{b}*{c}', 'put the price of plan 2, which equals the cost, into the demand line', 'n2'),
        S('fee', 'Plan 2: highest fee', '0.5*({top}-{c})*{q}', 'the gain of one member: a triangle, so half of (highest price − price) times visits', 'n2'), S('g2', 'Plan 2: profit', '{fee}*{N}', 'the fee of all members', 'n2'),
      ],
      more: (at, fill) => [ // another layout: visits and margin of plan 1 in their own cells
        { alt: { H1: fill('{a}-{b}*{p1}'), H2: fill('{p1}-{c}'), [at.g1]: fill('H2*H1*{N}'), H3: fill('{top}-{c}'), [at.fee]: fill('H3*{q}/2') },
          names: { H1: 'Plan 1: visits per member at the best price', H2: 'Plan 1: margin per visit, price minus cost', H3: 'Plan 2: height of the triangle, highest price minus cost' },
          lib: [
            { id: 'h1cost', step: 'H1', wrong: fill('{a}-{b}*{c}'), why: 'You put the cost into the demand line. In plan 1 members pay the best price of plan 1.', fix: 'Use visits = a − b × best price of plan 1.' },
            { id: 'h1margin', step: 'H1', wrong: fill('{a}-{b}*({p1}-{c})'), why: 'You put the margin (price minus cost) into the demand line. But members look at the whole price they pay, not at your margin.', fix: 'Use visits = a − b × best price of plan 1.' },
            { id: 'h1plus', step: 'H1', wrong: fill('{a}+{b}*{p1}'), why: 'You added b × price. A higher price means fewer visits.', fix: 'Use minus: a − b × price.' },
            { id: 'h1nob', step: 'H1', wrong: fill('{a}-{p1}'), why: 'You forgot b. Each 1 DKK takes away b visits, not one.', fix: 'Use visits = a − b × price.' },
            { id: 'h1all', step: 'H1', wrong: fill('{a}'), why: 'These are the visits at price 0. Plan 1 has a price, so members come less often.', fix: 'Use visits = a − b × price.' },
            { id: 'h2rev', step: 'H2', wrong: fill('{p1}'), why: 'You did not subtract the cost of a visit.', fix: 'Margin = price minus cost.' },
            { id: 'h2top', step: 'H2', wrong: fill('{top}-{c}'), why: 'You used the highest price, where nobody comes. The members of plan 1 pay the best price of plan 1.', fix: 'Margin = best price of plan 1 minus cost.' },
            { id: 'h3p1', step: 'H3', wrong: fill('{top}-{p1}'), why: 'You used the price of plan 1. In plan 2 the price per visit equals the cost.', fix: 'Use highest price minus cost.' },
            { id: 'h3top', step: 'H3', wrong: fill('{top}'), why: 'You did not subtract the cost. Only the part above the price a member pays is a gain.', fix: 'Use highest price minus cost.' },
          ] },
      ],
      answers: [{ label: 'Plan 1: best price per visit', of: 'p1', kind: 'money' }, { label: 'Plan 1: profit per month', of: 'g1', kind: 'money', how: 'Margin per visit × visits per member × members.' }, { label: 'Plan 2: highest monthly fee', of: 'fee', kind: 'money', how: 'Visits at a price equal to the cost, times the distance from the cost to the highest price, divided by 2.' }, { label: 'Plan 2: profit per month', of: 'g2', kind: 'money', how: 'The visits only cover their cost. So the profit is the fee times the members.' }],
      slips: [
        { id: 'g2-year', at: 'g2', wrong: '{fee}*{N}*12', why: 'You multiplied by 12 months. That is the profit of a whole year, but the question asks for one month.', fix: 'Stop after fee times members.' },
        { id: 'g1-year', at: 'g1', wrong: '({p1}-{c})*({a}-{b}*{p1})*{N}*12', why: 'You multiplied by 12 months. That is the profit of a whole year, but the question asks for one month.', fix: 'Stop after margin times visits times members.' },
        // prices from a short list of round numbers (every 20, 25 or 50 DKK) that miss the best one
        ...[20, 25, 50].flatMap((g) => { const x = (a / b + c) / 2, lo = Math.floor(x / g) * g; return [lo, lo + g].filter((y) => Math.abs(y - x) > 0.5 && y > c && y < a / b).map((y) => ({ at: 'p1', wrong: `${y}`, why: 'You took a round price close to the best one. When you try only a few prices, the best one can lie between them.', fix: 'Use the rule: the middle between the highest price and the cost.' })); }),
        { at: 'top', wrong: '{a}*{b}', why: 'You multiplied. The visits fall by b per 1 DKK, so they reach 0 at a divided by b.', fix: 'Divide the visits at price 0 by the visits lost per 1 DKK.' },
        { at: 'top', wrong: '{b}/{a}', why: 'You divided the wrong way round.', fix: 'Divide the visits at price 0 by the visits lost per 1 DKK.' },
        { at: 'p1', wrong: '{top}/2+{c}', why: 'Brackets. Only the highest price was divided by 2, not the whole sum.', fix: 'Add the cost first, then divide by 2.' },
        { at: 'p1', wrong: '{top}+{c}/2', why: 'Brackets. Only the cost was divided by 2, not the whole sum.', fix: 'Add the cost first, then divide by 2.' },
        { at: 'p1', wrong: '({top}-{c})/2', why: 'You subtracted the cost. The best price is the middle between the cost and the highest price.', fix: 'Add the cost to the highest price, then divide by 2.' },
        { at: 'p1', wrong: '{top}+{c}', why: 'You did not divide by 2.', fix: 'Take the middle: (highest price + cost) ÷ 2.' },
        { at: 'p1', wrong: '({a}+{c})/2', why: 'You used the visits at price 0 as if they were a price.', fix: 'Divide them by the visits lost per 1 DKK first. That gives the highest price.' },
        { at: 'g1', wrong: '{p1}*({a}-{b}*{p1})*{N}', why: 'Your number is the same as the revenue of plan 1: price × visits × members. That happens when you forget the cost of a visit. It also happens when you put the margin (price minus cost) into the demand line in place of the price.', fix: 'Profit = (price − cost) × visits × members. For the visits, put the whole price into the demand line.' },
        { at: 'g1', wrong: '({p1}-{c})*{a}*{N}', why: 'You used the visits at price 0. At a real price members come less often.', fix: 'Use the visits at the best price: a − b × price.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}-{b}*{c})*{N}', why: 'You used the visits of plan 2, where the price equals the cost. At the higher price of plan 1 members come less often.', fix: 'Use the visits at the price of plan 1: a − b × price.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}-{b}*({p1}-{c}))*{N}', why: 'Your number is the same as the revenue of plan 1: price × visits × members. That happens when you forget the cost of a visit. It also happens when you put the margin (price minus cost) into the demand line in place of the price.', fix: 'Profit = (price − cost) × visits × members. For the visits, put the whole price into the demand line.' },
        { at: 'g1', wrong: '({p1}-{c})*{N}', why: 'You counted only one visit for each member.', fix: 'Multiply by the visits per member too.' },
        { at: 'g1', wrong: '({p1}*({a}-{b}*{p1})-{c})*{N}', why: 'You subtracted the cost of only one visit. Every visit costs money.', fix: 'Subtract the cost from the price before you multiply by the visits.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}+{b}*{p1})*{N}', why: 'You added b × price. A higher price means fewer visits.', fix: 'Use minus: a − b × price.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}-{p1})*{N}', why: 'You forgot b. Each 1 DKK takes away b visits, not one.', fix: 'Use visits = a − b × price.' },
        { id: 'q-free', sure: true, at: 'q', wrong: '{a}', why: 'These are the visits at price 0, as if the visits were free. In plan 2 members still pay the cost for each visit, so they come less often.', fix: 'Put the price of plan 2, which equals the cost, into the demand line: a − b × cost.' },
        { at: 'q', wrong: '{a}-{b}*{p1}', why: 'This is only half of the visits in plan 2. It is the number of visits at the price of plan 1.', fix: 'Plan 2 has its own price per visit: exactly the cost. Put the cost into the demand line and stop there.' },
        { at: 'q', wrong: '{a}-{c}', why: 'You forgot b. Each 1 DKK takes away b visits, not one.', fix: 'Use visits = a − b × cost.' },
        { at: 'q', wrong: '{a}+{b}*{c}', why: 'You added b × price. A price means fewer visits, not more.', fix: 'Use minus: a − b × cost.' },
        { at: 'q', wrong: '({a}-{b}*{c})/2', why: 'This is only half of the visits in plan 2. It is the number of visits at the price of plan 1.', fix: 'Plan 2 has its own price per visit: exactly the cost. Put the cost into the demand line and stop there.' },
        { at: 'fee', wrong: '0.5*({top}-{p1})*{q}', why: 'Your fee is only half of the right one. That happens when you divide by 2 twice, or when you use a number of plan 1. In plan 2 a visit costs the member only as much as it costs the hall, so the gain of the member is larger.', fix: 'The fee is the triangle: 0.5 × (highest price − cost) × visits of plan 2.' },
        { at: 'fee', wrong: '0.5*({top}-{p1})*({a}-{b}*{p1})', why: 'This is the gain of a member in plan 1. In plan 2 the visits are cheaper, so members come more often and accept a higher fee.', fix: 'Plan 2 has its own price per visit: exactly the cost. Use it for the visits and for the height.' },
        { at: 'fee', wrong: '0.5*{top}*{q}', why: 'You did not take the cost into account everywhere. In plan 2 a member pays the cost for each visit, so the triangle is lower and also has fewer visits.', fix: 'Use highest price minus cost as the height, and the visits at a price equal to the cost.' },
        { at: 'fee', wrong: '0.5*({top}-{c})*{a}', why: 'You did not take the cost into account everywhere. In plan 2 a member pays the cost for each visit, so the triangle is lower and also has fewer visits.', fix: 'Use highest price minus cost as the height, and the visits at a price equal to the cost.' },
        { at: 'fee', wrong: '({p1}-{c})*({a}-{b}*{p1})', why: 'Your fee is only half of the right one. That happens when you divide by 2 twice, or when you use a number of plan 1. In plan 2 a visit costs the member only as much as it costs the hall, so the gain of the member is larger.', fix: 'The fee is the triangle: 0.5 × (highest price − cost) × visits of plan 2.' },
        { at: 'g2', wrong: '{fee}*{N}+{c}*{q}*{N}', why: 'You added the money for the visits. But each visit also costs the hall exactly this much, so nothing is left of it.', fix: 'Only the fees are profit: fee times members.' },
        { at: 'g2', wrong: '{fee}*{N}-{c}*{q}*{N}', why: 'You subtracted the cost of the visits. The members already pay exactly this cost with the price per visit.', fix: 'Only the fees are profit: fee times members.' },
        { at: 'g2', wrong: '{fee}*{N}*{q}', why: 'You multiplied by the visits. The fee is paid once a month, not for each visit.', fix: 'Multiply the fee by the members only.' },
        { at: 'g2', wrong: '{fee}*{N}+{g1}', why: 'You added the profit of plan 1. The hall uses either one plan or the other.', fix: 'For plan 2 only the fees count: fee times members.' },
        { at: 'g2', wrong: '{fee}*{N}+({p1}-{c})*{q}*{N}', why: 'You added a margin on the visits. In plan 2 the price per visit equals the cost, so there is no margin.', fix: 'Only the fees are profit: fee times members.' },
        { at: 'p1', wrong: '{top}/2', why: 'You left out the cost per visit.', fix: 'Take the middle between the highest price and the cost.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}-{b}*{p1})', why: 'This is the profit from one member.', fix: 'Multiply by the number of members.' },
        { at: 'fee', wrong: '({top}-{c})*{q}', why: 'You took the full rectangle.', fix: 'The gain is a triangle, so divide by 2.' },
        { at: 'fee', wrong: '0.5*{top}*{a}', why: 'This is the gain if the visits were free.', fix: 'The member pays the cost for each visit. Use (highest price − cost) and the visits at that price.' },
        { at: 'p1', wrong: '{top}', why: 'At this price nobody comes.', fix: 'Take the middle between this price and the cost.' },
        { at: 'q', wrong: '{b}*{c}', why: 'These are the visits you lose, not the visits that are left.', fix: 'Subtract them from the visits at price 0.' },
        { at: 'fee', wrong: '{c}*{q}', why: 'This is what a member pays for the visits, not the fee.', fix: 'The fee is the triangle: 0.5 × (highest price − cost) × visits.' },
        { at: 'fee', wrong: '{top}-{c}', why: 'This is the gain of only the very first visit.', fix: 'Take the whole triangle: half of (highest price − cost) × visits.' },
        { at: 'g2', wrong: '{fee}', why: 'This is the fee of one member.', fix: 'Multiply by the number of members.' },
        { at: 'p1', wrong: '{c}', why: 'This is the price per visit of plan 2. In plan 1 there is no fee, so the hall earns nothing at this price.', fix: 'Use the rule: the middle between the highest price and the cost.' },
        { at: 'p1', wrong: '2*{c}', why: 'You doubled the cost. This rule does not look at what the members would pay.', fix: 'Use the rule: the middle between the highest price and the cost.' },
        { at: 'p1', wrong: '{top}*2/3', why: 'You took two thirds of the highest price. This rule does not look at the cost.', fix: 'Use the rule: the middle between the highest price and the cost.' },
        { at: 'fee', wrong: '({top}-{c})/2', why: 'This is half of the height of the triangle. The visits are missing.', fix: 'Multiply by the visits of plan 2.' },
        { at: 'fee', wrong: '0.5*({top}-{c})*{q}*{N}', why: 'This is the fee money of all members together. The question asks for the fee of one member.', fix: 'Do not multiply by the members here.' },
        { at: 'fee', wrong: '0.5*({top}-{c})*{b}', why: 'You used the visits lost per 1 DKK as the width of the triangle. The width is the number of visits.', fix: 'Multiply by the visits of plan 2.' },
        { at: 'fee', wrong: '0.5*({top}-{c})*{q}+{c}*{q}', why: 'You added the money for the visits to the fee. The member pays this separately with the price per visit.', fix: 'The fee is only the triangle above the cost.' },
        { at: 'fee', wrong: '0.5*({top}-{c})*{q}-{c}', why: 'You took off the cost of one visit. The cost is already outside the triangle, because the height starts at the cost.', fix: 'Stop after half × height × visits.' },
        { at: 'fee', wrong: '({top}-{c})*{q}/3', why: 'You divided by 3. A triangle is half of the rectangle.', fix: 'Divide by 2.' },
        { at: 'g2', wrong: '{fee}*{N}-{g1}', why: 'This is how much more plan 2 earns than plan 1. The question asks for the whole profit of plan 2.', fix: 'Stop after fee times members.' },
        { at: 'g2', wrong: '({fee}+{c})*{N}', why: 'You added the price of a visit to the fee. This money only pays the cost of the visit.', fix: 'Only the fees are profit: fee times members.' },
        { at: 'g2', wrong: '({fee}-{c})*{N}', why: 'You took a cost off the fee. The members already pay the cost of their visits with the price per visit.', fix: 'Only the fees are profit: fee times members.' },
        { at: 'g1', wrong: '({p1}-{c})*({a}-{b}*{p1})*{N}/2', why: 'You halved the profit. The half belongs to the triangle in plan 2.', fix: 'Plan 1: margin times visits times members.' },
        { at: 'g1', wrong: '{p1}*({a}-{b}*{p1})*{N}-{c}*{N}', why: 'You paid the cost of only one visit for each member. Every visit costs money.', fix: 'Subtract the cost from the price before you multiply by the visits.' },
      ],
      meaning: (v) => `Plan 2 earns ${n(v('g2'), 0)} a month, plan 1 only ${n(v('g1'), 0)}. So the hall should choose plan 2: a low price of ${c} per visit and a fee of up to ${n(v('fee'), 2)}. Plan 2 earns exactly twice as much here. In real life members are different, so a fee this high scares the light users away. That is why many firms offer two or three plans.`,
    };
  },
};

// two demand curves through the same data: which one fits better?
const curve = {
  id: 'price-curve', title: 'Line or power curve?', ch: 'Demand curve',
  gen(r) {
    const f = firm(r), power = r.chance(0.3), c = r.step(20, 60, 5), p0 = c + r.step(5, 20, 5), st = r.pick([10, 15, 20]), N = 8, P = r.shuffle(Array.from({ length: N }, (_, i) => p0 + i * st)), e = -r.step(1.6, 2.8, 0.2), k = r.step(400, 1200, 50) * p0 ** -e, b = r.step(2, 6, 0.5), a = b * (p0 + 7 * st) * r.step(1.15, 1.5, 0.05), Q = P.map((x) => Math.round((power ? k * x ** e : a - b * x) * (1 + (r.next() - 0.5) * 0.08)));
    return {
      text: `<p>${f} has sold a lamp at ${N} different prices. The sheet shows the units sold per month. One lamp costs ${c} to buy.</p><p>Fit a straight line (q = a − b × p) and a power curve (q = k × p<sup>e</sup>). Which one fits the data better? Compare the sum of the squared errors in units. What is the best price with the better curve?</p>`,
      how: 'Line: b and a with SLOPE and INTERCEPT. Power curve: first make two columns with the logarithms of prices and units. Then e = SLOPE of the logarithms, and k = EXP of the INTERCEPT. For each row, work out the units from both formulas, take the difference to the real units and square it.',
      vars: `${N} prices from ${p0} to ${p0 + 7 * st} · unit cost ${c}`,
      data: [['Price', 'Units'], ...P.map((x, i) => [K(`p.${i + 1}`, x), K(`q.${i + 1}`, Q[i])]), ['Unit cost', K('c', c)]],
      along: 'p',
      steps: [
        S('b', 'Line: b', '-SLOPE({q},{p})', 'units lost per 1 DKK', 'p4'), S('a', 'Line: a', 'INTERCEPT({q},{p})', 'units at price 0', 'n2'),
        B('lp', N, 'ln of the price', (i) => `LN({p.${i}})`, 'for the power curve', 'p4'), B('lq', N, 'ln of the units', (i) => `LN({q.${i}})`, 'for the power curve', 'p4'),
        S('e', 'Power curve: e', 'SLOPE({lq},{lp})', 'the slope of the logarithms is the elasticity', 'p4'), S('k', 'Power curve: k', 'EXP(INTERCEPT({lq},{lp}))', 'EXP turns the logarithm back into a normal number', 'n2'),
        B('sl', N, 'Squared error of the line', (i) => `({q.${i}}-({$a}-{$b}*{p.${i}}))^2`, 'real units minus the units from the line, squared', 'n2'),
        B('sp', N, 'Squared error of the power curve', (i) => `({q.${i}}-{$k}*{p.${i}}^{$e})^2`, 'real units minus the units from the curve, squared', 'n2'),
        S('L', 'Line: sum of the squared errors', 'SUM({sl})', 'smaller is better', 'n2'), S('W', 'Power curve: sum of the squared errors', 'SUM({sp})', 'smaller is better', 'n2'),
        S('ps', 'Best price', 'IF({L}<{W},({a}/{b}+{c})/2,{c}*{e}/(1+{e}))', 'line: middle between a ÷ b and the cost. Power curve: cost × e ÷ (1 + e). Take the formula of the better curve', 'n2'),
      ],
      check: (v) => { const m = Math.min(v('L'), v('W')), w = Math.max(v('L'), v('W')); return Q.every((x) => x > 15) && w > 2 * m && v('e') < -1.25 && v('ps') < 1.3 * (p0 + 7 * st) && Math.abs((v('a') / v('b') + c) / 2 - c * v('e') / (1 + v('e'))) > 4; },
      answers: [{ label: 'Elasticity e of the power curve', of: 'e' }, { label: 'Line: sum of the squared errors', of: 'L', how: 'For every row: (real units − (a − b × price))². Then add the rows.' }, { label: 'Power curve: sum of the squared errors', of: 'W', how: 'For every row: (real units − k × price^e)². Then add the rows.' },
        { kind: 'choice', make: (v) => { const li = v('L') < v('W'); return choose('Which curve do you use?', [['The straight line', li ? 'Its squared errors are smaller, so it is closer to the real sales.' : 'Its squared errors are larger, so it is further away from the real sales.'], ['The power curve', li ? 'Its squared errors are larger, so it is further away from the real sales.' : 'Its squared errors are smaller, so it is closer to the real sales.']], li ? 0 : 1, { how: 'Compare the two sums. The curve with the smaller sum is closer to the data.' }); } },
        { label: 'Best price with the better curve', of: 'ps', kind: 'money', how: 'Line: (a ÷ b + cost) ÷ 2. Power curve: cost × e ÷ (1 + e).' }],
      slips: [
        { id: 'e-nolog', at: 'e', wrong: 'SLOPE({q},{p})', why: 'You used the prices and units themselves. This is the slope of the line, not the elasticity.', fix: 'Take the logarithms first: SLOPE(ln units, ln prices).' },
        { id: 'e-turn', at: 'e', wrong: 'SLOPE({lp},{lq})', why: 'You swapped the two columns. In SLOPE the units come first.', fix: 'Use SLOPE(ln units, ln prices).' },
        { id: 'k-noexp', at: 'k', wrong: 'INTERCEPT({lq},{lp})', why: 'This is still a logarithm.', fix: 'Turn it back with EXP.' },
        { id: 'L-nosq', at: 'L', wrong: 'SUMPRODUCT(ABS({q}-({a}-{b}*{p})))', why: 'You added the errors without squaring them.', fix: 'Square every error first, then add.' },
        { id: 'W-nosq', at: 'W', wrong: 'SUMPRODUCT(ABS({q}-{k}*{p}^{e}))', why: 'You added the errors without squaring them.', fix: 'Square every error first, then add.' },
        { id: 'L-avg', at: 'L', wrong: 'AVERAGE({sl})', why: 'This is the average of the squared errors. The question asks for the sum.', fix: 'Use SUM.' },
        { id: 'W-avg', at: 'W', wrong: 'AVERAGE({sp})', why: 'This is the average of the squared errors. The question asks for the sum.', fix: 'Use SUM.' },
        { id: 'ps-other', at: 'ps', wrong: 'IF({L}<{W},{c}*{e}/(1+{e}),({a}/{b}+{c})/2)', why: 'You used the best-price formula of the other curve.', fix: 'Take the formula of the curve with the smaller squared errors.' },
        { id: 'ps-nocost', at: 'ps', wrong: 'IF({L}<{W},{a}/{b}/2,{c}*{e}/(1+{e}))', why: 'You forgot the unit cost.', fix: 'Best price of a line = (a ÷ b + cost) ÷ 2.' },
      ],
      meaning: (v) => { const li = v('L') < v('W'), l = (v('a') / v('b') + c) / 2, w = c * v('e') / (1 + v('e')); return `${li ? 'The straight line' : 'The power curve'} fits better: its squared errors are ${n(Math.max(v('L'), v('W')) / Math.min(v('L'), v('W')), 1)} times smaller. The choice matters: the line says a price of ${n(l, 0)}, the power curve says ${n(w, 0)}. In a report, draw both curves with the data, say why you chose one, and show the price from the other one too.`; },
    };
  },
};

// how much does it cost to be a little wrong with the price?
const priceTable = {
  id: 'price-table', title: 'A price table: how much does the price matter?', ch: 'Demand curve',
  gen(r) {
    const f = firm(r), b = r.step(4, 20, 2), c = r.step(30, 90, 10), half = r.step(30, 60, 10), a = b * (c + 2 * half), up = r.pick([10, 20]), P = [-1, -0.5, 0, 0.5, 1].map((t) => c + half + Math.round(t * half * 0.6) + 5), lost = b * (up / 2) ** 2, cost = Math.round(lost * r.pick([0.5, 0.7, 1.4, 1.8]) / 10) * 10, ask = r.pick([1, 2, 4, 5]);
    return {
      text: `<p>${f} sells a rain jacket. The demand per month is <b>${n(a, 0)} − ${b} × price</b>. A jacket costs the firm ${c}. Make a table with the profit at these prices: ${P.join(', ')}.</p><p>Then the supplier raises the unit cost by <b>${up}</b>. What is the best price now? How much profit does the firm lose per month if it keeps the best price from before?</p>`,
      how: 'Table: units = a − b × price, profit = (price − cost) × units, one row for each price. Best price = (a ÷ b + cost) ÷ 2. Work it out with the old cost and with the new cost. Then compare two profits, both with the <b>new</b> cost: at the new best price and at the old best price.',
      vars: `a = ${n(a, 0)} · b = ${b} · cost ${c}, later ${c + up}`,
      data: [['Units at price 0 (a)', K('a', a)], ['Units lost per 1 DKK (b)', K('b', b)], ['Unit cost', K('c', c)], ['Cost goes up by', K('u', up)], ['Price'], ...P.map((x, i) => [K(`p.${i + 1}`, x)])],
      along: 'p',
      steps: [
        B('g', 5, 'Profit at this price', (i) => `({p.${i}}-{$c})*({$a}-{$b}*{p.${i}})`, 'margin times units', 'n2'),
        S('o', 'Old best price', '({a}/{b}+{c})/2', 'the middle between the highest price and the old cost', 'n2'),
        S('w', 'New best price', '({a}/{b}+{c}+{u})/2', 'the same with the new cost', 'n2'),
        S('gw', 'Profit with the new price', '({w}-{c}-{u})*({a}-{b}*{w})', 'with the new cost', 'n2'),
        S('go', 'Profit with the old price', '({o}-{c}-{u})*({a}-{b}*{o})', 'with the new cost, but the old price', 'n2'),
        S('l', 'Profit lost with the old price', '{gw}-{go}', 'the price of doing nothing', 'n2'),
      ],
      check: () => cost !== lost && cost > 0 && a - b * P[4] > 0,
      answers: [{ label: `Profit at a price of ${P[ask - 1]}`, of: `g.${ask}`, kind: 'money' }, { label: 'Best price with the new cost', of: 'w', kind: 'money', how: 'Best price = (a ÷ b + cost) ÷ 2, with the new cost.' }, { label: 'Profit lost per month with the old price', of: 'l', kind: 'money', how: 'Work out two profits with the new cost: one at the new best price, one at the old best price. Then subtract.' },
        choose(`A new price means new labels, new ads and annoyed customers. The firm thinks this costs ${n(cost, 0)} per month for the first year. Should it change the price now?`, [['Yes, change the price', lost > cost ? `The old price loses ${n(lost, 0)} a month. That is more than ${n(cost, 0)}.` : `The old price loses only ${n(lost, 0)} a month, but the change costs ${n(cost, 0)}.`], ['No, keep the old price for now', lost > cost ? `The old price loses ${n(lost, 0)} a month. That is more than ${n(cost, 0)}.` : `The old price loses only ${n(lost, 0)} a month. The change costs more.`]], lost > cost ? 0 : 1, { how: 'Compare the profit lost with the old price and the cost of the change.' })],
      slips: [
        { id: 'g-rev', at: 'g', wrong: (i) => `{p.${i}}*({$a}-{$b}*{p.${i}})`, why: 'This is the revenue. The cost of the jackets is missing.', fix: 'Use (price − unit cost) × units.' },
        { id: 'w-full', at: 'w', wrong: '{o}+{u}', why: 'You added the whole cost rise to the price. With a straight line, only half of it goes into the price.', fix: 'Put the new cost into the formula: (a ÷ b + new cost) ÷ 2.' },
        { id: 'w-old', at: 'w', wrong: '({a}/{b}+{c})/2', why: 'This is the best price with the old cost.', fix: 'Use the new cost in the formula.' },
        { id: 'go-oldcost', at: 'go', wrong: '({o}-{c})*({a}-{b}*{o})', why: 'You worked out the profit at the old price with the old cost. But the supplier has raised the cost already. The firm pays the new cost in both cases.', fix: 'Use the new cost in both profits.' },
        { id: 'l-unit', at: 'l', wrong: '{u}*({a}-{b}*{o})', why: 'This is what the higher cost takes away at the old price. But a part of it is lost with every price.', fix: 'Compare the profit at the new best price with the profit at the old price, both with the new cost.' },
      ],
      meaning: (v) => `The profit curve is flat near the top. So a price that is a little wrong costs little: here ${n(v('l'), 0)} a month. That is ${p(v('l') / v('gw'), 1)} of the best profit. The new best price is ${n(v('w'), 0)}, so only half of the cost rise goes into the price. In a report, show the whole table, not only the best price. Then the reader sees how much room there is.`,
    };
  },
};

const talks = [
  ['Explain your demand curve q = 200 − 2p to a manager who does not like maths.', ['At price 0 people would take 200 units', 'Each extra 1 DKK loses 2 customers', 'At a price of 100 nobody buys', 'It is a guess from old sales, not a law'], 'If we gave the product away, about 200 people would take one. Every time we add one krone, we lose two of them. At 100 kroner nobody is left. I found these numbers from our old prices and sales, so they are a good guess for prices close to these.'],
  ['How sure are you about your best price?', ['Is it between the prices that were tested?', 'R² tells how much of the sales the price explains', 'The profit curve is flat near the top, so a small mistake costs little', 'A price test makes me surer'], 'The best price lies between the prices we have already tried, so I do not have to guess far. The price explains about 80% of the ups and downs. And the profit changes only a little near the top, so a price that is a few kroner wrong costs us almost nothing. I would still test it in one shop first.'],
  ['A competitor cuts the price by 20%. What happens to your model?', ['My demand curve moves: at the same price I sell less', 'The old numbers for a and b are no longer right', 'Collect new sales numbers or test', 'I do not have to follow the full price cut'], 'My model was made when the competitor was more expensive. Now we sell less at every price, so the line moves down and I must find a and b again. The new best price is probably lower, but not 20% lower. I would look at the sales of the next weeks before I decide.'],
  ['Why don’t you just take the cost plus 50%?', ['It does not look at the customers', 'If customers react little, 50% is too low', 'If customers react a lot, 50% is too high', 'The best price depends on cost and on demand'], 'Cost plus 50% is easy, but it never asks what the customers would pay. If they care little about the price, we give money away. If they care a lot, we scare them off. The elasticity tells which add-on fits. Exactly 50% is right only when the elasticity is −3.'],
  ['Why did you use GRG Nonlinear and not Simplex LP for the prices?', ['Units depend on the price, so profit has price × price in it', 'This is a curve and not a straight line', 'Simplex LP only works when everything is a straight line', 'GRG can stop at a local top, so try other start values'], 'The profit is price times units, and the units depend on the price too. So the price is multiplied by itself, and the profit is a curve. Simplex works only for straight lines. GRG walks up the hill until it reaches the top. To be sure it is the highest top, I started it from several prices.'],
  ['When is a monthly fee plus a price per use a bad idea?', ['When customers are very different from each other', 'A high fee scares away people who use little', 'When people are not sure how much they will use it', 'Offer two or three plans instead'], 'A high fee works when all customers are alike. But if many people come only once a month, a high fee sends them away. Then I would offer two plans: one with a low fee and a high price per visit, and one with a high fee and cheap visits. Each customer picks the plan that fits.'],
];

const bank = [
  ['The elasticity is −0.5. What should the firm do?', [['Raise the price', 'It loses few units, and the revenue goes up while the costs fall.'], ['Lower the price', 'It would win few units and lose a lot per unit.'], ['Keep the price as it is', 'With e above −1, a higher price always brings more profit.'], ['Stop selling the product', 'Customers hardly react to the price. That is good news.']]],
  ['Demand is a straight line. Nobody buys at 100, and a unit costs 20. Which price gives the highest profit?', [['60', 'The middle between 20 and 100.'], ['50', 'This is half of 100. It forgets the unit cost.'], ['80', 'This is 100 − 20. Take the middle, not the difference.'], ['100, because it is the highest price', 'At this price nobody buys.']]],
  ['The fixed cost goes up. What happens to the best price?', [['Nothing', 'Fixed cost is the same at every price, so the best price does not move.'], ['It goes up', 'Only the unit cost moves the best price.'], ['It goes down', 'The rent does not change what customers do.'], ['It goes up by the same percentage', 'Fixed cost lowers the profit, but not the best price.']]],
  ['Which Solver method fits the best price of two competing products?', [['GRG Nonlinear', 'Price times units makes a smooth curve.'], ['Simplex LP', 'It needs straight-line formulas. Price times units is not one.'], ['Goal Seek', 'It can only change one cell, and it does not look for a maximum.'], ['No method, you must guess', 'Solver handles this well.']]],
  ['R² of the demand line is 0.35. What does it tell you?', [['The price explains only a small part of the sales', 'Look for other reasons: season, ads, competitors.'], ['The price has no effect on the sales at all', 'It can still have an effect. There is just a lot of other movement.'], ['About 35% of all the customers buy the product', 'R² is not a share of customers.'], ['The elasticity is 0.35', 'These two numbers have nothing to do with each other.']]],
  ['Why do phone companies take a monthly fee and a price per GB?', [['To earn money on heavy and on light users', 'A two-part tariff captures more of what each user is willing to pay.'], ['Because a law says so', 'It is a pricing choice.'], ['To make people use much less data every month', 'A low price per GB makes people use more.'], ['Because they do not know what one GB costs', 'It works best when you know the cost per unit.']]],
  ['Demand is a straight line. The unit cost rises by 10. How much does the best price rise?', [['By 5', 'The best price is the middle between the cost and the highest price. So half of the rise goes into it.'], ['By 10', 'Then you lose too many customers.'], ['Not at all', 'The unit cost is in the formula.'], ['By 10%', 'It is an amount in DKK, not a percent.']]],
  ['You tested prices from 50 to 80. The formula says that 120 is best. What do you do?', [['Test a price above 80 first', 'Nobody knows if the line goes on like this.'], ['Take 120 at once, because the formula is right', 'The formula is only as good as the data, and there is none above 80.'], ['Take 65, the middle of the tested prices', 'The middle of your tests has no meaning.'], ['Fit the line again without the price of 80', 'Then you know even less about high prices.']]],
  ['The elasticity is −1.5. The price goes up by 2%. What happens to the units?', [['They fall by about 3%', '1.5 × 2% = 3%.'], ['They fall by about 1.5%', 'This would be the change for a price rise of 1%.'], ['They fall by 2 units', 'Elasticity works with percent, not with units.'], ['They rise by about 3%', 'A higher price means fewer units.']]],
  ['Two products of your own firm compete. You set both prices together. What do you find?', [['Both prices are higher than when you set them alone', 'A customer who leaves one product often takes the other one, so you lose less.'], ['Both prices are lower than when you set them alone', 'You do not have to fight against yourself.'], ['One price must be below its cost', 'There is no reason for that here.'], ['The prices are the same as before', 'Each price also changes the sales of the other product.']]],
  ['Why does the fee plan set the price per visit equal to the cost?', [['Then members come often, and the fee can be high', 'The fee takes the gain that members get from their visits.'], ['Then the firm needs no fee', 'Without the fee there would be no profit at all.'], ['Because a higher price is not allowed', 'It is a choice.'], ['To keep people away on busy days', 'A low price brings more visits.']]],
  ['You type =SLOPE(prices, units) and not =SLOPE(units, prices). What do you get?', [['The change of the price for one more unit', 'You want the change of the units for 1 DKK, so units come first.'], ['The same number', 'The order matters.'], ['The same number with another sign', 'Both are negative, but the size is different.'], ['An error message', 'Excel does not notice the mistake.']]],
];

export default topic(9, 'Demand curves and the best price', 'Lines · elasticity · two products · fees', recap, [line, fit, curve, priceTable, elastic, two, tariff, quiz('quiz-pricing', 'Quick quiz: pricing', bank), oral('oral-pricing', 'Say it out loud: your price', talks)]);
