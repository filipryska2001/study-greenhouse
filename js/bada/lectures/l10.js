// Topic 10: bundles, price skimming and revenue management.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, topic, firm } from '../kit.js';

const recap = `
<h3>Different customers, different prices</h3>
<div class="formulas">
  <div>The <b>reservation price</b> is the most a customer is willing to pay. The <b>surplus</b> is what is left for the customer: reservation price − price. A customer buys the option with the largest surplus, and buys nothing if every surplus is negative.</div>
</div>
<h3>Bundling: sell two things together</h3>
${table(['', 'Film', 'Popcorn', 'Both'], [['Anna', 90, 30, 120], ['Bo', 50, 70, 120]])}
<div class="formulas">
  <div>The best separate prices are 50 for the film (both buy it) and 70 for the popcorn (only Bo buys it): you earn 100 + 70 = 170. One bundle for 120: both buy, and you earn <b>240</b>. The bundle works because Anna loves the film and Bo loves the popcorn. Their <b>totals</b> are more alike than their single values.</div>
  <div>Bundling helps most when customers like <b>different</b> things. <b>Pure bundle</b> = only the package. <b>Mixed bundle</b> = package and single items. Bundling also helps when one more unit costs little. If a unit is expensive to make, you may give people something they value less than it costs you.</div>
  <div>To find good bundle prices, use Solver with the method <b>Evolutionary</b>. The formulas have IF in them, so the profit makes <b>jumps</b>: a small price change often does nothing, and then a whole group suddenly buys something else. The methods for straight lines and smooth curves (Simplex LP, GRG) get stuck there. Evolutionary tries many sets of prices and keeps the best. It gives a good plan, but not always the very best, so run it more than once.</div>
</div>
<h3>Price skimming: start high, then go down</h3>
<div class="formulas">
  <div>New phones are expensive first and cheaper later. The fans buy at once at the high price. The others wait for the lower one. With two periods you earn more than with one price, if people do not know that the price will fall. If they learn to wait for the lower price, few buy early and the plan fails.</div>
  <div>A simple model: what people would pay is spread evenly between 0 and a highest value V. Then the share of people who would pay at least p is:</div>
  <div class="fx">Share of buyers at price p = (V − p) ÷ V</div>
  <div>This is a straight demand line, as in topic 9. So the best single price is again the middle: (V + unit cost) ÷ 2.</div>
  <div>Example: 100 people, V = 100, unit cost 0. <b>One price</b> of 50: half of them buy, so you earn 50 × 50 = <b>2,500</b>. <b>Two prices</b>, first 67 and later 33: first the 33 people above 67 buy (33 × 67 = 2,211). Later the 34 people between 33 and 67 buy (34 × 33 = 1,122). Together <b>3,333</b>.</div>
  <div>Where do 67 and 33 come from? Solver finds them: write the profit of both periods as a formula, and let Solver change the two prices (method GRG). You can check the answer: the two best prices cut the way from the unit cost up to V into three equal parts. Here the way goes from 0 to 100, so the prices are 33 and 67.</div>
</div>
<h3>Revenue management: keep places for late, rich customers</h3>
<div class="formulas">
  <div>Hotels and airlines sell cheap places early. Business guests come late and pay more. How many rooms should you protect for them? Keep one more room as long as the chance to sell it at the high price is worth more than the low price now:</div>
  <div class="fx">Protect rooms until P(high demand > rooms) = low price ÷ high price</div>
  <div class="fx">=NORM.INV(1 − low ÷ high, mean, sd) &nbsp;·&nbsp; Rooms for the low price = all rooms − protected</div>
  <div>P(…) = the chance that this happens. Why 1 − low ÷ high? Demand should be <b>above</b> your number with the chance low ÷ high. But NORM.INV asks for the chance to be <b>below</b> it. The two chances add up to 1.</div>
  <div>Example: low price 400, high price 1,000, business demand with mean 40 and sd 10. 400 ÷ 1,000 = 0.4. =NORM.INV(1 − 0.4, 40, 10) = 42.5, so protect about 43 rooms. If the high price goes up, a late guest is worth more, and you protect more rooms.</div>
</div>
<h3>Overbooking</h3>
<div class="formulas">
  <div>Some guests never show up. So sell a few places too many. The people who do not come are called <b>no-shows</b>. This is the <b>newsvendor</b> model from topic 6 again: you decide once, before you know a random number. There it was the demand. Here it is the number of no-shows.</div>
  <div class="fx">Critical ratio = cost of an empty place ÷ (cost of an empty place + cost of a guest you must send away)</div>
  <div class="fx">Extra bookings = NORM.INV(critical ratio, mean no-shows, sd)</div>
  <div>The critical ratio is a chance: the chance of too few no-shows that you should accept. If sending a guest away is expensive, the ratio is small, so you sell only a few extra places.</div>
  <div>Example: an empty place costs 500, a guest you send away costs 1,500. Ratio = 500 ÷ 2,000 = 0.25. With on average 12 no-shows and sd 4: =NORM.INV(0.25, 12, 4) = 9.3. So sell 9 extra places.</div>
</div>
<p class="tip">People do not like to feel tricked. A price difference needs a fair reason that customers understand: early booking, no refund, student card.</p>`;

