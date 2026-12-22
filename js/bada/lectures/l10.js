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
    const nw = A.filter((x, i) => { const w = x + C[i] - pb; return w > 0 && w > x - pa && w > C[i] - pc; }).length; // groups that take the bundle, for the slips
    const pick1 = A.map((x, i) => { const o = [x - pa, C[i] - pc, x + C[i] - pb], best = Math.max(...o, 0); return { best, w: o[2], single: best > 0 && best !== o[2], many: o.filter((q) => q > 0).length }; }), named = (test) => who.filter((_, i) => test(pick1[i])).join(' and '), rows = (test) => who.map((q, i) => (test(pick1[i]) ? i + 1 : 0)).filter(Boolean);
    const right = 'In that column, first ask: is the largest surplus 0? Then the profit is 0. Next ask: is the surplus of both equal to the largest surplus? Then use the bundle price minus both costs. If not, use the price minus the cost of the single ticket with the largest surplus.';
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
      more: (at, fill) => { const cellsOf = (at2, fill2, L) => `When your sheet starts with the pasted table and has the same columns as the solution, the right formula is ${L.map((i) => `${at2[`g.${i}`]} <code>${fill2(`IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`)}</code>`).join(' and ')}.`; const gz = (f) => ({ ...Object.fromEntries([1, 2, 3, 4].map((i) => [at[`g.${i}`], fill(f(i))])), [at.z]: fill('SUMPRODUCT({g},{n})') }); return [
        // the same slip as in the profit column, seen in the total (one row can show the number of another row by chance)
        { id: 'afford', step: at.z, over: gz((i) => `IF({w.${i}}>=0,{$pb}-{$ca}-{$cc},IF({m.${i}}=0,0,IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`), why: `In the profit per person you gave the bundle to every group that can afford it. But a group takes the option with its largest surplus, and for some groups that is a single ticket. Look at the profit per person of this group: ${named((q) => q.single && q.w >= 0)}.`, fix: `${right} ${cellsOf(at, fill, rows((q) => q.single && q.w >= 0))}` },
        { id: 'every', step: at.z, over: gz((i) => `({u.${i}}>0)*({$pa}-{$ca})+({v.${i}}>0)*({$pc}-{$cc})+({w.${i}}>0)*({$pb}-{$ca}-{$cc})`), why: `In the profit per person you let a group buy every option with a surplus above 0, all at the same time. But each group chooses only one option. Look at the profit per person of this group: ${named((q) => q.many > 1)}.`, fix: `${right} ${cellsOf(at, fill, rows((q) => q.many > 1))}` },
        { id: 'cheap', step: at.z, over: gz((i) => `IF({m.${i}}=0,0,{$pb}-{$ca}-{$cc})`), why: `In the profit per person you gave the bundle to every group that buys something. For some groups a single ticket leaves a larger surplus. Look at the profit per person of this group: ${named((q) => q.single)}.`, fix: `${right} ${cellsOf(at, fill, rows((q) => q.single))}` },
        // another layout: total profit per group in its own column
        { alt: { ...Object.fromEntries([1, 2, 3, 4].map((i) => [`J${i + 4}`, fill(`{g.${i}}*{n.${i}}`)])), [at.z]: '=SUM(J5:J8)' },
          names: Object.fromEntries([1, 2, 3, 4].map((i) => [`J${i + 4}`, `Profit of the whole group, row ${i}: profit per person times people`])),
          lib: [] },
      ]; },
      answers: [{ label: `Largest surplus of the ${who[0].toLowerCase()} (per person)`, of: 'm.1' }, { label: 'Total profit', of: 'z', kind: 'money', how: 'For each group: which option wins? Take its price minus its cost, times the people. A group with only negative numbers buys nothing.' }, { label: 'People who buy the bundle', of: 'nb', how: 'Look at the groups where the surplus of both is the largest and not negative. Add their people.' }],
      slips: [
        ...[['u', 'a', pa, 'museum'], ['v', 'c', pc, 'boat tour'], ['w', '', pb, 'bundle']].flatMap(([k, a, pr, nm]) => { const back = +String(pr).split('').reverse().join(''), val = (i) => (a ? `{${a}.${i}}` : `{a.${i}}+{c.${i}}`); return String(pr).length === 2 && back !== pr ? [{ id: `${k}-digits`, at: k, wrong: (i) => `${val(i)}-${back}`, why: `The two digits of the ${nm} price are the wrong way round: your formula takes off ${back}, but the price is ${pr}.`, fix: 'Click the cell with the price and add the $ signs. Do not type the number.' }] : []; }),
        { id: 'g-cc', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$ca})))`, why: 'In the last part of the IF, for the groups that take only the boat tour, you subtracted the cost of the museum. The boat tour has its own cost.', fix: 'For the boat tour use its own price minus its own cost.' },
        { id: 'g-ca', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$cc},{$pc}-{$cc})))`, why: 'For the groups that take only the museum you subtracted the cost of the boat tour. The museum has its own cost.', fix: 'For the museum use its own price minus its own cost.' },
        { id: 'g-swap', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$cc},{$pc}-{$ca})))`, why: 'For the single tickets you swapped the two costs: the museum got the cost of the boat tour, and the other way round.', fix: 'Take price and cost from the same column.' },
        { id: 'g-cross', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pc}-{$cc},{$pa}-{$ca})))`, why: 'The two single tickets are the wrong way round in your IF: a group that takes the museum gets the profit of the boat tour, and the other way round.', fix: 'When the museum has the largest surplus, use the museum price minus the museum cost.' },
        { id: 'g-cnone', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc})))`, why: 'For the boat tour you forgot to take off its cost.', fix: 'For the boat tour use its price minus its cost.' },
        { id: 'g-anone', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa},{$pc}-{$cc})))`, why: 'For the museum you forgot to take off its cost.', fix: 'For the museum use its price minus its cost.' },
        { id: 'g-plus', at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}+{$ca}+{$cc},IF({u.${i}}={m.${i}},{$pa}+{$ca},{$pc}+{$cc})))`, why: 'You added the costs to the price. A cost makes the profit smaller.', fix: 'Subtract the cost from the price.' },
        { id: 'z-short', at: 'z', wrong: 'SUMPRODUCT({g.1}:{g.3},{n.1}:{n.3})', why: `Your ranges stop one row too early, so the last group (${who[3].toLowerCase()}) is left out.`, fix: 'The ranges must go over all four groups.' },
        { id: 'z-late', at: 'z', wrong: 'SUMPRODUCT({g.2}:{g.4},{n.2}:{n.4})', why: `Your ranges start one row too late, so the first group (${who[0].toLowerCase()}) is left out.`, fix: 'The ranges must go over all four groups.' },
        { id: 'nb-short', at: 'nb', wrong: 'SUMPRODUCT(({w.1}:{w.3}={m.1}:{m.3})*({m.1}:{m.3}>0)*{n.1}:{n.3})', why: `Your ranges stop one row too early, so the last group (${who[3].toLowerCase()}) is left out.`, fix: 'The ranges must go over all four groups.' },
        { at: 'u', wrong: (i) => `{$pa}-{a.${i}}`, why: 'You took price minus what the group would pay. Then a good deal shows up as a minus number.', fix: 'Take would pay minus price.' },
        { at: 'u', wrong: (i) => `{a.${i}}-{$ca}`, why: 'You subtracted the cost of the firm. The group does not pay the cost, it pays the price.', fix: 'Take would pay minus price.' },
        { at: 'u', wrong: (i) => `{a.${i}}-{$pc}`, why: 'You subtracted the price of the other offer.', fix: 'Subtract the price of the museum.' },
        { at: 'v', wrong: (i) => `{$pc}-{c.${i}}`, why: 'You took price minus what the group would pay. Then a good deal shows up as a minus number.', fix: 'Take would pay minus price.' },
        { at: 'v', wrong: (i) => `{c.${i}}-{$cc}`, why: 'You subtracted the cost of the firm. The group does not pay the cost, it pays the price.', fix: 'Take would pay minus price.' },
        { at: 'v', wrong: (i) => `{c.${i}}-{$pa}`, why: 'You subtracted the price of the other offer.', fix: 'Subtract the price of the boat tour.' },
        { at: 'w', wrong: (i) => `{a.${i}}+{c.${i}}-({$pa}+{$pc})`, why: 'You subtracted the two single prices. But the bundle has its own, lower price.', fix: 'Subtract the price of the bundle (both together).' },
        { at: 'w', wrong: (i) => `{$pb}-({a.${i}}+{c.${i}})`, why: 'You took price minus what the group would pay. Then a good deal shows up as a minus number.', fix: 'Add the two values and subtract the bundle price.' },
        { at: 'w', wrong: (i) => `{a.${i}}+{c.${i}}-{$pb}-{$ca}-{$cc}`, why: 'You also subtracted the costs of the firm. The group only looks at the price it pays.', fix: 'Subtract only the bundle price.' },
        { at: 'w', wrong: (i) => `{a.${i}}+{c.${i}}-{$ca}-{$cc}`, why: 'You subtracted the costs of the firm. The group does not pay the cost, it pays the price.', fix: 'Subtract the bundle price.' },
        { at: 'w', wrong: (i) => `MAX({a.${i}},{c.${i}})-{$pb}`, why: 'You used only the larger of the two values. In the bundle the group gets both.', fix: 'Add the two values, then subtract the bundle price.' },
        { at: 'w', wrong: (i) => `({a.${i}}+{c.${i}})/2-{$pb}`, why: 'You used the average of the two values. In the bundle the group gets both.', fix: 'Add the two values, then subtract the bundle price.' },
        { at: 'w', wrong: (i) => `{a.${i}}-{$pb}`, why: 'You counted only the value of the museum. In the bundle the group gets both.', fix: 'Add the two values, then subtract the bundle price.' },
        { at: 'm', wrong: (i) => `MAX({u.${i}},{v.${i}},{w.${i}})`, why: 'You left out the choice to buy nothing. Nobody buys something that costs more than it is worth to them.', fix: 'Put a 0 into the MAX too.' },
        { at: 'm', wrong: (i) => `MAX({a.${i}},{c.${i}},{a.${i}}+{c.${i}})`, why: 'You compared what the group would pay, not what is left after the price.', fix: 'Take the largest of the three surpluses and 0.' },
        { at: 'm', wrong: (i) => `{u.${i}}+{v.${i}}+{w.${i}}`, why: 'You added the three surpluses. A group chooses only one option.', fix: 'Take the largest one with MAX.' },
        { at: 'm', wrong: (i) => `MIN({u.${i}},{v.${i}},{w.${i}})`, why: 'You took the smallest surplus. Everybody chooses what is best for them.', fix: 'Take the largest one with MAX, and include 0.' },
        { at: 'm', wrong: (i) => `MAX({u.${i}},{v.${i}},{w.${i}},0)*{n.${i}}`, why: 'You multiplied by the size of the group. The surplus is counted per person.', fix: 'Stop after the MAX.' },
        { at: 'g', wrong: (i) => `IF({w.${i}}>=0,{$pb}-{$ca}-{$cc},IF({m.${i}}=0,0,IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`, why: 'You gave the bundle to every group that can afford it. But a group takes the option with its largest surplus, and for some groups that is a single ticket.', fix: 'Compare the bundle surplus with the largest surplus: the bundle counts only when the two are equal.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`, why: 'You forgot the costs when a group takes the bundle. Both visits cost the firm money.', fix: 'For the bundle, subtract the cost of the museum and of the boat tour.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`, why: 'For the bundle you subtracted only the cost of the museum visit.', fix: 'For the bundle, subtract both costs.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`, why: 'For the bundle you subtracted only the cost of the boat tour.', fix: 'For the bundle, subtract both costs.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pa}+{$pc}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc})))`, why: 'For the bundle you added the two single prices. But the bundle has its own, lower price.', fix: 'Use the bundle price minus both costs.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa},{$pc})))`, why: 'For the single tickets you forgot the costs.', fix: 'Subtract the cost of what each group takes.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca}-{$cc},{$pc}-{$ca}-{$cc})))`, why: 'For the single tickets you subtracted both costs. A group that takes only one offer causes only one cost.', fix: 'Subtract only the cost of what the group takes.' },
        { at: 'g', wrong: (i) => `IF({w.${i}}={m.${i}},{$pb}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{$pa}-{$ca},{$pc}-{$cc}))`, why: 'A group that buys nothing also brings profit in your formula.', fix: 'First ask if the largest surplus is 0. Then the profit is 0.' },
        { at: 'g', wrong: (i) => `MAX({$pb}-{$ca}-{$cc},{$pa}-{$ca},{$pc}-{$cc})`, why: 'You took the option that brings the firm the most. But the customers choose, not the firm.', fix: 'Look which option gives the group its largest surplus, and use the profit of this one.' },
        { at: 'z', wrong: 'AVERAGE({g})*SUM({n})', why: 'You multiplied the average profit by all people. That is only right when all groups have the same size.', fix: 'Multiply the profit per person by the people of each group, then add up.' },
        { at: 'z', wrong: 'SUM({g})*SUM({n})', why: 'You multiplied the sum of all profits by all people. Each person belongs to only one group.', fix: 'Multiply the profit per person by the people of each group, then add up.' },
        { at: 'z', wrong: 'SUMPRODUCT({m},{n})', why: 'You used the surplus. That is the gain of the customers, not the profit of the firm.', fix: 'Use the profit per person of each group.' },
        { at: 'z', wrong: 'SUMPRODUCT({g},{n})/SUM({n})', why: 'You divided by all people. That is the average profit per person, not the total.', fix: 'Stop after profit times people, added up.' },
        { at: 'nb', wrong: 'SUMPRODUCT(({w}>=0)*{n})', why: 'You counted every group that can afford the bundle. But some of them like a single ticket even more.', fix: 'Count only the groups where the bundle has the largest surplus.' },
        { at: 'nb', wrong: `SUM({n})*${nw}/4`, why: 'You took the share of the groups that buy the bundle and multiplied by all people. That is only right when all groups have the same size.', fix: 'Add the people of exactly these groups.' },
        { at: 'nb', wrong: 'SUMPRODUCT(({w}<{m})*{n})', why: 'You counted the groups that do not take the bundle.', fix: 'Count the groups where the bundle has the largest surplus.' },
        { at: 'nb', wrong: 'SUMPRODUCT(({w}={m})*({m}>0))', why: 'You counted the groups, not the people in them.', fix: 'Add the people of these groups.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$pb},IF({u.${i}}={m.${i}},{$pa},{$pc})))`, why: 'This is the revenue. You forgot the costs.', fix: 'Subtract the cost of what each group takes.' },
        { at: 'm', wrong: (i) => `MAX({u.${i}},{v.${i}},0)`, why: 'This is the largest surplus without the bundle.', fix: 'The groups can also choose both together. Compare the three options and 0.' },
        { at: 'u', wrong: (i) => `{a.${i}}`, why: 'This is what the group would pay. The surplus is what is left after paying the price.', fix: 'Subtract the price of the museum.' },
        { at: 'v', wrong: (i) => `{c.${i}}`, why: 'This is what the group would pay. The surplus is what is left after paying the price.', fix: 'Subtract the price of the boat tour.' },
        { at: 'w', wrong: (i) => `{a.${i}}+{c.${i}}`, why: 'This is what the group would pay for both. The surplus is what is left after paying the price.', fix: 'Subtract the bundle price.' },
        { at: 'z', wrong: 'SUM({g})', why: 'You added the profit of one person from each group.', fix: 'Multiply each by the people in the group first.' },
        { at: 'nb', wrong: 'SUM({n})', why: 'You counted everybody.', fix: 'Only count the groups where the bundle has the largest surplus.' },
        { at: 'g', wrong: (i) => `({u.${i}}>0)*({$pa}-{$ca})+({v.${i}}>0)*({$pc}-{$cc})+({w.${i}}>0)*({$pb}-{$ca}-{$cc})`, why: 'You let a group buy every option with a surplus above 0, all at the same time. But each group chooses only one option.', fix: 'A group takes only the option with its largest surplus. Use the profit of this option.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,{$pb}-{$ca}-{$cc})`, why: 'You gave the bundle to every group that buys something. For some groups a single ticket leaves a larger surplus.', fix: 'A group takes only the option with its largest surplus. Use the profit of this option.' },
        { at: 'g', wrong: (i) => `IF({u.${i}}>0,{$pa}-{$ca},IF({v.${i}}>0,{$pc}-{$cc},IF({w.${i}}>0,{$pb}-{$ca}-{$cc},0)))`, why: 'You took the first option with a surplus above 0. But the group compares all options and takes the best one.', fix: 'A group takes only the option with its largest surplus. Use the profit of this option.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{a.${i}}+{c.${i}}-{$ca}-{$cc},IF({u.${i}}={m.${i}},{a.${i}}-{$ca},{c.${i}}-{$cc})))`, why: 'You used the most the group would pay as the income. But everybody pays the price on the sign.', fix: 'Use the price of the chosen option minus its cost.' },
        { at: 'g', wrong: (i) => `IF({m.${i}}=0,0,IF({w.${i}}={m.${i}},{$ca}+{$cc},IF({u.${i}}={m.${i}},{$ca},{$cc})))`, why: 'This is the cost of what the group takes, not the profit.', fix: 'Take the price minus this cost.' },
        { at: 'm', wrong: (i) => `{w.${i}}`, why: 'You looked only at the bundle. The group can also take a single ticket.', fix: 'Take the largest of the three surpluses and 0.' },
        { at: 'u', wrong: (i) => `{a.${i}}-{$pb}`, why: 'You subtracted the price of the bundle. A group that takes only the museum pays the museum price.', fix: 'Subtract the price of the museum.' },
        { at: 'v', wrong: (i) => `{c.${i}}-{$pb}`, why: 'You subtracted the price of the bundle. A group that takes only the boat tour pays its single price.', fix: 'Subtract the price of the boat tour.' },
        { at: 'z', wrong: 'SUMPRODUCT({g},{n})/4', why: 'You divided by the number of groups. The question asks for the total profit, not for an average.', fix: 'Stop after profit times people, added up.' },
        { at: 'nb', wrong: 'SUMPRODUCT(({m}>0)*{n})', why: 'You counted everybody who buys something. Some of them take a single ticket.', fix: 'Count only the groups where the bundle has the largest surplus.' },
        { at: 'nb', wrong: 'SUMPRODUCT(({w}=MAX({w}))*{n})', why: 'You counted only the group with the highest bundle surplus of all groups. Compare within each group, not between the groups.', fix: 'Count every group where the bundle is the best of its own options.' },
      ],
      meaning: (v) => `For the ${who[0].toLowerCase()} the best option leaves a surplus of ${s(v('m.1'), 0)} per person. With these prices the firm earns ${n(v('z'), 0)} in total, and ${n(v('nb'), 0)} people buy the bundle. Are these the best prices? You do not know yet. Change the prices in the table and see if the profit goes up, or let Solver change them. Choose the method Evolutionary, because the IF formulas make jumps.`,
    };
  },
};

