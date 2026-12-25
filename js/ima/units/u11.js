// Unit 11: mediation and moderation
import { mc, mcg, cal, read, order, table, f2, f3, minus, runSteps } from '../kit.js';
import { pathModel, slopes } from '../figs.js';

const TYPES = ['Complementary', 'Competitive', 'Indirect-only', 'Direct-only', 'No effect'];
// p-value (two-sided) of a t-value in a big sample
const pOf = (t) => { const z = Math.abs(t), k = 1 / (1 + 0.2316419 * z); return 2 * 0.3989422804 * Math.exp(-z * z / 2) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); };
const P = (p) => (p >= 0.0005 ? f3(p) : '<0.001'), eq = (p) => (p >= 0.0005 ? `= ${f3(p)}` : '< 0.001');
const m1 = (x) => String(x).replace('-', '−');
// draws new numbers until all typical mistakes and half-way results are different, so that the student always gets the fitting text
const apart = (m) => {
  const far = (a, b, k) => Math.abs(a - b) > Math.max(1.7 * 10 ** -k, 0.004 * Math.max(Math.abs(a), Math.abs(b))), half = runSteps(m.steps).slice(0, -1);
  return m.mist.every(([a], i) => m.mist.slice(i + 1).every(([b]) => far(a, b, Math.max(m.dp, 2))) && half.every((s) => far(a, s.v, 3)));
};
const clean = (make) => (r, k) => { let m; for (let i = 0; i < 80; i++) { m = make(r, k); if (apart(m)) break; } return m; };
// why type k is wrong for a model with indirect effect i (p-value pi) and direct effect d (p-value pd)
const typeNo = ([i, pi, d, pd, a]) => {
  const si = pi < 0.05, sd = pd < 0.05, I = eq(pi), D = eq(pd), no = {};
  const miss = !si && !sd ? `Here both are not (p ${I} and p ${D}).` : !si ? `Here the indirect effect is not (p ${I}).` : `Here the direct effect is not (p ${D}).`;
  no[0] = si && sd ? `Complementary means that both effects have the same sign. Here one is plus (${f3(i)}) and one is minus (${minus(f3(d))}).` : `For complementary mediation, both effects must be significant. ${miss}`;
  no[1] = si && sd ? `Competitive means that one effect is plus and the other is minus. Here both are plus (${f3(i)} and ${f3(d)}).` : `For competitive mediation, both effects must be significant and have opposite signs. ${miss}`;
  no[2] = si ? `"Indirect-only" means that the direct effect is <b>not</b> significant. Here it is significant (p ${D}).` : sd ? `You mixed up the two effects. The indirect one is not significant (p ${I}), but the direct one is (p ${D}).` : `"Indirect-only" needs a significant indirect effect. Here it is not significant (p ${I}).`;
  no[3] = sd ? `"Direct-only" means that the indirect effect is <b>not</b> significant. Here it is significant (p ${I}).` : si ? `You mixed up the two effects. The direct one is not significant (p ${D}), but the indirect one is (p ${I}).` : `"Direct-only" needs a significant direct effect. Here it is not significant (p ${D}).`;
  no[4] = `"No effect" means that both effects are not significant. Here ${si && sd ? `both are significant (p ${I} and p ${D})` : si ? `the indirect effect is significant (p ${I})` : `the direct effect is significant (p ${D})`}.`;
  delete no[a]; return no;
};
const f1 = (x) => x.toFixed(1);
const MED = { a: [80, 170, 'Quality'], m: [280, 45, 'Satisfaction'], b: [480, 170, 'Loyalty'] };