const who = ['Students', 'Families', 'Couples', 'Tourists'];
const bundle = {
  id: 'bundle-choice', title: 'Who buys what? A mixed bundle', ch: 'Bundling',
  gen(r) {
    const f = firm(r), A = who.map(() => r.step(20, 120, 5)), C = who.map(() => r.step(20, 120, 5)), N = who.map(() => r.step(50, 300, 50)), pa = r.step(60, 95, 5) - 1, pc = r.step(60, 95, 5) - 1, pb = pa + pc - r.step(20, 50, 10) + 1, ca = r.step(5, 20, 5), cc = r.step(5, 20, 5);
    return {
      text: `<p>${f} runs a museum with a boat tour. The table shows the most each group would pay per person, and the size of the group:</p>${table(['', 'Museum', 'Boat tour', 'People'], who.map((q, i) => [q, A[i], C[i], N[i]]))}<p>The prices are: museum ${pa}, boat tour ${pc}, <b>both together ${pb}</b>. A museum visit costs the firm ${ca}, a boat tour ${cc}. Everybody takes the option with the largest surplus, or nothing if all are negative.</p><p>What is the largest surplus of the ${who[0].toLowerCase()}? What is the total profit? And how many people buy the bundle?</p>`,
      how: 'Make one row for each group. Work out the surplus of the three options: what they would pay minus the price. The largest one wins, if it is not negative. Then work out the profit per person (price minus cost of what they buy) and multiply it by the people.',
      vars: `Prices: ${pa}, ${pc}, bundle ${pb} · unit costs: ${ca}, ${cc}, bundle ${ca + cc}`,
      data: [['', 'Museum', 'Boat tour', 'Both'], ['Price', K('pa', pa), K('pc', pc), K('pb', pb)], ['Cost', K('ca', ca), K('cc', cc)], ['Group', 'Museum', 'Boat tour', 'People'], ...who.map((q, i) => [q, K(`a.${i + 1}`, A[i]), K(`c.${i + 1}`, C[i]), K(`n.${i + 1}`, N[i])])],
      along: 'a',
      steps: [
        B('u', 4, 'Surplus museum', (i) => `{a.${i}}-{$pa}`, 'would pay minus price', 'num'), B('v', 4, 'Surplus boat tour', (i) => `{c.${i}}-{$pc}`, 'would pay minus price', 'num'), B('w', 4, 'Surplus of both', (i) => `{a.${i}}+{c.${i}}-{$pb}`, 'the two values added, minus the bundle price', 'num'),
        B('m', 4, 'Largest surplus', (i) => `MAX({u.${i}},{v.${i}},{w.${i}},0)`, 'the best of the three options. The 0 stands for buying nothing, so the result is never negative', 'num'),
        B('g', 4, 'Profit per person', (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`, 'price minus cost of the option they choose. The IFs ask one after the other: do they buy nothing? Is the bundle the best? Is the museum the best? If not, it is the boat tour', 'num'),
        S('z', 'Total profit', 'SUMPRODUCT({g},{n})', 'profit per person times people', 'num'),
        S('nb', 'People who buy the bundle', 'SUMPRODUCT(({w}={m})*({m}>0)*{n})', 'add the people of the groups where the bundle has the largest surplus and this surplus is above 0', 'num'),
      ],
      check: (v) => { let b = 0, one = 0; for (let i = 1; i <= 4; i++) { const t = [v(`u.${i}`), v(`v.${i}`), v(`w.${i}`), 0].sort((x, y) => y - x); if (t[0] - t[1] < 1) return false; if (v(`m.${i}`) > 0) { if (v(`w.${i}`) === v(`m.${i}`)) b++; else one++; } } return b >= 1 && one >= 1 && v('m.1') > 0; },
      answers: [{ label: `Largest surplus of the ${who[0].toLowerCase()} (per person)`, of: 'm.1' }, { label: 'Total profit', of: 'z', kind: 'money', how: 'For each group: which option wins? Take its price minus its cost, times the people. A group with only negative numbers buys nothing.' }, { label: 'People who buy the bundle', of: 'nb', how: 'Look at the groups where the surplus of both is the largest and not negative. Add their people.' }],
      slips: [
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb},IF({u.${i}}={m.${i}},{$pa},{$pc})))`, why: 'This is the revenue. You forgot the costs.', fix: 'Subtract the cost of what each group takes.' },
        { at: 'm', wrong: (i) => `MAX({u.${i}},{v.${i}},0)`, why: 'You left out the bundle.', fix: 'The groups can also choose both together. Compare three options.' },
        { at: 'nb', wrong: 'SUM({n})', why: 'You counted everybody.', fix: 'Only count the groups where the bundle has the largest surplus.' },
      ],
      meaning: (v) => `For the ${who[0].toLowerCase()} the best option leaves a surplus of ${s(v('m.1'), 0)} per person. With these prices the firm earns ${n(v('z'), 0)} in total, and ${n(v('nb'), 0)} people buy the bundle. Are these the best prices? You do not know yet. Change the prices in the table and see if the profit goes up, or let Solver change them. Choose the method Evolutionary, because the IF formulas make jumps.`,
    };
  },
};

const pure = {
  id: 'bundle-pure', title: 'Separate prices or one package?', ch: 'Bundling',
  gen(r) {
    const f = firm(r), N = 5, tot = r.step(120, 200, 10), A = Array.from({ length: N }, () => r.step(20, tot - 40, 5)), C = A.map((x) => Math.max(10, tot - x + r.step(-20, 20, 5)));
    return {
      text: `<p>${f} sells two apps, Photo and Video. Extra downloads cost nothing. Five typical customers would pay at most:</p>${table(['Customer', 'Photo', 'Video'], A.map((x, i) => [i + 1, x, C[i]]))}<p>With one price for each app: what is the highest revenue from Photo, and from Video? If the firm sells <b>only the package</b> of both: what is the highest revenue?</p>`,
      how: 'The best price is always equal to one of the reservation prices. (A bit higher would lose a customer, a bit lower would give money away.) So try each number in the list as the price, and count how many customers would pay it.',
      vars: 'Revenue at a price = price × number of customers who would pay at least this price',
      data: [['Customer', 'Photo', 'Video'], ...A.map((x, i) => [i + 1, K(`a.${i + 1}`, x), K(`c.${i + 1}`, C[i])])],
      along: 'a',
      steps: [
        B('s', N, 'Both together', (i) => `{a.${i}}+{c.${i}}`, 'the most this customer pays for the package', 'num'),
        B('ra', N, 'Revenue if this is the price of Photo', (i) => `{a.${i}}*COUNTIF({$a},">="&{a.${i}})`, 'price times the number of customers who would pay at least this price', 'num'), B('rc', N, 'Revenue if this is the price of Video', (i) => `{c.${i}}*COUNTIF({$c},">="&{c.${i}})`, 'the same for Video', 'num'), B('rs', N, 'Revenue if this is the price of the package', (i) => `{s.${i}}*COUNTIF({$s},">="&{s.${i}})`, 'the same for the package', 'num'),
        S('A', 'Highest revenue from Photo', 'MAX({ra})', 'the largest number in this column', 'num'), S('C', 'Highest revenue from Video', 'MAX({rc})', 'the largest number in this column', 'num'), S('T', 'Highest revenue from the package', 'MAX({rs})', 'the largest number in this column', 'num'), S('d', 'The package brings more', '{T}-{A}-{C}', 'package minus the two apps sold separately. A minus means that the package brings less', 'num'),
      ],
      check: (v) => Math.abs(v('d')) > 10 && new Set(A).size > 3,
      answers: [{ label: 'Highest revenue from Photo', of: 'A' }, { label: 'Highest revenue from Video', of: 'C' }, { label: 'Highest revenue from the package', of: 'T', how: 'First add the two numbers of each customer. Then do the same search with these totals.' },
        { kind: 'choice', make: (v) => { const y = v('d') > 0; return choose('What should the firm do?', [['Sell only the package', y ? `It brings ${s(v('d'), 0)} more. One package price fits most of the customers.` : 'Compare again: the package brings less than the two apps together.'], ['Sell the apps separately', y ? 'Compare again: the two apps together bring less than the package.' : `It brings ${s(-v('d'), 0)} more than the package.`]], y ? 0 : 1, { how: 'If the firm sells the apps separately, it gets the revenue from Photo plus the revenue from Video. Compare this sum with the revenue from the package.' }); } }],
      slips: [
        { at: 'A', wrong: 'MAX({a})', why: 'This is the highest price somebody pays, with only one customer.', fix: 'Multiply each price by the number of customers who would pay it, and take the best.' },
        { at: 'A', wrong: 'SUM({a})', why: 'You let every customer pay their own highest price.', fix: 'There is one price for all. Try each price and count the buyers.' },
        { at: 'C', wrong: 'SUM({c})', why: 'You let every customer pay their own highest price.', fix: 'There is one price for all. Try each price and count the buyers.' },
        { at: 'T', wrong: 'SUM({s})', why: 'You let every customer pay their own highest price.', fix: 'There is one price for all. Try each total as the price and count the buyers.' },
        { at: 'T', wrong: 'MIN({s})', why: 'This is only the package price where everybody buys.', fix: 'Multiply by the number of buyers.' },
      ],
      meaning: (v) => { const best = (k, q) => [1, 2, 3, 4, 5].map((i) => [v(`${k}.${i}`), v(`${q}.${i}`)]).find((x) => x[0] === v({ ra: 'A', rc: 'C', rs: 'T' }[k]))[1]; return v('d') > 0 ? `The firm should sell only the package, at a price of ${best('rs', 's')}. From these five customers it earns ${s(v('T'), 0)}. With separate prices it earns only ${s(v('A') + v('C'), 0)}. Customers who value one app less value the other one more, so one package price fits many of them.` : `The firm should sell the apps separately: Photo for ${best('ra', 'a')} and Video for ${best('rc', 'c')}. From these five customers it earns ${s(v('A') + v('C'), 0)}. The best package price brings only ${s(v('T'), 0)}. So a package is not always better: try both and compare.`; },
    };
  },
};

const skim = {
  id: 'price-skimming', title: 'Start high, then lower the price', ch: 'Skimming',
  gen(r) {
    const f = firm(r), c = r.step(100, 400, 50), V = c + r.step(300, 900, 60), N = r.step(1000, 8000, 500);
    return {
      text: `<p>${f} launches a smart lamp. ${n(N, 0)} people are interested. What they would pay is spread evenly between 0 and ${n(V, 0)}. A lamp costs ${c}. Each person buys at most one, as soon as the price is not above what they would pay.</p><p><b>One price:</b> what is the best price and profit? <b>Two periods:</b> the firm starts with a high price p₁ and later goes down to p₂. Which two prices give the highest total profit? Use Solver.</p>`,
      how: 'Start with one price. The share of people who would pay at least p is (V − p) ÷ V, with V = the highest value. This is a straight demand line, so the best price is the middle between V and the unit cost. Profit = (price − unit cost) × buyers. For this part you do not need Solver.',
      vars: `N = ${n(N, 0)} people · highest value V = ${n(V, 0)} · unit cost = ${c}`,
      data: [['People', K('N', N)], ['Highest value V', K('V', V)], ['Unit cost', K('c', c)], ['', 'Period 1', 'Period 2'], ['Price', K('x.1', V), K('x.2', c)]],
      steps: [
        S('one', 'Best single price', '({V}+{c})/2', 'the demand is a straight line and nobody buys at V. So the best price is the middle between V and the unit cost', 'n2'), S('g1', 'Profit with one price', '({one}-{c})*{N}*({V}-{one})/{V}', 'margin (price minus unit cost) times buyers', 'n2'),
        S('q1', 'Buyers in period 1', '{N}*({V}-{x.1})/{V}', 'all people times the share who would pay p₁ or more', 'n2'), S('q2', 'Buyers in period 2', '{N}*({x.1}-{x.2})/{V}', 'the people who would pay p₂ or more, but not p₁', 'n2'),
        S('z', 'Profit with two prices', '({x.1}-{c})*{q1}+({x.2}-{c})*{q2}', 'margin times buyers in period 1, plus the same for period 2', 'n2'),
      ],
      solver: { goal: 'z', vars: 'x', names: ['Price in period 1', 'Price in period 2'], rules: [{ l: '{x.2}', op: '<=', r: '{x.1}', name: 'Price in period 2 (not above period 1)' }], method: 'grg' },
      answers: [{ label: 'Profit with one price', of: 'g1', kind: 'money' }, { label: 'Best price in period 1', of: 'x.1', kind: 'money', how: 'Now two prices. In period 1 everybody who would pay p₁ or more buys: people × (V − p₁) ÷ V. In period 2 the people between p₂ and p₁ buy: people × (p₁ − p₂) ÷ V. Write both numbers as formulas, then the total profit. Let Solver change the two prices.' }, { label: 'Best price in period 2', of: 'x.2', kind: 'money', how: 'Solver finds both prices at the same time. The second price must be above the unit cost and below the first price.' }, { label: 'Profit with two prices', of: 'z', kind: 'money', how: 'Read the profit cell after Solver has found the prices.' }],
      slips: [
        { at: 'q2', wrong: '{N}*({V}-{x.2})/{V}', why: 'You sold to the people from period 1 again.', fix: 'They already have a lamp. In period 2 only the people between p₂ and p₁ buy.' },
        { at: 'g1', wrong: '{one}*{N}*({V}-{one})/{V}', why: 'You forgot the unit cost.', fix: 'Use price − cost as the margin.' },
      ],
      meaning: (v) => `With one price the firm should ask ${n(v('one'), 0)} and earns ${n(v('g1'), 0)}. With two prices it should start at ${n(v('x.1'), 0)} and later go down to ${n(v('x.2'), 0)}. Then it earns ${n(v('z'), 0)}. So two prices bring ${p(v('z') / v('g1') - 1, 0)} more profit than one. But this only works if people do not wait. If they know that the price will fall, many fans wait too.`,
    };
  },
};

const protect = {
  id: 'revenue-protection', title: 'How many rooms to keep for late guests?', ch: 'Revenue management',
  gen(r) {
    const f = firm(r), cap = r.step(100, 300, 20), lo = r.step(500, 900, 50), hi = lo + r.step(300, 1500, 100), mu = Math.round(cap * r.step(0.25, 0.5, 0.05)), sd = Math.max(5, Math.round(mu * r.step(0.2, 0.4, 0.05)));
    return {
      text: `<p>A hotel of ${f} has ${cap} rooms. Tourists book early and pay ${lo}. Business guests book late and pay ${n(hi, 0)}. The number of business guests per night is normal with a mean of ${mu} and a standard deviation of ${sd}. There are always enough tourists.</p><p>How many rooms should the hotel protect for business guests? How many can it sell to tourists? (Round to whole rooms.)</p>`,
      how: 'Think about one room. Sell it now for the low price, or keep it for a chance at the high price? You keep it as long as (chance to sell it late) × (high price) is more than the low price. Divide by the high price: you keep it as long as the chance is more than low price ÷ high price.',
      vars: `Rooms = ${cap} · low price = ${lo} · high price = ${n(hi, 0)} · business demand: mean ${mu}, sd ${sd}`,
      data: [['Rooms', K('cap', cap)], ['Low price', K('lo', lo)], ['High price', K('hi', hi)], ['Mean business demand', K('m', mu)], ['Standard deviation', K('sd', sd)]],
      steps: [S('k', 'Low price ÷ high price', '{lo}/{hi}', 'the chance at which both choices are equally good', 'p4'), S('y', 'Rooms to protect, exact', 'NORM.INV(1-{k},{m},{sd})', 'business demand is above this number with a chance of low ÷ high. NORM.INV wants the chance to be below it, so use 1 minus that', 'n2'), S('P', 'Rooms to protect', 'ROUND({y},0)', 'whole rooms', 'int'), S('T', 'Rooms for tourists', '{cap}-{P}', 'all other rooms', 'int')],
      answers: [{ label: 'Low price ÷ high price', of: 'k', dp: 3 }, { label: 'Rooms to protect', of: 'P', dp: 0.5, how: 'Business demand should be above this number with a chance of low ÷ high. So the chance to be below it is 1 − low ÷ high. Put this into NORM.INV.' }, { label: 'Rooms for tourists', of: 'T', dp: 0.5, how: 'All rooms minus the protected ones.' }],
      check: (v) => Math.abs(v('k') - 0.5) > 0.03 && Math.abs(v('y') % 1 - 0.5) > 0.05 && v('P') > 3 && v('T') > 5,
      slips: [
        { at: 'y', wrong: 'NORM.INV({k},{m},{sd})', why: 'You used low ÷ high directly. NORM.INV needs the chance to be <b>below</b> the number.', fix: 'Use 1 − low ÷ high.' },
        { at: 'y', wrong: '{m}', why: 'You protected the average demand.', fix: 'That is only right when the high price is exactly double the low price.' },
        { at: 'T', wrong: '{P}', why: 'This is the number of protected rooms.', fix: 'Subtract it from all rooms.' },
      ],
      meaning: (v) => `The hotel should keep ${v('P')} rooms for business guests and sell ${v('T')} rooms to tourists. A late guest pays ${s(hi / lo, 2)} times as much as an early one. Why look at double? If the high price were exactly double, low ÷ high would be 50%, and the hotel would keep the average number of rooms: demand is above the average on half of the nights. Here the high price is ${v('k') < 0.5 ? 'more' : 'less'} than double, ${v('P') === mu ? `but only by a little. So after rounding, the hotel protects as many rooms as the average business demand (${mu})` : `so the hotel protects ${v('P') > mu ? 'more' : 'fewer'} rooms than the average business demand (${mu})`}.`,
    };
  },
};

const over = {
  id: 'overbooking', title: 'How many extra tickets should you sell?', ch: 'Revenue management',
  gen(r) {
    const f = firm(r), cap = r.step(80, 240, 20), t = r.step(300, 900, 50), pay = r.step(800, 3000, 100), mu = r.step(6, 20, 1), sd = r.step(2, 5, 0.5);
    return {
      text: `<p>A ferry company of ${f} has ${cap} seats. A ticket costs ${t}. Some people never show up: on average ${mu}, with a standard deviation of ${sd} (normal). They get their money back, so an empty seat is a loss of ${t}. If too many people come, each one who must stay behind costs the firm ${n(pay, 0)}.</p><p>What is the critical ratio? How many tickets should the firm sell in total? (Round the extra tickets <b>down</b>, to be on the safe side.)</p>`,
      how: 'This is the newsvendor model (topic 6) again. There the unknown number was the demand. Here it is the number of people who do not come. One extra ticket too few costs an empty seat. One too many costs a person left behind. Critical ratio = cost of one too few ÷ (cost of one too few + cost of one too many).',
      vars: `Seats = ${cap} · empty seat = ${t} · person left behind = ${n(pay, 0)} · no-shows: mean ${mu}, sd ${sd}`,
      data: [['Seats', K('cap', cap)], ['Cost of an empty seat', K('t', t)], ['Cost of a person left behind', K('b', pay)], ['Mean no-shows', K('m', mu)], ['Standard deviation', K('sd', sd)]],
      steps: [S('k', 'Critical ratio', '{t}/({t}+{b})', 'cost of an empty seat ÷ both costs added. It is the chance of leaving somebody behind that the firm should accept', 'p4'), S('y', 'Extra tickets, exact', 'NORM.INV({k},{m},{sd})', 'the chance of fewer no-shows than this is exactly the critical ratio', 'n2'), S('e', 'Extra tickets', 'ROUNDDOWN({y},0)', 'whole tickets, rounded down', 'int'), S('T', 'Tickets to sell', '{cap}+{e}', 'seats plus extra tickets', 'int')],
      check: (v) => v('y') > 1.05 && Math.abs(v('y') - Math.round(v('y'))) > 0.03,
      answers: [{ label: 'Critical ratio', of: 'k', dp: 3 }, { label: 'Extra tickets (whole number)', of: 'e', how: 'Each extra ticket needs one person who does not come. Too few no-shows means that somebody is left behind. The critical ratio is the chance of this that you accept. NORM.INV gives the number of no-shows that belongs to this chance: put in the ratio, the mean and the standard deviation. Then round down.' }, { label: 'Tickets to sell in total', of: 'T', dp: 0.5, how: 'Seats plus extra tickets.' }],
      slips: [
        { at: 'k', wrong: '{b}/({t}+{b})', why: 'You put the wrong cost on top.', fix: 'The cost of selling one too few (an empty seat) goes on top.' },
        { at: 'k', wrong: '{t}/{b}', why: 'You only divided the two costs.', fix: 'Divide by both costs added: empty ÷ (empty + left behind).' },
        { at: 'e', wrong: '{m}', why: 'You used the average number of no-shows.', fix: 'Leaving a person behind costs more than an empty seat, so be more careful than the average.' },
      ],
      meaning: (v) => `The firm should sell ${v('T')} tickets for ${cap} seats, so ${v('e')} extra. On average ${mu} people do not come. The firm accepts a chance of at most ${p(v('k'), 0)} that somebody must stay behind. The costs of a person left behind are more than money: a bad review can cost many future trips. A higher cost means fewer extra tickets.`,
    };
  },
};

const bank = [
  ['When does a bundle help the most?', [['When customers like different things', 'Then the totals are alike, and one package price fits many.'], ['When all customers want the same thing', 'Then the totals differ just as much as the single values.'], ['When the products cost a lot to make', 'Then a bundle may sell things people value below their cost.'], ['When there is only one customer', 'Then you can simply charge what this customer would pay.']]],
  ['A customer has a surplus of −5 for A, +10 for B and +8 for the bundle. What do they buy?', [['B', 'The largest positive surplus wins.'], ['The bundle', '8 is good, but 10 is better.'], ['A', 'The price is above what they would pay.'], ['Nothing', 'There are options with a positive surplus.']]],
  ['Which Solver method fits bundle prices with IF formulas?', [['Evolutionary', 'It can handle jumps, because it tries many price sets.'], ['Simplex LP', 'It needs straight-line formulas.'], ['GRG, one single run', 'It gets stuck, because small changes often do nothing.'], ['None', 'It works, but run it more than once.']]],
  ['The high price goes up, and the low price stays. How many rooms do you protect?', [['More', 'A late guest is now worth more.'], ['Fewer', 'It is the other way round.'], ['The same', 'The ratio low ÷ high has changed.'], ['All rooms', 'Only if the high price were almost endless.']]],
  ['Why does price skimming fail sometimes?', [['Customers learn to wait for the lower price', 'Then few people buy in the first period.'], ['The cost per unit is too low', 'A low cost makes it easier.'], ['The product is new', 'New products are the typical case for skimming.'], ['The first price is above the cost', 'It should be.']]],
  ['Why do airlines sell more tickets than seats?', [['Some passengers never show up', 'Empty seats cost money. A few extra tickets fill them.'], ['They cannot count', 'They count very well.'], ['The law asks for it', 'The law protects passengers who are left behind.'], ['To sell more cheap tickets early', 'That is a question of protection levels.']]],
];

export default topic(10, 'Bundles, skimming and full hotels', 'Bundling · two periods · protected rooms · overbooking', recap, [bundle, pure, skim, protect, over, quiz('quiz-revenue', 'Quick quiz: clever pricing', bank)]);