const pure = {
  id: 'bundle-pure', title: 'Separate prices or one package?', ch: 'Bundling',
  gen(r) {
    const f = firm(r), N = 5, tot = r.step(120, 200, 10), A = Array.from({ length: N }, () => r.step(20, tot - 40, 5)), C = A.map((x) => Math.max(10, tot - x + r.step(-20, 20, 5)));
    // in about one case of three the package is NOT better: some customers want only one app, and few people want both
    const rev = (v) => Math.max(...v.map((x) => x * v.filter((y) => y >= x).length)), apart = r.chance(0.35);
    for (let k = 0; apart && k < 200 && rev(A) + rev(C) - rev(A.map((x, i) => x + C[i])) <= 10; k++) for (let i = 0; i < N; i++) { A[i] = r.step(20, 120, 5); C[i] = r.step(20, 120, 5); }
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
      more: (at, fill) => { // another layout: the number of buyers in its own columns
        const ks = [1, 2, 3, 4, 5], small = (l) => l.indexOf(Math.min(...l)) + 1, S5 = A.map((x, i) => x + C[i]), lists = { a: A, c: C, s: S5 }, buy = (l, x, more) => x * l.filter((y) => (more ? y > x : y >= x)).length;
        const good = new Set([...S5, ...Object.values(lists).flatMap((l) => l.map((x) => buy(l, x)))]), clear = (k) => { const l = lists[k], w = l.map((x) => buy(l, x, true)), i = w.findIndex((x) => !good.has(x) && w.filter((y) => y === x).length === 1), j = w.findIndex((x) => !good.has(x)); return (i >= 0 ? i : Math.max(0, j)) + 1; }; // a row where the wrong number is not the right number of another cell
        const low = { a: small(A), c: small(C), s: small(A.map((x, i) => x + C[i])) }, row = (i) => i + 1, q = [['a', 'ra', 'K', 'Photo'], ['c', 'rc', 'L', 'Video'], ['s', 'rs', 'M', 'the package']];
        const sAll = (id, f, why, fix) => ({ id, step: at['s.4'], over: Object.fromEntries(ks.map((i) => [at[`s.${i}`], fill(f(i))])), why, fix });
        return [
          // the same slips as above, seen in another row (row 1 can show the number of another column by chance)
          ...[['a', 'ra'], ['c', 'rc'], ['s', 'rs']].map(([x, r1]) => ({ id: `${r1}-more`, step: at[`${r1}.${clear(x)}`], over: Object.fromEntries(ks.map((i) => [at[`${r1}.${i}`], fill(`{${x}.${i}}*COUNTIF({$${x}},">"&{${x}.${i}})`)])), why: 'You left out the customers whose own value is exactly this price. They buy too, because the price is not above what they would pay.', fix: 'Count with ">=" (this price or more), not with ">" (more than this price). Correct the other rows in the same way.' })),
          sAll('sMax', (i) => `MAX({a.${i}},{c.${i}})`, 'You took only the larger of the two values. In the package the customer gets both apps.', 'Add what the customer would pay for Photo and for Video. Correct the other rows in the same way.'),
          sAll('sMin', (i) => `MIN({a.${i}},{c.${i}})`, 'You took only the smaller of the two values. In the package the customer gets both apps.', 'Add what the customer would pay for Photo and for Video. Correct the other rows in the same way.'),
          { alt: Object.assign({}, ...ks.flatMap((i) => q.map(([x, r1, C]) => ({ [`${C}${row(i)}`]: fill(`COUNTIF({$${x}},">="&{${x}.${i}})`), [at[`${r1}.${i}`]]: fill(`{${x}.${i}}*${C}${row(i)}`) })))),
          names: Object.assign({}, ...ks.flatMap((i) => q.map(([, , C, nm]) => ({ [`${C}${row(i)}`]: `Buyers if this is the price of ${nm}, row ${i}` })))),
          lib: q.flatMap(([x, , C]) => [
            { id: `${C}less`, step: `${C}6`, over: Object.fromEntries(ks.map((i) => [`${C}${row(i)}`, fill(`COUNTIF({$${x}},"<="&{${x}.${i}})`)])), why: 'You counted the customers who would pay less. They do not buy at this price.', fix: 'Count the customers who would pay this price and more: ">=".' },
            { id: `${C}more`, step: `${C}${row(low[x])}`, over: Object.fromEntries(ks.map((i) => [`${C}${row(i)}`, fill(`COUNTIF({$${x}},">"&{${x}.${i}})`)])), why: 'You left out the customers whose own value is exactly this price. They buy too, because the price is not above what they would pay.', fix: 'Count with ">=" (this price or more), not with ">" (more than this price).' },
          ]) }];
      },
      answers: [{ label: 'Highest revenue from Photo', of: 'A' }, { label: 'Highest revenue from Video', of: 'C' }, { label: 'Highest revenue from the package', of: 'T', how: 'First add the two numbers of each customer. Then do the same search with these totals.' },
        { kind: 'choice', make: (v) => { const y = v('d') > 0; return choose('What should the firm do?', [['Sell only the package', y ? `It brings ${s(v('d'), 0)} more. One package price fits most of the customers.` : 'Compare again: the package brings less than the two apps together.'], ['Sell the apps separately', y ? 'Compare again: the two apps together bring less than the package.' : `It brings ${s(-v('d'), 0)} more than the package.`]], y ? 0 : 1, { how: 'If the firm sells the apps separately, it gets the revenue from Photo plus the revenue from Video. Compare this sum with the revenue from the package.' }); } }],
      slips: [
        ...[['A', 'ra', 'Photo'], ['C', 'rc', 'Video'], ['T', 'rs', 'the package']].flatMap(([k, col, nm]) => [1, 2, 3, 4, 5].flatMap((i) => [1, 2, 3, 4, 5].filter((j) => j >= i && j - i < 4).map((j) => ({ id: `${k}-part${i}${j}`, at: k, wrong: `MAX({${col}.${i}}:{${col}.${j}})`, why: `Your number is the highest revenue for ${nm} in only a part of the rows. The best price stands in another row, and it brings more.`, fix: 'Compare the revenue of all five customers and take the highest one: MAX over the whole column.' })))),
        { at: 's', wrong: (i) => `MAX({a.${i}},{c.${i}})`, why: 'You took only the larger of the two values. In the package the customer gets both apps.', fix: 'Add what the customer would pay for Photo and for Video.' },
        { at: 's', wrong: (i) => `MIN({a.${i}},{c.${i}})`, why: 'You took only the smaller of the two values. In the package the customer gets both apps.', fix: 'Add what the customer would pay for Photo and for Video.' },
        { at: 's', wrong: (i) => `({a.${i}}+{c.${i}})/2`, why: 'You took the average of the two values. In the package the customer gets both apps.', fix: 'Add the two values and do not divide.' },
        ...[['A', 'a'], ['C', 'c'], ['T', 's']].map(([k, x]) => ({ id: `${k}-all5`, at: k, wrong: `MAX({${x}})*5`, why: 'You multiplied the highest value in the list by all five customers. But at this price, the customers who would pay less do not buy.', fix: 'For each value in the list, multiply it by the number of customers who would pay this price or more. Then take the largest revenue.' })),
        { at: 'ra', wrong: (i) => `{a.${i}}*COUNTIF({a.${i}}:{a.5},">="&{a.${i}})`, why: 'The range in COUNTIF moved down with the row. So the customers above are no longer counted.', fix: 'Lock the range with $ signs, so that every row counts all five customers.' },
        { at: 'ra', wrong: (i) => `{a.${i}}*COUNTIF({$a},"<="&{a.${i}})`, why: 'You also counted customers who would pay less than this price. They do not buy.', fix: 'Try each value in the list as the price. For each price, count only the customers who would pay this price or more, and multiply. Then take the largest revenue.' },
        { at: 'ra', wrong: (i) => `{a.${i}}*COUNTIF({$a},">"&{a.${i}})`, why: 'You left out the customers whose own value is exactly this price. They buy too, because the price is not above what they would pay.', fix: 'Count with ">=" (this price or more), not with ">" (more than this price).' },
        { at: 'ra', wrong: (i) => `{a.${i}}*5`, why: 'You sold to all five customers at every price. But at a high price, those who would pay less do not buy.', fix: 'For each price, count only the customers who would pay this price or more, and multiply. Then take the largest revenue.' },
        { at: 'rc', wrong: (i) => `{c.${i}}*COUNTIF({c.${i}}:{c.5},">="&{c.${i}})`, why: 'The range in COUNTIF moved down with the row. So the customers above are no longer counted.', fix: 'Lock the range with $ signs, so that every row counts all five customers.' },
        { at: 'rc', wrong: (i) => `{c.${i}}*COUNTIF({$c},"<="&{c.${i}})`, why: 'You also counted customers who would pay less than this price. They do not buy.', fix: 'Try each value in the list as the price. For each price, count only the customers who would pay this price or more, and multiply. Then take the largest revenue.' },
        { at: 'rc', wrong: (i) => `{c.${i}}*COUNTIF({$c},">"&{c.${i}})`, why: 'You left out the customers whose own value is exactly this price. They buy too, because the price is not above what they would pay.', fix: 'Count with ">=" (this price or more), not with ">" (more than this price).' },
        { at: 'rc', wrong: (i) => `{c.${i}}*5`, why: 'You sold to all five customers at every price. But at a high price, those who would pay less do not buy.', fix: 'For each price, count only the customers who would pay this price or more, and multiply. Then take the largest revenue.' },
        { at: 'rs', wrong: (i) => `{s.${i}}*COUNTIF({s.${i}}:{s.5},">="&{s.${i}})`, why: 'The range in COUNTIF moved down with the row. So the customers above are no longer counted.', fix: 'Lock the range with $ signs, so that every row counts all five customers.' },
        { at: 'rs', wrong: (i) => `{s.${i}}*COUNTIF({$s},"<="&{s.${i}})`, why: 'You also counted customers who would pay less than this price. They do not buy.', fix: 'Try each value in the list as the price. For each price, count only the customers who would pay this price or more, and multiply. Then take the largest revenue.' },
        { at: 'rs', wrong: (i) => `{s.${i}}*COUNTIF({$s},">"&{s.${i}})`, why: 'You left out the customers whose own value is exactly this price. They buy too, because the price is not above what they would pay.', fix: 'Count with ">=" (this price or more), not with ">" (more than this price).' },
        { at: 'rs', wrong: (i) => `{s.${i}}*5`, why: 'You sold to all five customers at every price. But at a high price, those who would pay less do not buy.', fix: 'For each price, count only the customers who would pay this price or more, and multiply. Then take the largest revenue.' },
        { at: 'A', wrong: 'AVERAGE({a})*COUNTIF({a},">="&AVERAGE({a}))', why: 'You used the average of what the customers would pay as the price. The average is not the best price.', fix: 'Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'A', wrong: 'MIN({a})*5', why: 'You took the price where everybody buys. A higher price with fewer buyers can bring more.', fix: 'Try the value of each customer as the price and take the best revenue.' },
        { at: 'A', wrong: 'SUM({ra})', why: 'You added the revenues of all five prices. The firm can only use one price.', fix: 'Take the highest one: MAX.' },
        { at: 'A', wrong: 'AVERAGE({ra})', why: 'You took the average of the five revenues. The firm chooses the best price.', fix: 'Take the highest one: MAX.' },
        { at: 'C', wrong: 'AVERAGE({c})*COUNTIF({c},">="&AVERAGE({c}))', why: 'You used the average of what the customers would pay as the price. The average is not the best price.', fix: 'Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'C', wrong: 'MIN({c})*5', why: 'You took the price where everybody buys. A higher price with fewer buyers can bring more.', fix: 'Try the value of each customer as the price and take the best revenue.' },
        { at: 'C', wrong: 'SUM({rc})', why: 'You added the revenues of all five prices. The firm can only use one price.', fix: 'Take the highest one: MAX.' },
        { at: 'C', wrong: 'AVERAGE({rc})', why: 'You took the average of the five revenues. The firm chooses the best price.', fix: 'Take the highest one: MAX.' },
        { at: 'T', wrong: '{A}+{C}', why: 'You added the two best single revenues. The package has its own price and its own buyers.', fix: 'Add the two values of each customer first. Then try each total as the package price.' },
        { at: 'T', wrong: 'MAX({a})+MAX({c})', why: 'You added the highest Photo value and the highest Video value. They come from different customers.', fix: 'Add the two values of the same customer first.' },
        { at: 'T', wrong: 'AVERAGE({s})*COUNTIF({s},">="&AVERAGE({s}))', why: 'You used the average of what the customers would pay as the price. The average is not the best price.', fix: 'Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'T', wrong: 'SUM({rs})', why: 'You added the revenues of all five prices. The firm can only use one price.', fix: 'Take the highest one: MAX.' },
        { at: 'T', wrong: 'AVERAGE({rs})', why: 'You took the average of the five revenues. The firm chooses the best price.', fix: 'Take the highest one: MAX.' },
        { at: 'A', wrong: 'SUM({a})', why: 'You let every customer pay their own highest price.', fix: 'There is one price for all. Try each price and count the buyers.' },
        { at: 'C', wrong: 'SUM({c})', why: 'You let every customer pay their own highest price.', fix: 'There is one price for all. Try each price and count the buyers.' },
        { at: 'T', wrong: 'SUM({s})', why: 'You let every customer pay their own highest price.', fix: 'There is one price for all. Try each total as the price and count the buyers.' },
        { at: 'ra', wrong: (i) => `COUNTIF({$a},">="&{a.${i}})`, why: 'This is only the number of buyers.', fix: 'Multiply it by the price.' },
        { at: 'rc', wrong: (i) => `COUNTIF({$c},">="&{c.${i}})`, why: 'This is only the number of buyers.', fix: 'Multiply it by the price.' },
        { at: 'rs', wrong: (i) => `COUNTIF({$s},">="&{s.${i}})`, why: 'This is only the number of buyers.', fix: 'Multiply it by the price.' },
        { at: 'C', wrong: 'MAX({c})', why: 'This is the highest price somebody pays, with only one customer.', fix: 'Multiply each price by the number of customers who would pay it, and take the best.' },
        { at: 'T', wrong: 'MAX({s})', why: 'This is the highest package price somebody pays, with only one customer.', fix: 'Multiply each price by the number of customers who would pay it, and take the best.' },
        { at: 'A', wrong: 'MAX({a})', why: 'This is the highest price somebody pays, with only one customer.', fix: 'Multiply each price by the number of customers who would pay it, and take the best.' },
        { at: 'T', wrong: 'MIN({s})', why: 'This is only the package price where everybody buys.', fix: 'Multiply by the number of buyers.' },
        { at: 'A', wrong: 'INDEX({a},MATCH(MAX({ra}),{ra},0))', why: 'This is the best price. The question asks for the revenue at this price.', fix: 'Multiply it by the number of customers who would pay it.' },
        { at: 'A', wrong: 'MEDIAN({a})*COUNTIF({a},">="&MEDIAN({a}))', why: 'You used the middle value as the price. Another price can bring more money.', fix: 'There is only one price for all customers. Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'C', wrong: 'INDEX({c},MATCH(MAX({rc}),{rc},0))', why: 'This is the best price. The question asks for the revenue at this price.', fix: 'Multiply it by the number of customers who would pay it.' },
        { at: 'C', wrong: 'MEDIAN({c})*COUNTIF({c},">="&MEDIAN({c}))', why: 'You used the middle value as the price. Another price can bring more money.', fix: 'There is only one price for all customers. Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'T', wrong: 'INDEX({s},MATCH(MAX({rs}),{rs},0))', why: 'This is the best price. The question asks for the revenue at this price.', fix: 'Multiply it by the number of customers who would pay it.' },
        { at: 'T', wrong: 'MEDIAN({s})*COUNTIF({s},">="&MEDIAN({s}))', why: 'You used the middle value as the price. Another price can bring more money.', fix: 'There is only one price for all customers. Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'T', wrong: 'MIN({s})*5', why: 'You took the price where everybody buys the package. A higher price with fewer buyers can bring more.', fix: 'There is only one price for all customers. Try the value of each customer as the price, count the buyers, and take the best revenue.' },
        { at: 'T', wrong: '2*MAX({rs})', why: 'You counted the package twice because it holds two apps. A customer pays the package price only once.', fix: 'Take the package price times the number of buyers, once.' },
        { at: 'T', wrong: '(INDEX({a},MATCH(MAX({ra}),{ra},0))+INDEX({c},MATCH(MAX({rc}),{rc},0)))*COUNTIF({s},">="&(INDEX({a},MATCH(MAX({ra}),{ra},0))+INDEX({c},MATCH(MAX({rc}),{rc},0))))', why: 'You added the two best single prices and used the sum as the price of the package. The package can have a better price of its own.', fix: 'Try the total of each customer as the package price and take the best revenue.' },
        { at: 'ra', wrong: (i) => `{a.${i}}*COUNTIF({$c},">="&{a.${i}})`, why: 'You counted the buyers in the column of the other app.', fix: 'Count in the column of Photo.' },
        { at: 'rc', wrong: (i) => `{c.${i}}*COUNTIF({$a},">="&{c.${i}})`, why: 'You counted the buyers in the column of the other app.', fix: 'Count in the column of Video.' },
        { at: 's', wrong: (i) => `{a.${i}}*{c.${i}}`, why: 'You multiplied the two values. A customer pays for one app plus the other.', fix: 'Add what the customer would pay for Photo and for Video.' },
        { at: 's', wrong: (i) => `ABS({a.${i}}-{c.${i}})`, why: 'You took the difference of the two values. In the package the customer gets both apps.', fix: 'Add what the customer would pay for Photo and for Video.' },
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
      text: `<p>${f} launches a smart lamp. ${n(N, 0)} people are interested. What they would pay is spread evenly between 0 and ${n(V, 0)}. A lamp costs the firm ${c} to make. Each person buys at most one, as soon as the price is not above what they would pay.</p><p><b>One price:</b> how much can the firm earn at its best price? <b>Two periods:</b> the firm starts with a high price p₁ and later goes down to p₂. Which two prices give the highest total profit? Use Solver.</p>`,
      how: 'Start with one price. The share of people who would pay at least p is (V − p) ÷ V, with V = the highest value. This is a straight demand line, so the best price is the middle between V and the unit cost. Profit = (price − unit cost) × buyers. For this part you do not need Solver.',
      vars: `N = ${n(N, 0)} people · highest value V = ${n(V, 0)} · unit cost = ${c}`,
      data: [['People', K('N', N)], ['Highest value V', K('V', V)], ['Unit cost', K('c', c)], ['', 'Period 1', 'Period 2'], ['Price', K('x.1', V), K('x.2', c)]],
      steps: [
        S('one', 'Best single price', '({V}+{c})/2', 'the demand is a straight line and nobody buys at V. So the best price is the middle between V and the unit cost', 'n2'), S('g1', 'Profit with one price', '({one}-{c})*{N}*({V}-{one})/{V}', 'margin (price minus unit cost) times buyers', 'n2'),
        S('q1', 'Buyers in period 1', '{N}*({V}-{x.1})/{V}', 'all people times the share who would pay p₁ or more', 'n2'), S('q2', 'Buyers in period 2', '{N}*({x.1}-{x.2})/{V}', 'the people who would pay p₂ or more, but not p₁', 'n2'),
        S('z', 'Profit with two prices', '({x.1}-{c})*{q1}+({x.2}-{c})*{q2}', 'margin times buyers in period 1, plus the same for period 2', 'n2'),
      ],
      solver: { traps: [
        { over: { z: '({x.1}-{c})*{q1}+{x.2}*{q2}' }, why: 'The unit cost is missing in period 2. So the second price is too low.', fix: 'Subtract the unit cost from both prices.' },
        { over: { z: '{x.1}*{q1}+{x.2}*{q2}' }, why: 'The unit cost is missing in both periods. So both prices are too low.', fix: 'Subtract the unit cost from both prices.' },
        { over: { q1: '{N}/2*({V}-{x.1})/{V}', q2: '{N}/2*({V}-{x.2})/{V}' }, why: 'You split the people into two halves, one for each period. Then each half gets the same price, and the second price brings nothing extra.', fix: 'All people are there from the start. In period 2 the people between p₂ and p₁ buy.' },
        { over: { q2: '{N}*({V}-{x.2})/{V}' }, why: 'You sold to the people from period 1 again.', fix: 'They already have a lamp. In period 2 only the people between p₂ and p₁ buy.' },
        { plan: (v) => { const a = (v('V') + v('c')) / 2; return [a, (a + v('c')) / 2]; }, why: 'You took the best single price for period 1, and then the best second price for the people who are left. But a higher first price is better, because these people can still buy later.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => { const a = (v('V') + v('c')) / 2; return [a, a]; }, why: 'You used the best single price in both periods. Then nobody buys in period 2.', fix: 'Let Solver change both prices at the same time.' },
  { plan: (v) => [v('V') * 2 / 3, v('V') / 3], why: 'You cut the range from 0 to the highest value into three equal parts. This rule leaves out the unit cost, so both prices are too low.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => [v('V') * 3 / 4, v('V') / 2], why: 'You took three quarters and one half of the highest value. This is a rule of thumb that does not look at the unit cost.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => [v('V') / 2, v('V') / 4], why: 'You halved the highest value and then halved it again. This rule leaves out the unit cost, and the first price is too low for the people who would pay a lot.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => [(v('V') + v('c')) / 2, v('c')], why: 'In period 2 you sell at the unit cost. Then each of these lamps earns nothing.', fix: 'Let Solver change both prices at the same time.' },
        { alone: true, plan: (v) => [v('V'), (v('V') + v('c')) / 2], why: 'In period 1 you ask the highest value. Then nobody buys in period 1, and all the profit comes from period 2.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => [v('V') - (v('V') - v('c')) / 4, v('c') + (v('V') - v('c')) / 4], why: 'You put the two prices one quarter away from both ends. Then the gaps are not equal, and too many people fall between the two prices.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => [v('V') - (v('V') - v('c')) / 4, (v('V') + v('c')) / 2], why: 'You kept the best single price for period 2 and set a higher price first. That is better than one price, but a lower second price brings more buyers.', fix: 'Let Solver change both prices at the same time.' },
        { plan: (v) => [v('V') - v('c'), v('c')], why: 'You used the highest value minus the cost as the first price and the cost as the second. A price equal to the cost earns nothing.', fix: 'Let Solver change both prices at the same time.' },
      ], goal: 'z', vars: 'x', names: ['Price in period 1', 'Price in period 2'], rules: [{ l: '{x.2}', op: '<=', r: '{x.1}', name: 'Price in period 2 (not above period 1)' }], method: 'grg' },
      answers: [{ label: 'Profit with one price', of: 'g1', kind: 'money' }, { label: 'Best price in period 1', of: 'x.1', kind: 'money', how: 'Now two prices. In period 1 everybody who would pay p₁ or more buys: people × (V − p₁) ÷ V. In period 2 the people between p₂ and p₁ buy: people × (p₁ − p₂) ÷ V. Write both numbers as formulas, then the total profit. Let Solver change the two prices.' }, { label: 'Best price in period 2', of: 'x.2', kind: 'money', how: 'Solver finds both prices at the same time. The second price must be above the unit cost and below the first price.' }, { label: 'Profit with two prices', of: 'z', kind: 'money', how: 'Read the profit cell after Solver has found the prices.' }],
      slips: [
        { id: 'g1-noVN', at: 'g1', wrong: '({one}-{c})*({V}-{one})', why: 'You multiplied the margin by highest value minus price. But this is a distance between two prices, not a number of buyers. Two steps are missing: divide it by the highest value to get the share who buys, and multiply by all people.', fix: 'Buyers = people × (highest value − price) ÷ highest value.' },
        { id: 'g1-share', at: 'g1', wrong: '({one}-{c})*({V}-{one})/{V}', why: 'You multiplied by the share of people who buy, but not by the number of people. This is the profit for one person on average.', fix: 'Multiply by all people too.' },
        { id: 'g1-turn', at: 'g1', wrong: '({one}-{c})*{N}*{V}/({V}-{one})', why: 'You turned the share upside down. Then more people buy than there are.', fix: 'Divide by the highest value: (highest value − price) ÷ highest value.' },
        { id: 'z-p1', at: 'z', wrong: '({x.1}-{c})*{q1}', why: 'You counted only the profit of period 1. The buyers of period 2 bring money too.', fix: 'Add margin times buyers of period 2.' },
        { id: 'z-p2', at: 'z', wrong: '({x.2}-{c})*{q2}', why: 'You counted only the profit of period 2. The buyers of period 1 bring money too.', fix: 'Add margin times buyers of period 1.' },
        { at: 'g1', id: 'g1-half-all', over: { one: '{V}/2', g1: '({one}-{c})*{N}' }, why: 'There are two mistakes. Your price is half of the highest value, so it leaves out the unit cost. And you sold to everybody, although many people would not pay this price.', fix: 'Best price = (highest value + cost) ÷ 2. Then multiply by the share of people who would pay it.' },
        { at: 'g1', id: 'g1-half-allrev', over: { one: '{V}/2', g1: '{one}*{N}' }, why: 'You left out the unit cost in the price and in the profit. And you sold to everybody, although many people would not pay this price.', fix: 'Best price = (highest value + cost) ÷ 2. Then margin times the people who would pay it.' },
        { at: 'g1', id: 'g1-all-rev', over: { g1: '{one}*{N}' }, why: 'You multiplied the price by all people. The unit cost is missing, and many people would not pay this price.', fix: 'Use price minus unit cost, times the share of people who would pay the price.' },
        { at: 'g1', wrong: '{one}*{N}*({V}-{one})/{V}-{c}*{N}', why: 'You paid the unit cost for all people. But only the buyers get a lamp.', fix: 'Subtract the unit cost from the price before you multiply by the buyers.' },
        { at: 'z', wrong: '{x.1}*{q1}+{x.2}*{q2}-{c}*{N}', why: 'You paid the unit cost for all people. But only the buyers get a lamp.', fix: 'Subtract the unit cost from both prices before you multiply.' },
        { at: 'z', wrong: '({x.1}-{c})*{q1}+({x.1}-{c})*{q2}', why: 'You used the first price in both periods. In period 2 the lamp costs p₂.', fix: 'Use p₂ minus the unit cost for period 2.' },
        { at: 'g1', id: 'g1-revenue', over: { one: '{V}/2', g1: '{one}*{N}*({V}-{one})/{V}' }, why: 'You worked with revenue: the unit cost is missing in the price and also in the profit.', fix: 'Best price = (highest value + cost) ÷ 2, and the margin is price − cost.' },
        { at: 'one', wrong: '{V}/2', why: 'This is the price with the highest revenue. You left out the unit cost.', fix: 'Take the middle between the highest value and the unit cost.' },
        { at: 'one', wrong: '({V}-{c})/2', why: 'You subtracted the cost. The best price is the middle between the highest value and the cost.', fix: 'Add the cost to the highest value, then divide by 2.' },
        { at: 'one', wrong: '{V}/2+{c}', why: 'Brackets. Only the highest value was divided by 2, not the whole sum.', fix: 'Add the cost first, then divide by 2.' },
        { at: 'one', wrong: '{V}+{c}/2', why: 'Brackets. Only the cost was divided by 2, not the whole sum.', fix: 'Add the cost first, then divide by 2.' },
        { at: 'g1', wrong: '({one}-{c})*{N}*{one}/{V}', why: 'Your number is the revenue: price times buyers. The unit cost is missing.', fix: 'Take the unit cost off the price first. Then multiply by the number of buyers.' },
        { at: 'g1', wrong: '({one}-{c})*{N}', why: 'You sold to everybody. But many people would not pay this price.', fix: 'Multiply by the share of people who would pay the price or more.' },
        { at: 'g1', wrong: '({one}-{c})*{N}/2', why: 'You sold to half of the people. Which share buys depends on the price.', fix: 'The share of buyers is (highest value − price) ÷ highest value.' },
        { at: 'g1', wrong: '({one}-{c})*{N}*({V}-{one})', why: 'You forgot to divide by the highest value. The share of buyers is a number between 0 and 1.', fix: 'The share of buyers is (highest value − price) ÷ highest value.' },
        { at: 'g1', wrong: '{one}*{N}*({V}-{one})/{V}-{c}', why: 'You subtracted the cost of only one lamp.', fix: 'Subtract the unit cost from the price before you multiply.' },
        { at: 'g1', wrong: '({one}-{c})*{N}*({V}-{one})/({V}-{c})', why: 'You divided by the highest value minus the cost. But what people would pay is spread from 0 up to the highest value.', fix: 'Divide by the highest value.' },
        { at: 'q1', wrong: '{N}*{x.1}/{V}', why: 'You counted the people who would pay less than the price. They do not buy.', fix: 'Take the people between the price and the highest value.' },
        { at: 'q1', wrong: '{N}/2*({V}-{x.1})/{V}', why: 'You gave only half of the people to period 1. But everybody is there from the start.', fix: 'Use all people in both formulas.' },
        { at: 'q1', wrong: '{N}*({V}-{x.1})', why: 'You forgot to divide by the highest value. The share of buyers is a number between 0 and 1.', fix: 'Divide by the highest value.' },
        { at: 'q1', wrong: '{N}*({x.1}-{c})/{V}', why: 'You used the distance from the cost to the price. The buyers are the people above the price.', fix: 'Use highest value minus price.' },
        { at: 'q1', wrong: '{N}*({x.1}-{x.2})/{V}', why: 'These are the people who wait for period 2.', fix: 'In period 1 the people above p₁ buy: highest value minus p₁.' },
        { at: 'q2', wrong: '{N}/2*({V}-{x.2})/{V}', why: 'You gave each period its own half of the people. But the same people are there in both periods, and in period 2 only those who have not bought yet.', fix: 'In period 2 the people between p₂ and p₁ buy. Use all people.' },
        { at: 'q2', wrong: '{N}/2*({x.1}-{x.2})/{V}', why: 'You gave only half of the people to period 2. But everybody who has not bought yet is still there.', fix: 'Use all people in both formulas.' },
        { at: 'q2', wrong: '({N}-{q1})*({V}-{x.2})/{V}', why: 'You spread the people who are left again from 0 up to the highest value. But those with the highest values have already bought.', fix: 'In period 2 the people between p₂ and p₁ buy.' },
        { at: 'q2', wrong: '({N}-{q1})*({x.1}-{x.2})/{V}', why: 'You took away the buyers of period 1 twice: once from the people, once with p₁.', fix: 'Use all people times (p₁ − p₂) ÷ highest value.' },
        { at: 'q2', wrong: '{N}*{x.2}/{V}', why: 'You counted the people who would pay less than the price of period 2. They do not buy.', fix: 'Take the people between p₂ and p₁.' },
        { at: 'q2', wrong: '{N}-{q1}', why: 'You sold to everybody who is left. But some of them would not even pay p₂.', fix: 'Take only the people between p₂ and p₁.' },
        { id: 'z-plus-one', at: 'z', wrong: '({x.1}-{c})*{q1}+({x.2}-{c})*{q2}+{g1}', why: 'You added the profit with one price to the profit with two prices. But the firm can use only one of these two plans. The same people cannot buy twice.', fix: 'Add only the two periods: margin times buyers in period 1, plus margin times buyers in period 2. Leave the profit with one price out.' },
        { id: 'z-less-one', at: 'z', wrong: '({x.1}-{c})*{q1}+({x.2}-{c})*{q2}-{g1}', why: 'You took off the profit with one price. This shows how much more two prices bring, but the question asks for the full profit with two prices.', fix: 'Stop after adding the two periods.' },
        { id: 'z-half', at: 'z', wrong: '(({x.1}-{c})*{q1}+({x.2}-{c})*{q2})/2', why: 'You took the average of the two periods. But the firm earns the money of both periods.', fix: 'Add the two periods and do not divide.' },
        { id: 'z-onecost', at: 'z', wrong: '({x.1}-{c})*{q1}+({x.2}-{c})*({q1}+{q2})', why: 'In period 2 you sold again to the people who bought in period 1. They already have a lamp.', fix: 'Multiply the margin of period 2 only by the new buyers of period 2.' },
        { at: 'z', wrong: '({x.1}-{c})*{q1}+{x.2}*{q2}', why: 'You forgot the unit cost in one of the two periods. The lamps of both periods cost money.', fix: 'Subtract the unit cost from both prices.' },
        { at: 'z', wrong: '{x.1}*{q1}+({x.2}-{c})*{q2}', why: 'You forgot the unit cost in one of the two periods. The lamps of both periods cost money.', fix: 'Subtract the unit cost from both prices.' },
        { at: 'z', wrong: '{x.1}*{q1}+{x.2}*{q2}', why: 'This is the revenue. The unit cost is missing in both periods.', fix: 'Subtract the unit cost from both prices.' },
        { at: 'z', wrong: '{x.1}*{q1}+{x.2}*{q2}-{c}', why: 'You subtracted the cost of only one lamp.', fix: 'Subtract the unit cost from both prices before you multiply.' },
        { at: 'z', wrong: '({x.1}+{x.2}-{c})*({q1}+{q2})', why: 'You added the prices and then multiplied by all buyers. Each person pays only one price.', fix: 'Work out margin times buyers for each period, then add the two.' },
        { at: 'q2', wrong: '{N}*({V}-{x.2})/{V}', why: 'You sold to the people from period 1 again.', fix: 'They already have a lamp. In period 2 only the people between p₂ and p₁ buy.' },
        { at: 'g1', wrong: '{one}*{N}*({V}-{one})/{V}', why: 'Your number is the revenue: price times buyers. The unit cost is missing.', fix: 'Take the unit cost off the price first. Then multiply by the number of buyers.' },
        { at: 'one', wrong: '{V}', why: 'At this price almost nobody buys.', fix: 'Take the middle between the highest value and the unit cost.' },
        { at: 'z', wrong: '({x.1}-{c})*{q1}', why: 'This is the profit of period 1 only.', fix: 'Add margin times buyers of period 2.' },
        { at: 'z', wrong: '({x.2}-{c})*{q2}', why: 'This is the profit of period 2 only.', fix: 'Add margin times buyers of period 1.' },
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
      more: (at, fill) => [ // another layout: chance and z-value in their own cells
        { alt: { H1: fill('1-{k}'), H2: '=NORM.S.INV(H1)', [at.y]: fill('{m}+H2*{sd}') },
          names: { H1: 'Chance that business demand is below the protected rooms: 1 minus low ÷ high', H2: 'z-value: how many standard deviations above the mean' },
          lib: [
            { id: 'h1k', step: 'H1', wrong: fill('{k}'), why: 'You used low ÷ high directly. The formula needs the chance to be below the number.', fix: 'Use 1 − low ÷ high.' },
            { id: 'h2sign', step: 'H2', wrong: '=-NORM.S.INV(H1)', why: 'You turned the sign of the z-value round. So you move to the wrong side of the mean.', fix: 'Use NORM.S.INV(chance) as it comes out.' },
            { id: 'h2dist', step: 'H2', wrong: '=NORM.S.DIST(H1,TRUE)', why: 'NORM.S.DIST turns a z-value into a chance. Here you have the chance and need the z-value.', fix: 'Use NORM.S.INV.' },
          ] },
      ],
      answers: [{ label: 'Low price ÷ high price (3 decimals)', of: 'k', dp: 3 }, { label: 'Rooms to protect', of: 'P', dp: 0.5, how: 'Business demand should be above this number with a chance of low ÷ high. So the chance to be below it is 1 − low ÷ high. Put this into NORM.INV.' }, { label: 'Rooms for tourists', of: 'T', dp: 0.5, how: 'All rooms minus the protected ones.' }],
      check: (v) => Math.abs(v('k') - 0.5) > 0.03 && Math.abs(v('y') % 1 - 0.5) > 0.05 && v('P') > 3 && v('T') > 5,
      slips: [
        { at: 'k', wrong: '({hi}-{lo})/{hi}', why: 'You divided the difference of the two prices by the high price. That is 1 minus the ratio.', fix: 'Divide the low price itself by the high price.' },
        { at: 'k', wrong: '{hi}/{lo}', why: 'You divided the wrong way round. A chance can never be above 1.', fix: 'Low price on top, high price below.' },
        { at: 'k', wrong: '{lo}/({lo}+{hi})', why: 'You divided by both prices added. Here the low price is sure, and the high price comes only with some chance.', fix: 'Divide the low price by the high price.' },
        { at: 'k', wrong: '({hi}-{lo})/{lo}', why: 'You divided the difference of the two prices by the low price. That tells how much higher the high price is.', fix: 'Divide the low price by the high price.' },
        { at: 'k', wrong: '{lo}/({hi}-{lo})', why: 'You divided by the difference of the two prices.', fix: 'Divide the low price by the high price.' },
        { at: 'k', wrong: '({hi}-{lo})/({hi}+{lo})', why: 'You mixed the difference and the sum of the prices.', fix: 'Divide the low price by the high price.' },
        { at: 'y', wrong: '{m}+NORM.S.INV(1-{k})', why: 'You added the z-value straight to the mean. A z-value counts standard deviations, not rooms.', fix: 'Multiply it by the standard deviation first. NORM.INV with mean and standard deviation does this for you.' },
        { at: 'y', wrong: '{m}+NORM.S.INV({k})', why: 'You used low ÷ high directly, and you added the z-value without the standard deviation.', fix: 'Use NORM.INV with 1 − low ÷ high, the mean and the standard deviation.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{m},{sd}^2)', why: 'You squared the standard deviation. NORM.INV needs the standard deviation itself.', fix: 'Use the number from the question as it is.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{m},SQRT({sd}))', why: 'You took the square root of the standard deviation. That is only needed when a variance is given.', fix: 'Use the number from the question as it is.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{sd},{m})', why: 'You swapped the mean and the standard deviation.', fix: 'The order is chance, mean, standard deviation.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{m},{sd}/SQRT({cap}))', why: 'You divided the standard deviation by a square root. That is for the average of a sample, not for one night.', fix: 'Use the standard deviation itself.' },
        { at: 'y', wrong: '{m}*(1-{k})', why: 'You took a share of the average demand. But 1 − low ÷ high is a chance, not a share of the guests: it says how sure you should be that the protected rooms are enough.', fix: 'Turn this chance into a number of guests: use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}*(1-{k})', why: 'You protected a share of all rooms. But 1 − low ÷ high is a chance, not a share of the rooms: it says how sure you should be that the protected rooms are enough. The number of business guests is not in your formula at all.', fix: 'Turn this chance into a number of guests: use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}*{k}', why: 'You protected a share of all rooms. But low ÷ high is a chance, not a share of the rooms. The number of business guests is not in your formula at all.', fix: 'Turn the chance into a number of guests: use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}+{sd}', why: 'You protected the mean plus one standard deviation. That does not look at the prices.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: 'NORM.INV(0.95,{m},{sd})', why: 'You used a fixed chance of 95%. Here the two prices decide how sure you should be.', fix: 'Use 1 − low ÷ high as the chance.' },
        { at: 'P', wrong: '{cap}-ROUND({y},0)', why: 'You mixed up the two groups. These are the rooms that are left for the tourists, not the protected rooms.', fix: 'The rounded result of NORM.INV is already the number of protected rooms. Do not subtract it from all rooms here.' },
        { at: 'P', wrong: 'ROUND({y}-{m},0)', why: 'You kept only the rooms above the average demand. The rooms for the average demand must be protected too.', fix: 'Round the result of NORM.INV and subtract nothing.' },
        { at: 'P', wrong: 'ROUNDUP({y},0)', why: 'You rounded up. The question asks for normal rounding to whole rooms.', fix: 'Use ROUND(…, 0).' },
        { at: 'P', wrong: 'ROUNDDOWN({y},0)', why: 'You rounded down. The question asks for normal rounding to whole rooms.', fix: 'Use ROUND(…, 0).' },
        { at: 'P', wrong: 'ROUND({cap}-{y},0)', why: 'These are the rooms for the tourists. The question asks for the protected rooms.', fix: 'Stop after NORM.INV and round.' },
        { at: 'T', wrong: '{cap}-{P}-{m}', why: 'You also took off the average business demand. The protected rooms already are the rooms for business guests.', fix: 'Subtract only the protected rooms.' },
        { at: 'T', wrong: '{cap}-{m}', why: 'You subtracted the average business demand.', fix: 'Subtract the protected rooms.' },
        { at: 'T', wrong: '{cap}+{P}', why: 'You added the protected rooms. The hotel does not have more rooms than it has.', fix: 'Subtract them from all rooms.' },
        { at: 'T', wrong: 'ROUND({cap}*{k},0)', why: 'You gave the tourists a share of all rooms. The business demand is not in your number.', fix: 'Take all rooms minus the protected ones.' },
        { at: 'y', wrong: 'NORM.INV({k},{m},{sd})', why: 'You used low ÷ high directly. NORM.INV needs the chance to be <b>below</b> the number.', fix: 'Use 1 − low ÷ high.' },
        { at: 'y', wrong: '{m}', why: 'You protected the average number of business guests. This does not use the two prices and not how much the demand goes up and down (the standard deviation). The average is only right when the high price is exactly double the low price.', fix: 'Take the chance 1 − low price ÷ high price. Put it into NORM.INV with the mean and the standard deviation, and round.' },
        { at: 'T', wrong: '{P}', why: 'This is the number of protected rooms.', fix: 'Subtract it from all rooms.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{cap}-{m},{sd})', why: 'You used the rooms that business guests leave free as the mean. NORM.INV needs the mean of the business demand, because you protect rooms for these guests.', fix: 'Use the mean business demand from the question.' },
        { at: 'y', wrong: 'NORM.INV({k},{cap}-{m},{sd})', why: 'You used the rooms that business guests leave free as the mean, and low ÷ high in place of 1 minus it.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{cap},{sd})', why: 'You used the number of rooms as the mean. The mean is the average number of business guests.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}+(1-{k})*{sd}', why: 'You used the chance as if it were a number of standard deviations. A chance must first be turned into a z-value.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}+{k}*{sd}', why: 'You used low ÷ high as if it were a number of standard deviations. A chance must first be turned into a z-value.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}-{sd}', why: 'You protected the mean minus one standard deviation. That does not look at the prices.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}+2*{sd}', why: 'You protected the mean plus two standard deviations. That is a fixed safety rule, and it does not look at the prices.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}*{hi}/{lo}', why: 'You multiplied the mean demand by the ratio of the prices. A room that is worth twice as much does not bring twice as many guests.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{m}*(1+{k})', why: 'You raised the mean by low ÷ high. This number is a chance, not a percentage to add.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}*{hi}/({hi}+{lo})', why: 'You shared the rooms in the ratio of the two prices. The business demand is not in your number.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}*{lo}/({hi}+{lo})', why: 'You shared the rooms in the ratio of the two prices. The business demand is not in your number.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}/2', why: 'You shared the rooms equally between the two groups. Neither the prices nor the business demand is in your number.', fix: 'Use NORM.INV(1 − low ÷ high, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}*NORM.DIST({cap},{m},{sd},TRUE)', why: 'You turned the number of rooms into a chance. Here you go the other way: from a chance to a number of rooms.', fix: 'Use NORM.INV, not NORM.DIST.' },
        { at: 'T', wrong: '{cap}-{m}-{sd}', why: 'You subtracted the average demand and one standard deviation. That is a fixed safety rule, and it does not look at the prices.', fix: 'Subtract the protected rooms.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{m},{sd})+{m}', why: 'You added the mean once more. NORM.INV already starts from the mean, so its result is the whole number of rooms.', fix: 'Stop after NORM.INV.' },
      ],
      meaning: (v) => `The hotel should keep ${v('P')} rooms for business guests and sell ${v('T')} rooms to tourists. A late guest pays ${s(hi / lo, 2)} times as much as an early one. Compare this with a price that is exactly double. Then low ÷ high would be 50%, and the hotel would keep the average number of rooms: demand is above the average on half of the nights. Here the high price is ${v('k') < 0.5 ? 'more' : 'less'} than double, ${v('P') === mu ? `but only by a little. So after rounding, the hotel protects as many rooms as the average business demand (${mu})` : `so the hotel protects ${v('P') > mu ? 'more' : 'fewer'} rooms than the average business demand (${mu})`}.`,
    };
  },
};

const over = {
  id: 'overbooking', title: 'How many extra tickets should you sell?', ch: 'Revenue management',
  gen(r) {
    const f = firm(r), cap = r.step(80, 240, 20), t = r.step(300, 900, 50), pay = r.step(800, 3000, 100), mu = r.step(6, 20, 1), sd = r.step(2, 5, 0.5);
    return {
      text: `<p>A ferry company of ${f} has ${cap} seats. A passenger pays ${t} for a ticket. Some people never show up: on average ${mu}, with a standard deviation of ${sd} (normal). They get their money back, so an empty seat is a loss of ${t}. If too many people come, each one who must stay behind costs the firm ${n(pay, 0)}.</p><p>What is the critical ratio? How many tickets should the firm sell in total? (Round the extra tickets <b>down</b>, to be on the safe side.)</p>`,
      how: 'This is the newsvendor model (topic 6) again. There the unknown number was the demand. Here it is the number of people who do not come. One extra ticket too few costs an empty seat. One too many costs a person left behind. Critical ratio = cost of one too few ÷ (cost of one too few + cost of one too many).',
      vars: `Seats = ${cap} · empty seat = ${t} · person left behind = ${n(pay, 0)} · no-shows: mean ${mu}, sd ${sd}`,
      data: [['Seats', K('cap', cap)], ['Cost of an empty seat', K('t', t)], ['Cost of a person left behind', K('b', pay)], ['Mean no-shows', K('m', mu)], ['Standard deviation', K('sd', sd)]],
      steps: [S('k', 'Critical ratio', '{t}/({t}+{b})', 'cost of an empty seat ÷ both costs added. It is the chance of leaving somebody behind that the firm should accept', 'p4'), S('y', 'Extra tickets, exact', 'NORM.INV({k},{m},{sd})', 'the chance of fewer no-shows than this is exactly the critical ratio', 'n2'), S('e', 'Extra tickets', 'ROUNDDOWN({y},0)', 'whole tickets, rounded down', 'int'), S('T', 'Tickets to sell', '{cap}+{e}', 'seats plus extra tickets', 'int')],
      check: (v) => v('y') > 1.05 && Math.abs(v('y') - Math.round(v('y'))) > 0.03,
      more: (at, fill) => [ // another layout: both costs added, and the z-value in its own cell
        { alt: { H1: fill('{t}+{b}'), [at.k]: fill('{t}/H1'), H2: fill('NORM.S.INV({k})'), [at.y]: fill('{m}+H2*{sd}') },
          names: { H1: 'Both costs added', H2: 'z-value: how many standard deviations away from the mean' },
          lib: [
            { id: 'h1diff', step: 'H1', wrong: fill('{b}-{t}'), why: 'You subtracted the two costs. Below the line they must be added.', fix: 'Add the cost of an empty seat and the cost of a person left behind.' },
            { id: 'h1more', step: 'H1', wrong: fill('{b}'), why: 'You used only the cost of a person left behind below the line.', fix: 'Add the cost of an empty seat too.' },
            { id: 'h2abs', step: 'H2', wrong: fill('ABS(NORM.S.INV({k}))'), why: 'You dropped the minus sign of the z-value. So you move to the wrong side of the mean and sell too many tickets.', fix: 'Keep the sign as NORM.S.INV gives it.' },
            { id: 'h2dist', step: 'H2', wrong: fill('NORM.S.DIST({k},TRUE)'), why: 'NORM.S.DIST turns a z-value into a chance. Here you have the chance and need the z-value.', fix: 'Use NORM.S.INV.' },
          ] },
      ],
      answers: [{ label: 'Critical ratio (3 decimals)', of: 'k', dp: 3 }, { label: 'Extra tickets (whole number)', of: 'e', how: 'Each extra ticket needs one person who does not come. Too few no-shows means that somebody is left behind. The critical ratio is the chance of this that you accept. NORM.INV gives the number of no-shows that belongs to this chance: put in the ratio, the mean and the standard deviation. Then round down.' }, { label: 'Tickets to sell in total', of: 'T', dp: 0.5, how: 'Seats plus extra tickets.' }],
      slips: [
        { id: 'y-nomean', at: 'y', wrong: 'NORM.S.INV({k})*{sd}', why: 'This is only how far you go above or below the average number of no-shows. The average itself is missing.', fix: 'Add the mean, or let NORM.INV do both: chance, mean, standard deviation.' },
        { id: 'y-z', at: 'y', wrong: 'NORM.S.INV({k})', why: 'This is a z-value. It counts standard deviations, not people.', fix: 'Multiply it by the standard deviation and add the mean, or use NORM.INV(chance, mean, standard deviation).' },
        { at: 'k', wrong: '{b}/{t}', why: 'You divided the two costs the wrong way round, and you did not add them.', fix: 'Divide the cost of an empty seat by both costs added.' },
        { at: 'k', wrong: '{t}/({b}-{t})', why: 'You subtracted the two costs below the line.', fix: 'Add them: empty ÷ (empty + left behind).' },
        { at: 'k', wrong: '({b}-{t})/{b}', why: 'You used the difference of the two costs.', fix: 'Divide the cost of an empty seat by both costs added.' },
        { at: 'k', wrong: '({b}-{t})/({b}+{t})', why: 'You used the difference of the two costs on top.', fix: 'Only the cost of an empty seat goes on top.' },
        { at: 'y', wrong: 'NORM.INV({k},{m}/100*{cap},{sd})', why: 'You read the mean number of no-shows as a percentage of the seats. It is already a number of people.', fix: 'Use the mean as it stands in the question.' },
        { at: 'y', wrong: 'NORM.INV({k},{m}/100*{cap},{sd}/100*{cap})', why: 'You read the mean and the standard deviation as percentages of the seats. They are already numbers of people.', fix: 'Use both as they stand in the question.' },
        { at: 'y', wrong: '{m}+NORM.S.INV({k})', why: 'You added the z-value straight to the mean. A z-value counts standard deviations, not people.', fix: 'Multiply it by the standard deviation first. NORM.INV with mean and standard deviation does this for you.' },
        { at: 'y', wrong: 'NORM.INV(1-{k},{m},{sd})', why: 'You used 1 minus the critical ratio. Then you sell too many tickets, although a person left behind costs more.', fix: 'Put the critical ratio itself into NORM.INV.' },
        { at: 'y', wrong: 'NORM.INV({k},{m},{sd}^2)', why: 'You squared the standard deviation. NORM.INV needs the standard deviation itself.', fix: 'Use the number from the question as it is.' },
        { at: 'y', wrong: 'NORM.INV({k},{m},SQRT({sd}))', why: 'You took the square root of the standard deviation. That is only needed when a variance is given.', fix: 'Use the number from the question as it is.' },
        { at: 'y', wrong: 'NORM.INV({k},{sd},{m})', why: 'You swapped the mean and the standard deviation.', fix: 'The order is chance, mean, standard deviation.' },
        { at: 'y', wrong: 'NORM.INV({k},{m},{sd}/SQRT({cap}))', why: 'You divided the standard deviation by a square root. That is for the average of a sample, not for one trip.', fix: 'Use the standard deviation itself.' },
        { at: 'y', wrong: '{m}*{k}', why: 'You took a share of the average number of no-shows. But the critical ratio is a chance, not a share of people.', fix: 'Turn this chance into a number of people: use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: '{cap}*{k}', why: 'You took a share of the seats. But the critical ratio is a chance, not a share of the seats. The people who do not come are not in your formula at all.', fix: 'Turn this chance into a number of people: use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: '{m}-{sd}', why: 'You took the mean minus one standard deviation. That does not look at the two costs.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'e', wrong: 'ROUNDUP({y},0)', why: 'You rounded up. Then the chance to leave somebody behind is higher than it should be.', fix: 'Round down, to be on the safe side.' },
        { at: 'e', wrong: 'ROUND({y},0)', why: 'You rounded to the nearest whole number, and here that goes up. The question asks you to round down.', fix: 'Use ROUNDDOWN(…, 0).' },
        { at: 'T', wrong: '{cap}-{e}', why: 'You subtracted the extra tickets. They come on top, because some people do not show up.', fix: 'Add them to the seats.' },
        { at: 'T', wrong: '{cap}+{m}', why: 'You added the average number of no-shows.', fix: 'Add the extra tickets that you worked out from the critical ratio.' },
        { at: 'T', wrong: '{cap}+{e}+{m}', why: 'You added the average number of no-shows on top of the extra tickets. The no-shows are already in the extra tickets.', fix: 'Add only the extra tickets to the seats.' },
        { at: 'T', wrong: '{cap}*(1+{e}/100)', why: 'You read the extra tickets as a percentage. They are a number of tickets.', fix: 'Add them to the seats.' },
        { at: 'k', wrong: '{b}/({t}+{b})', why: 'You put the wrong cost on top.', fix: 'The cost of selling one too few (an empty seat) goes on top.' },
        { at: 'k', wrong: '{t}/{b}', why: 'Below the line there is only the cost of a person left behind. But the ratio compares the empty seat with both costs together, so the cost of an empty seat is missing below the line.', fix: 'Divide the cost of an empty seat by the two costs added: empty seat + person left behind.' },
        { at: 'T', wrong: '{e}', why: 'These are only the extra tickets.', fix: 'Add the seats.' },
        { at: 'e', wrong: '{m}', why: 'You used the average number of no-shows.', fix: 'The average is only right when both costs are equal. Put the critical ratio into NORM.INV with the mean and the standard deviation, then round down.' },
        { at: 'k', wrong: '2*{t}/(2*{t}+{b})', why: 'You counted the empty seat twice, for example as a lost price and as a refund. The question says that an empty seat is a loss of one ticket price.', fix: 'Use the cost of an empty seat once.' },
        { at: 'k', wrong: '{t}/(2*{t}+{b})', why: 'Below the line you counted the cost of an empty seat twice.', fix: 'Add each cost only once.' },
        { at: 'k', wrong: '{t}/({t}+{b}-{t}+{b})', why: 'Below the line you counted the cost of a person left behind twice, and the cost of an empty seat not at all.', fix: 'Add each cost only once.' },
        { at: 'k', wrong: '({t}+{b})/{t}', why: 'You divided the wrong way round. The critical ratio is a chance, so it can never be above 1.', fix: 'The cost of an empty seat goes on top, both costs added go below.' },
        { at: 'k', wrong: '({b}-{t})/{t}', why: 'You compared the two costs with a difference. The critical ratio needs both costs added below the line.', fix: 'Divide the cost of an empty seat by both costs added.' },
        { at: 'y', wrong: '{m}+{k}*{sd}', why: 'You used the ratio as if it were a number of standard deviations. A chance must first be turned into a z-value.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: '{m}-{k}*{sd}', why: 'You used the ratio as if it were a number of standard deviations. A chance must first be turned into a z-value.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: '{m}+{sd}', why: 'You took the mean plus one standard deviation. That does not look at the two costs.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: 'NORM.INV({k},{cap},{sd})', why: 'You used the number of seats as the mean. The mean is the average number of people who do not come.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: 'NORM.INV({k},{cap}-{m},{sd})', why: 'You used the people who do come as the mean. The extra tickets depend on the people who do not come.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: 'NORM.INV(0.95,{m},{sd})', why: 'You used a fixed chance of 95%. Here the two costs decide which chance is right.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'y', wrong: 'NORM.INV(0.05,{m},{sd})', why: 'You used a fixed chance of 5%. Here the two costs decide which chance is right.', fix: 'Use NORM.INV(critical ratio, mean, standard deviation).' },
        { at: 'T', wrong: '{cap}+{e}-{m}', why: 'You took the average number of no-shows off again. The extra tickets are already the whole step above the seats.', fix: 'Add only the extra tickets to the seats.' },
        { at: 'T', wrong: 'ROUND({cap}/(1-{m}/{cap}),0)', why: 'You sold so many tickets that on average the ship is just full. That ignores that a person left behind costs more than an empty seat.', fix: 'Add the extra tickets from the critical ratio to the seats.' },
        { at: 'T', wrong: '{cap}+{m}-{sd}', why: 'You added the mean minus one standard deviation. That is a fixed safety rule, and it does not look at the two costs.', fix: 'Add the extra tickets that you worked out from the critical ratio.' },
        { at: 'y', wrong: 'NORM.INV({k},{m},{sd})+{m}', why: 'You added the mean once more. NORM.INV already starts from the mean, so its result is the whole number of no-shows.', fix: 'Stop after NORM.INV.' },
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