export default {
  n: 11, id: 'medmod', title: 'Mediation and moderation', blurb: 'How an effect travels, and when it gets stronger or weaker.',
  lesson: [
    { t: 'Two words that sound alike', c: '11-which', h: `
      <ul><li>A <b>mediator</b> tells <b>how or why</b> X works. It stands <b>in the middle</b>: X → M → Y. Quality makes people satisfied, and this makes them loyal.</li>
      <li>A <b>moderator</b> tells <b>when or for whom</b> X works. It makes the arrow from X to Y <b>stronger or weaker</b>. Satisfaction matters more when it is hard to change the brand.</li></ul>
      <div class="imaex">Memory trick: a <b>mediator</b> is a messenger who carries the effect. A <b>moderator</b> is a volume button: it turns the effect up or down.</div>` },
    { t: 'Mediation: the way through the middle', c: '11-indirect', h: `
      ${pathModel(MED, [['a', 'm', 'a = 0.50'], ['m', 'b', 'b = 0.60'], ['a', 'b', 'direct = 0.15']], { cap: 'Indirect effect = a × b = 0.50 × 0.60 = 0.30', label: 'Quality to Satisfaction to Loyalty, and a direct arrow from Quality to Loyalty' })}
      <ul><li><b>Direct effect</b>: the arrow X → Y.</li><li><b>Indirect effect</b>: a × b, the way through the mediator. You multiply because Y only gets a part (b) of what arrives at the mediator (a).</li><li><b>Total effect</b>: direct + indirect. Here 0.15 + 0.30 = 0.45.</li><li><b>Share</b> that goes through the mediator: indirect ÷ total × 100. Here 0.30 ÷ 0.45 × 100 = 66.7%. (Use it only if both effects have the same sign.)</li></ul>
      <p>Test the indirect effect with <b>bootstrapping</b>. The old <b>Sobel test</b> acts as if a × b follows a normal curve. It mostly does not, even when the data is normal. So the test is weak: it often misses an effect that is really there. Do not use it.</p>` },
    { t: 'Five possible results', c: '11-type', h: `
      <p>Ask first: is the <b>indirect</b> effect significant? Then: is the <b>direct</b> effect significant?</p>
      <div class="imatw"><table class="data imat"><tr><th>Indirect</th><th>Direct</th><th>Name</th></tr>
      <tr><td>Yes</td><td>Yes, same sign</td><td><b>Complementary</b> mediation (partial)</td></tr>
      <tr><td>Yes</td><td>Yes, opposite sign</td><td><b>Competitive</b> mediation (partial)</td></tr>
      <tr><td>Yes</td><td>No</td><td><b>Indirect-only</b> mediation (full)</td></tr>
      <tr><td>No</td><td>Yes</td><td><b>Direct-only</b>: no mediation</td></tr>
      <tr><td>No</td><td>No</td><td><b>No effect</b>: no mediation</td></tr></table></div>
      <p>"Same sign" means: indirect and direct are both plus or both minus.</p>
      <p><b>Full</b> means: the whole effect goes through the mediator. <b>Partial</b> means: only a part of it does. In a <b>competitive</b> case the two effects pull against each other, so the total can look like almost nothing.</p>
      <p>The order of the work: explain the mediator with theory. Check that your questions measure well (units 8 and 9). Bootstrap the indirect effect. Look at the direct effect. Then name the type.</p>` },
    { t: 'More than one mediator', c: '11-multi', h: `
      <p>Quality can work through satisfaction <b>and</b> through trust. Put both mediators in the model <b>at the same time</b>. If you test them one by one, the result can be wrong, because the two overlap.</p>
      <ul><li><b>Specific</b> indirect effect: the way through one mediator.</li><li><b>Total</b> indirect effect: all the ways through mediators added up.</li></ul>` },
    { t: 'Moderation: the volume button', c: '11-modmean', h: `
      ${pathModel({ s: [80, 150, 'Satisfaction'], l: [480, 150, 'Loyalty'], c: [280, 40, 'Switching|costs'] }, [['s', 'l', ''], ['c', 's>l', '']], { cap: 'The moderator points at an arrow, not at a circle.', label: 'Satisfaction to Loyalty, with Switching costs pointing at the middle of this arrow', h: 190 })}
      <p><b>Switching costs</b> are the trouble and the money it takes to change to another brand. In the model you add an <b>interaction term</b>: satisfaction × switching costs. Its path tells how much the effect of satisfaction changes when switching costs go up by <b>one standard deviation</b>. Plus: a positive effect gets stronger. Minus: it gets weaker.</p>
      <div class="imaex">Effect of satisfaction = 0.40. Interaction = 0.10.<br>Customer with <b>average</b> switching costs: 0.40.<br>One standard deviation <b>above</b> average: 0.40 + 0.10 = 0.50.<br>One standard deviation <b>below</b>: 0.40 − 0.10 = 0.30.</div>
      <p>The 0.40 is called the <b>simple effect</b>: it is true for an average value of the moderator. Why? The data is standardized, so the average is 0, and 0 × 0.10 adds nothing.</p>` },
    { t: 'How to do it right', c: '11-twostage', h: `
      ${slopes([0.3, 0.52], [0.36, 0.88], 'The steeper line: the effect is stronger when switching costs are high. Made-up data.')}
      <ul><li>Use the <b>two-stage approach</b> to build the interaction term. <b>Stage 1</b>: run the model without the interaction and save the score of every person on each construct. <b>Stage 2</b>: multiply the two scores (satisfaction × switching costs) and put the result in the model as the interaction term. It needs only the scores, so it also works with formative constructs.</li>
      <li>Always draw the <b>direct arrow</b> from the moderator to the outcome too. The moderator may also change the outcome by itself. Without this arrow, that part would wrongly go into the interaction.</li>
      <li>Is the interaction path significant? If not, you found no moderation. A small one may still exist, but your data does not show it.</li>
      <li>Do you also have a hypothesis about the direct effect of X on Y? Test it first in a model <b>without</b> the moderator. Then add the moderator and test the interaction. With the moderator in the model, the path from X only counts for people with an average moderator.</li>
      <li>Draw the lines (<b>slope plot</b>). Different slopes = moderation. Parallel lines = no moderation. The p-value tells you if the difference is more than luck.</li>
      <li>f² for moderation is normally tiny. So the limits are lower than the normal ones in unit 10: small from 0.005, medium from 0.01, large from 0.025.</li></ul>` },
  ],
  items: [
    read('11-which', 'Mediator or moderator?', (r) => {
      const all = r.shuffle([['Good service makes people trust the firm, and trust makes them buy again. Trust is …', 0, 'Trust stands in the middle and carries the effect.', 'A moderator would only make the effect of good service stronger or weaker. Here good service makes trust, and trust makes people buy again.'], ['Ads work better for young people than for old people. Age is …', 1, 'Age changes how strong the effect of the ads is.', 'A mediator stands in the middle: the ads would have to change the age of the people. They cannot do this.'], ['Training gives new skills, and skills lead to more export. Skills are …', 0, 'Skills stand in the middle and carry the effect.', 'A moderator would only make the effect of training stronger or weaker. Here training gives skills, and skills lead to more export.'], ['A low price helps more when people have little money. Income is …', 1, 'Income makes the effect of the low price stronger or weaker.', 'A mediator stands in the middle: the low price would have to change the income of the people. It does not.'], ['Culture changes how much a brand name matters. Culture is …', 1, 'Culture makes the effect of the brand name stronger or weaker, like a volume button.', 'A mediator stands in the middle: the brand name would have to change the culture. It does not.'], ['Fast delivery makes customers happy, and happy customers tell friends. Happiness is …', 0, 'Happiness stands in the middle and carries the effect.', 'A moderator would only make the effect of fast delivery stronger or weaker. Here fast delivery makes happiness, and happiness makes people tell friends.']]).slice(0, 4);
      return { q: 'Look at the last short sentence in each line, just before the dots. Is the thing named there a mediator or a moderator?', parts: all.map(([label, a, why, no]) => ({ label, o: ['Mediator', 'Moderator'], a, no: { [1 - a]: no }, why })), hint: 'Mediator: X makes M, and M makes Y. Moderator: M makes the effect stronger or weaker.' }; }),
    cal('11-indirect', 'Indirect effect', clean((r, k) => {
      const a = r.step(0.25, 0.7, 0.01), b = r.step(0.25, 0.7, 0.01), c = r.step(0.05, 0.25, 0.01);
      if (k) { const I = +(a * b).toFixed(2); return { q: `The indirect effect of quality on loyalty through satisfaction is <b>${I}</b>. The path quality → satisfaction is <b>${a}</b>. How big is the path <b>satisfaction → loyalty</b>?`, label: 'Satisfaction → loyalty', dp: 3, sheet: [[['Indirect effect', I], ['Quality → satisfaction', a]], ['=B1/B2']], steps: [{ t: 'Divide the indirect effect by the path that you know', n: 'second path', x: `${I} / ${a}` }],
        verdict: (v, t) => `Check it: ${a} × ${t} gives the indirect effect ${I} again.`, mist: [[I * a, `You multiplied. The indirect effect is already the two paths multiplied: ${a} × ? = ${I}. So you must divide.`], [a / I, `You turned the fraction around. The indirect effect (${I}) goes on top.`], [I - a, `You took the path away. The two paths are multiplied and not added, so you must divide: ${I} ÷ ${a}.`]],
        hints: ['Indirect effect = first path × second path. You know the result and the first path.', `Indirect effect = ${I}. First path = ${a}. So ${a} × ? = ${I}.`] }; }
      return { q: `Quality → satisfaction: <b>${a}</b><br>Satisfaction → loyalty: <b>${b}</b><br>Quality → loyalty (direct): <b>${c}</b><br>How big is the <b>indirect effect</b>?`, label: 'Indirect effect', dp: 3, sheet: [[['Quality → satisfaction', a], ['Satisfaction → loyalty', b], ['Quality → loyalty', c]], ['=B1*B2']], steps: [{ t: 'Multiply the two paths on the way through satisfaction', x: `${a} * ${b}` }],
        verdict: (v, t) => `When quality goes up by one standard deviation, loyalty goes up by ${t} standard deviations <b>through satisfaction</b>. If this is more than luck, you see it with bootstrapping.`,
        mist: [[a + b, `You added the two paths. The two paths on the way must be <b>multiplied</b>: ${a} × ${b}.`], [a * b + c, `This is the total effect. For the indirect effect, leave out the direct path ${c}: only ${a} × ${b}.`], [a * b * c, `You multiplied all three. The direct path ${c} is not part of the way through satisfaction. Use only ${a} × ${b}.`],
          [c, `This is the direct effect. The indirect effect goes through satisfaction: ${a} × ${b}.`], [a + b + c, `You added all three paths. For the indirect effect, leave out ${c} and multiply the other two: ${a} × ${b}.`]],
        hints: ['The indirect effect is the way through the mediator.', `Way: ${a} (to satisfaction), then ${b} (to loyalty). The direct path ${c} is not part of it.`] }; }), { tasks: 1 }),
    cal('11-vaf', 'Share of the indirect effect', clean((r, k) => {
      const a = r.step(0.35, 0.7, 0.05), b = r.step(0.35, 0.7, 0.05), c = r.step(0.1, 0.3, 0.05);
      if (k) { const T = r.step(0.3, 0.6, 0.01), s = r.pick([15, 25, 30, 35, 40, 60, 65, 70, 75, 80]); return { q: `The total effect of quality on loyalty is <b>${T}</b>. <b>${s}%</b> of it goes through satisfaction. How big is the <b>indirect effect</b>?`, label: 'Indirect effect', dp: 3, sheet: [[['Total effect', T], ['Share through satisfaction in %', s]], ['=B1*B2/100']], steps: [{ t: 'Take this share of the total effect: total × percent ÷ 100', n: 'indirect effect', x: `${T} * ${s} / 100` }],
        verdict: (v, t) => `${t} goes through satisfaction. The rest, ${f3(T - v)}, is the direct effect.`, mist: [[T * (100 - s) / 100, `This is the <b>direct</b> effect, the other ${100 - s}%. The question asks for the part through satisfaction.`], [T * s, `You used ${s} and not ${s}%. Divide by 100 too.`], [T / s * 100, `You divided by the share. A part of ${T} must be smaller than ${T}: multiply by ${s} ÷ 100.`]],
        hints: ['The indirect effect is a part of the total effect.', `Total = ${T}. Share = ${s}% = ${s / 100}.`] }; }
      return { q: `Quality → satisfaction: <b>${a}</b><br>Satisfaction → loyalty: <b>${b}</b><br>Quality → loyalty (direct): <b>${c}</b><br>How many percent of the total effect of quality goes through satisfaction?`, label: 'Share in %', dp: 1, pct: true, sheet: [[['Quality → satisfaction', a], ['Satisfaction → loyalty', b], ['Quality → loyalty', c]], ['=B1*B2', '={1}+B3', '={1}/{2}*100']], steps: [{ t: 'Find the indirect effect', x: `${a} * ${b}` }, { t: 'Find the total effect: add the direct effect', x: `{1} + ${c}` }, { t: 'Divide indirect by total and multiply by 100', x: '{1} / {2} * 100' }],
        verdict: (v, t) => `${t} of the effect of quality on loyalty goes through satisfaction. The rest (${f1(100 - v)}%) goes directly.`,
        limits: [0, 100, 'Both ways are positive here, so the share must be between 0% and 100%. Your number is not possible.'],
        mist: [[a * b / c * 100, `You divided by the direct effect only. Divide by the <b>total</b> effect: ${a} × ${b} + ${c}.`], [c / (a * b + c) * 100, `This is the share of the direct effect. The question asks for the way through the mediator, so put the indirect effect on top: ${a} × ${b}.`],
          [a * b * 100, `This is only the indirect effect times 100. You must also divide it by the total effect: ${a} × ${b} + ${c}.`], [(a + b) / (a + b + c) * 100, `You added the two paths of the indirect effect. They must be <b>multiplied</b>: ${a} × ${b}.`], [a * b / (a * b + c), 'The division is right, but the question asks for percent. Multiply your number by 100.']],
        hints: ['You need the indirect effect and the total effect.', `Indirect = ${a} × ${b}. Direct = ${c}. Total = both together.`] }; }), { tasks: 1 }),
    read('11-type', 'Name the type of mediation', (r) => {
      // p is worked out from the effect and its standard error. All standard errors are about the same, as in one sample
      const n = r.shuffle(['Quality → Satisfaction → Loyalty', 'Service → Trust → Loyalty', 'Design → Satisfaction → Loyalty']), se = r.step(0.05, 0.065, 0.001), P2 = (b) => pOf(b / (se * r.step(0.9, 1.15, 0.01)));
      const draw = (ok, lo, hi) => { for (;;) { const b = r.step(lo, hi, 0.01), p = P2(b); if (ok ? p < 0.045 : p > 0.055 && p < 0.85) return [b, p]; } }, sig = () => draw(1, 0.11, 0.32), not = () => draw(0, 0.02, 0.1), minus1 = ([b, p]) => [-b, p];
      const rows = r.shuffle([[...sig(), ...sig(), 0], [...sig(), ...minus1(sig()), 1], [...sig(), ...not(), 2], [...not(), ...sig(), 3], [...not(), ...not(), 4]]).slice(0, 3);
      const W = ['Both are significant and have the same sign.', 'Both are significant, but one is plus and the other minus.', 'Only the indirect effect is significant. This is also called full mediation.', 'Only the direct effect is significant. So you found no mediation.', 'Both effects are not significant. So you found no effect.'];
      return { q: 'You tested three possible mediations. "Direct" is the arrow from the first construct straight to the last one. The level is 5%. Which type is each one?', one: 'The level is 5%. Which type of mediation is <b>{x}</b>?', table: table(['', 'Indirect', 'p (indirect)', 'Direct', 'p (direct)'], rows.map((x, i) => [n[i], f3(x[0]), P(x[1]), f3(x[2]), P(x[3])])), parts: rows.map((x, i) => ({ label: n[i], o: TYPES, a: x[4], no: typeNo(x), why: W[x[4]] })), hint: 'First: is the indirect effect significant? Then: is the direct one? If both are, compare the signs.' }; }),
    mc('11-full', 'The indirect effect is significant, the direct effect is not. What does it mean?', 'The effect goes only through the mediator', [
      ['There is no mediation in this model at all', 'The indirect effect <b>is</b> the way through the mediator. It is significant, so there is mediation.'],
      ['The mediator works against the direct effect', 'This would be competitive mediation. For this, both effects must be significant and have opposite signs. Here the direct effect is not significant.'],
      ['The effect is stronger for some people only', 'This would be moderation: a third thing makes the effect stronger or weaker. The indirect effect tells you about the way through the middle.']],
      'This is indirect-only mediation, also called full mediation.', 'Which way is open, and which is closed?'),
    mc('11-comp', 'The indirect effect is 0.22 and the direct effect is −0.18. Both are significant. What is this?', 'Competitive mediation', [
      ['Complementary mediation', 'For this, both effects must have the same sign. Here one is plus (0.22) and one is minus (−0.18).'],
      ['Indirect-only mediation', 'For this, the direct effect must <b>not</b> be significant. Here both effects are significant.'],
      ['No mediation at all', 'The indirect effect is significant, so there is mediation. The minus sign only tells you which type it is.']],
      'The two effects pull in opposite directions. In total they nearly cancel out: 0.22 − 0.18 = 0.04. So a small total effect can hide a lot.', 'Look at the signs.'),
    mc('11-sobel', 'How should you test an indirect effect in PLS-SEM?', 'With bootstrapping', [
      ['With the Sobel test', 'The Sobel test acts as if a × b follows a normal curve. It mostly does not, even when the data is normal. So the test often misses a real effect.'],
      ['With the Kaiser rule', 'The Kaiser rule tells you how many factors to keep in a factor analysis. It does not test an effect.'],
      ['With blindfolding', 'Blindfolding was used to get the old Q², a number about prediction. It does not test if an effect is significant.']],
      'Bootstrapping needs no normal curve. Then you look at whether zero is in the interval of a × b.', 'It is the same tool as for the paths.'),
    mc('11-multi', 'You think quality works through trust and through satisfaction. How do you test this?', 'Put both mediators in one model', [
      ['Make two models, one per mediator', 'Trust and satisfaction overlap. If you test them one by one, each takes credit for the work of the other. Put both in the same model.'],
      ['Test only the stronger mediator', 'Then you learn nothing about the second one. And the stronger one can take credit for work that the second one does.'],
      ['Add the two into one mediator', 'Trust and satisfaction are two different ideas. If you mix them, you cannot see which of the two carries the effect.']],
      'In one model you see the specific indirect effect of each and the total indirect effect.', 'What if the two mediators overlap?'),
    mc('11-modmean', 'The interaction term "satisfaction × switching costs" has a significant path of <b>+0.12</b> to loyalty. The path from satisfaction to loyalty is also positive. What does it mean?', 'Satisfaction matters more when switching costs are high', [
      ['Switching costs make customers 12% more satisfied', '+0.12 does not mean 12%, and it is not about how satisfied people are. It says how much the <b>effect</b> of satisfaction on loyalty changes when switching costs go up.'],
      ['Satisfaction leads to loyalty through switching costs', 'This would be a mediator, which stands in the middle. The × shows an interaction: switching costs change how strong the effect is.'],
      ['Satisfaction has no effect when costs are average', 'At average costs, the effect is the path from satisfaction to loyalty. The question says that this path is positive, so there is an effect. +0.12 says how it changes when costs go up.']],
      'A plus sign: when the moderator goes up, the effect of satisfaction on loyalty gets stronger.', 'Turn up the moderator. What happens to the effect?'),
    cal('11-simple', 'Effect at a high or low moderator', clean((r) => {
      const p = r.step(0.25, 0.55, 0.01), i = r.pick([-0.12, -0.09, -0.07, 0.08, 0.11, 0.14]), up = r.chance(0.5), s = up ? 1 : -1, I = i < 0 ? `(${i})` : i, todo = `${p} ${up ? '+' : '−'} ${String(I).replace('-', '−')}`;
      return { q: `Satisfaction → loyalty (simple effect): <b>${p}</b><br>Interaction with switching costs: <b>${String(i).replace('-', '−')}</b><br>How strong is the effect of satisfaction for customers with switching costs (the trouble to change to another firm) one standard deviation <b>${up ? 'above' : 'below'}</b> average?`, label: 'Effect of satisfaction', dp: 2, sheet: [[['Simple effect', p], ['Interaction', i]], [up ? '=B1+B2' : '=B1-B2']], steps: [{ t: `${up ? 'Add the interaction, because the moderator is above average' : 'Take away the interaction, because the moderator is below average'}`, x: `${p} ${up ? '+' : '-'} ${I}` }],
        verdict: (v, t) => `So for these customers the effect of satisfaction is ${v > p ? 'stronger' : 'weaker'} (${t}) than for customers with average switching costs (${f2(p)}).`,
        mist: [[p - s * i, up ? `You went the wrong way. Above average means that you <b>add</b> the interaction, with its own sign: ${todo}.` : `You went the wrong way. Below average means that you <b>take away</b> the interaction, with its own sign: ${todo}.`], [p * i, `You multiplied the two numbers. For one standard deviation you ${up ? 'add the interaction' : 'take the interaction away'}: ${todo}.`],
          [p, `This is the effect for <b>average</b> switching costs. The question asks for one standard deviation ${up ? 'above' : 'below'} average. So ${up ? 'add the interaction' : 'take the interaction away'} once: ${todo}.`], [p * (1 + s * i), `You used the interaction like a percentage of the effect. It is not a percentage. ${up ? 'Add it' : 'Take it away'} directly: ${todo}.`]],
        hints: ['The simple effect is true for an average moderator. The interaction says how much it changes per standard deviation.', `Simple effect = ${p}. Interaction = ${String(i).replace('-', '−')}. One standard deviation ${up ? 'above: add it' : 'below: take it away'}. ${i < 0 ? (up ? 'It is a minus number, so the effect gets smaller.' : 'It is a minus number, and taking away a minus number means adding. So the effect gets bigger.') : (up ? 'It is a plus number, so the effect gets bigger.' : 'It is a plus number, so the effect gets smaller.')}`] }; })),
    mc('11-simpleeff', 'A model has a moderator. How do you read the path from X to Y now?', 'As the effect when the moderator is average', [
      ['As the effect for all people in the sample', 'With a moderator, the effect is not the same for everybody. This path is only true for people with an average value of the moderator.'],
      ['As the effect when the moderator is highest', 'It is for the average, because the data is standardized (average = 0).'],
      ['As the effect that goes through the moderator', 'You mixed up two words. An effect goes through a <b>mediator</b>. A moderator only makes the effect stronger or weaker.']],
      'This is called the simple effect. For other values you add or take away the interaction.', 'After standardizing, what is the value 0?'),
    mc('11-twostage', 'Which way to build the interaction term is the best general choice?', 'The two-stage approach', [
      ['The product indicator way', 'It multiplies all the questions, and it does not work with formative constructs.'],
      ['The Fornell-Larcker way', 'Fornell-Larcker checks if two constructs are really different. You cannot build an interaction term with it.'],
      ['The mean replacement way', 'Mean replacement fills in missing answers with the average. You cannot build an interaction term with it.']],
      'It uses the scores of the constructs, works also with formative ones, and finds effects well.', 'Which one also works with formative constructs?'),
    mc('11-slopes', 'In the slope plot, the two lines are parallel. What does it mean?', 'There is no moderation', [
      ['There is strong moderation', 'With strong moderation, one line would be much steeper than the other. Parallel lines are equally steep.'],
      ['There is full mediation', 'A slope plot shows how a <b>moderator</b> changes an effect. It does not show mediation. For that you test the indirect effect.'],
      ['The sample is too small', 'You cannot see the size of the sample in this plot. The lines only show how strong the effect is for low and high values of the moderator.']],
      'Same slope = same effect for low and high values of the moderator.', 'Is the effect different for the two groups?'),
    mc('11-direct', 'What must you always add when you test a moderator?', 'An arrow from the moderator to the outcome', [
      ['An arrow from the outcome back to the moderator', 'You turned the arrow around. This makes a loop, and PLS-SEM does not allow loops. The arrow must start at the moderator.'],
      ['A second moderator that works against the first', 'One moderator is enough, you do not need a second one to balance it. But the moderator can also have its own effect on the outcome, and the model must show this.'],
      ['A question on the moderator with only two answers', 'A moderator can have many values, for example age or income. What is missing is an arrow, not a question.']],
      'Without this arrow, the interaction term also takes the direct effect of the moderator, and looks too strong.', 'What else could the moderator do by itself?'),
    mcg('11-modf2', 'f² of a moderator', (r) => {
      const [v, k] = r.pick([[r.step(0.006, 0.009, 0.001), 0], [r.step(0.011, 0.018, 0.001), 1], [r.step(0.027, 0.048, 0.001), 2]]), N = ['Small', 'Medium', 'Large'], L = [0.005, 0.01, 0.025];
      return { q: `The interaction term "satisfaction × price" has <b>f² = ${v}</b> for loyalty. Use the special guide for moderation. What size is it?`, right: N[k], wrong: [...N.map((x, i) => [x, i > k ? `"${x}" starts at ${L[i]}, and ${v} is below this. Look carefully at the zeros after the point.` : `"${x}" ends at ${L[i + 1]}, and ${v} is above this.${k === 2 ? ' Maybe you used the normal guide, where the limits are much higher.' : ''}`]).filter((_, i) => i !== k),
        ['No effect, below 0.02', v < 0.02 ? `You used the normal guide, where an effect starts at 0.02. For moderation it starts at 0.005, and ${v} is above this.` : `${v} is above 0.02, not below. And 0.02 is from the normal guide. For moderation an effect starts at 0.005.`]], why: `${v} is ${['from 0.005 but below 0.01', 'from 0.01 but below 0.025', '0.025 or more'][k]}. For moderation: 0.005 small, 0.01 medium, 0.025 large. These effects are normally tiny.`, hint: 'For moderation, small starts at 0.005, medium at 0.01 and large at 0.025.' }; }),
    order('11-steps', 'Test a mediation', 'Put the steps in the right order.', ['Explain the mediator with theory', 'Check the measurement models', 'Bootstrap the indirect effect', 'Look at the direct effect', 'Name the type of mediation'], 'Without good measures you cannot trust the test. And you need both effects to name the type.', 'Theory comes first. The indirect effect comes before the direct one.', [
      [0, 1, 'Theory comes first. You need a good reason why this construct stands in the middle, before you look at any numbers.'],
      [1, 2, 'Check the measurement models before you test an effect. If the questions are bad, you cannot trust the test.'],
      [2, 3, 'Test the indirect effect before the direct one. The indirect effect tells you if there is mediation at all. The direct effect then tells you which type.'],
      [3, 4, 'Name the type at the end. You can do this only when you know both effects, the indirect and the direct one.']]),
    read('11-modtable', 'Read a moderation table', (r) => {
      // p and f² come from the path, its standard error and the number of people, so all the numbers fit together
      const N = r.pick([300, 400, 600]), se = Math.sqrt(0.55 / N), line = (b) => { const t = b / (se * r.step(1, 1.15, 0.01)); return [b, pOf(t), t * t / (N - 4)]; };
      const s = r.chance(0.5) ? 1 : -1, sg = r.chance(0.65), draw = (ok, lo, hi, w = 1) => { for (;;) { const x = line(w * r.step(lo, hi, 0.01)); if (ok ? x[1] < 0.045 : x[1] > 0.056 && x[1] < 0.8) return x; } };
      const b = draw(1, 0.28, 0.48), own = r.chance(0.5) ? draw(1, 0.09, 0.24) : draw(0, 0.02, 0.09), i = sg ? draw(1, 0.08, 0.16, s) : draw(0, 0.02, 0.09, s), rows = [b, own, i];
      const f = f3(i[2]), lv = +f < 0.005 ? 0 : +f < 0.01 ? 1 : +f < 0.025 ? 2 : 3, L = ['below 0.005', 'from 0.005, but below 0.01', 'from 0.01, but below 0.025', '0.025 or more'], I = i[0] < 0 ? `(${m1(f2(i[0]))})` : f2(i[0]);
      const up = b[0] + i[0], all = [[up, ''], [b[0] - i[0], `This is for one standard deviation <b>below</b> average. Above average you add the interaction: ${f2(b[0])} + ${I}.`], [b[0], `${f2(b[0])} is the effect for <b>average</b> switching costs. For one standard deviation above, add the interaction: ${f2(b[0])} + ${I}.`]].sort((x, y) => x[0] - y[0]), a = all.findIndex((x) => !x[1]);
      const which = i[0] > 0 ? 0 : 1, H = ['High switching costs', 'Low switching costs', 'No clear difference'];
      return { q: `You asked ${N} customers. Switching costs = the trouble to change to another firm. The level is 5%. For the f² of an interaction, small starts at 0.005, medium at 0.01 and large at 0.025. What does this table tell you?`,
        table: table(['Arrow to loyalty', 'Path', 'p-value', 'f²'], ['Satisfaction', 'Switching costs', 'Satisfaction × switching costs'].map((x, k) => [x, f3(rows[k][0]), P(rows[k][1]), f3(rows[k][2])])), parts: [
          { label: 'For which customers does satisfaction matter more?', o: H, a: sg ? which : 2,
            no: sg ? { [1 - which]: `You turned it around. The interaction is ${i[0] > 0 ? 'plus, so the effect of satisfaction gets stronger' : 'minus, so the effect of satisfaction gets weaker'} when switching costs go up.`, 2: `Look at the last line: p ${eq(i[1])}. This is below 0.05, so the difference is more than luck.` }
              : Object.fromEntries([0, 1].map((k) => [k, `Look at p first. In the last line p ${eq(i[1])}. This is above 0.05, so the difference can be luck.`])),
            why: sg ? `The interaction is significant (p ${eq(i[1])}) and ${i[0] > 0 ? 'plus: when switching costs go up, the effect gets stronger' : 'minus: when switching costs go up, the effect gets weaker'}.` : `The interaction is not significant (p ${eq(i[1])}). So you found no moderation. A small one may still exist, but this data does not show it.` },
          { label: 'How strong is the effect of satisfaction in this table for customers one standard deviation above average in switching costs?', o: all.map((x) => m1(f2(x[0]))), a, no: Object.fromEntries(all.map((x, k) => [k, x[1]]).filter((x) => x[1])), why: `Simple effect plus interaction: ${f2(b[0])} + ${I} = ${f2(up)}.${sg ? '' : ' But the interaction is not significant, so be careful with this number.'}` },
          { label: 'How big is the f² of the interaction?', o: ['Below small', 'Small', 'Medium', 'Large'], a: lv, no: Object.fromEntries(['Below small', 'Small', 'Medium', 'Large'].map((x, k) => [k, `"${x}" is ${L[k]}. The f² in the last line is ${f}.`]).filter(([k]) => k !== lv)), why: `${f} is ${L[lv]}.` },
          { label: 'Do switching costs also change loyalty by themselves?', o: ['Yes', 'Not shown'], a: own[1] < 0.05 ? 0 : 1, no: own[1] < 0.05 ? { 1: `Look at the line "Switching costs". Its p ${eq(own[1])}, and this is below 0.05.` } : { 0: `Look at the line "Switching costs", not at the interaction. Its p ${eq(own[1])}, and this is above 0.05.` },
            why: own[1] < 0.05 ? `The direct arrow of switching costs is significant (p ${eq(own[1])}). This is an effect of its own. It is not the moderation.` : `The direct arrow of switching costs is not significant (p ${eq(own[1])}). You leave it in the model, so that the interaction stays clean.` }],
        hint: 'The moderation is in the last line, the one with ×. Look at its p first, then at its sign.' }; }),
  ],
  cards: [
    ['Mediator or moderator: which one is the volume button?', 'Moderator. The mediator is the messenger in the middle.'],
    ['Indirect effect', 'a × b (multiply the two paths)'],
    ['Indirect and direct significant, same sign', 'Complementary mediation (partial)'],
    ['Indirect and direct significant, opposite signs', 'Competitive mediation (partial)'],
    ['Only the indirect effect is significant', 'Indirect-only mediation (full)'],
    ['f² for moderation: small, medium, large', '<b>0.005, 0.01, 0.025</b>', 1],
    ['Which test for the indirect effect?', 'Bootstrapping, not Sobel.'],
  ],
};
