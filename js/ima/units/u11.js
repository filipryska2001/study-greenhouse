// Unit 11: mediation and moderation
import { mc, mcg, cal, read, order, table, f3 } from '../kit.js';
import { pathModel, slopes } from '../figs.js';

const TYPES = ['Complementary', 'Competitive', 'Indirect-only', 'Direct-only', 'No effect'];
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
      <p>Test the indirect effect with <b>bootstrapping</b>. The old <b>Sobel test</b> needs normal data, but a × b is mostly not normal. It is also weak: it often misses an effect that is really there. So do not use it.</p>` },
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
      <li>Is the interaction path significant? If not, there is no moderation.</li>
      <li>Draw the lines (<b>slope plot</b>). Different slopes = moderation. Parallel lines = no moderation.</li>
      <li>f² for moderation is normally tiny. So the limits are lower than the normal ones in unit 10: small from 0.005, medium from 0.01, large from 0.025.</li></ul>` },
  ],
  items: [
    read('11-which', 'Mediator or moderator?', (r) => {
      const all = r.shuffle([['Good service makes people trust the firm, and trust makes them buy again. Trust is …', 0, 'Trust stands in the middle and carries the effect.'], ['Ads work better for young people than for old people. Age is …', 1, 'Age changes how strong the effect is.'], ['Training gives new skills, and skills lead to more export. Skills are …', 0, 'Skills stand in the middle.'], ['A low price helps more when people have little money. Income is …', 1, 'Income makes the effect stronger or weaker.'], ['Culture changes how much a brand name matters. Culture is …', 1, 'Culture is the volume button for the effect.'], ['Fast delivery makes customers happy, and happy customers tell friends. Happiness is …', 0, 'Happiness carries the effect further.']]).slice(0, 4);
      return { q: 'Look at the last short sentence in each line, just before the dots. Is the thing named there a mediator or a moderator?', parts: all.map(([label, a, why]) => ({ label, o: ['Mediator', 'Moderator'], a, why })), hint: 'Mediator: X makes M, and M makes Y. Moderator: M makes the effect stronger or weaker.' }; }),
    cal('11-indirect', 'Indirect effect', (r) => {
      const a = r.step(0.25, 0.7, 0.01), b = r.step(0.25, 0.7, 0.01), c = r.step(0.05, 0.25, 0.01);
      return { q: `Quality → satisfaction: <b>${a}</b><br>Satisfaction → loyalty: <b>${b}</b><br>Quality → loyalty (direct): <b>${c}</b><br>How big is the <b>indirect effect</b>?`, label: 'Indirect effect', dp: 3, steps: [{ t: 'Multiply the two paths on the way through satisfaction. The result tells how much loyalty changes (in standard deviations) through satisfaction, when quality goes up by one standard deviation', x: `${a} * ${b}` }],
        mist: [[a + b, 'You added. The two paths on the way are <b>multiplied</b>.'], [a * b + c, 'This is the total effect. For the indirect effect, leave out the direct path.'], [a * b * c, 'The direct path does not belong to the indirect way.']],
        hints: ['The indirect effect is the way through the mediator.', `Way: ${a} (to satisfaction), then ${b} (to loyalty). The direct path ${c} is not part of it.`] }; }),
    cal('11-vaf', 'Share of the indirect effect', (r) => {
      const a = r.step(0.35, 0.7, 0.05), b = r.step(0.35, 0.7, 0.05), c = r.step(0.1, 0.3, 0.05);
      return { q: `The path to the mediator is <b>${a}</b>, from the mediator to the outcome <b>${b}</b>, and the direct effect is <b>${c}</b>. How many percent of the total effect goes through the mediator?`, label: 'Share in %', dp: 1, pct: true, steps: [{ t: 'Find the indirect effect', x: `${a} * ${b}` }, { t: 'Find the total effect: add the direct effect', x: `{1} + ${c}` }, { t: 'Divide indirect by total and multiply by 100. The result is the part of the effect that goes through the mediator. The rest is direct', x: '{1} / {2} * 100' }],
        mist: [[a * b / c * 100, 'You divided by the direct effect. Divide by the <b>total</b> effect.'], [c / (a * b + c) * 100, 'This is the share of the direct effect.']],
        hints: ['You need the indirect effect and the total effect.', `Indirect = ${a} × ${b}. Direct = ${c}. Total = both together.`] }; }),
    read('11-type', 'Name the type of mediation', (r) => {
      const n = (r.shuffle([1, 2, 3, 4, 5]), ['Model A', 'Model B', 'Model C']), rows = r.shuffle([[0.24, 0.001, 0.19, 0.012, 0], [0.21, 0.004, -0.17, 0.021, 1], [0.28, 0.001, 0.04, 0.52, 2], [0.03, 0.44, 0.31, 0.001, 3], [0.02, 0.61, 0.05, 0.48, 4]]).slice(0, 3);
      const W = ['Both are significant and have the same sign.', 'Both are significant, but one is plus and the other minus.', 'Only the indirect effect is significant. This is also called full mediation.', 'Only the direct effect is significant. So there is no mediation.', 'Nothing is significant.'];
      return { q: 'The level is 5%. Which type is each model?', table: table(['', 'Indirect', 'p (indirect)', 'Direct', 'p (direct)'], rows.map((x, i) => [n[i], f3(x[0]), f3(x[1]), f3(x[2]), f3(x[3])])), parts: rows.map((x, i) => ({ label: n[i], o: TYPES, a: x[4], why: W[x[4]] })), hint: 'First: is the indirect effect significant? Then: is the direct one? If both are, compare the signs.' }; }),
    mc('11-full', 'The indirect effect is significant, the direct effect is not. What does it mean?', 'The effect goes only through the mediator', [
      ['There is no mediation in this model at all', 'The indirect effect is significant, so there is mediation.'],
      ['The mediator works against the direct effect', 'This would be competitive mediation, where both are significant.'],
      ['The effect is stronger for some people only', 'This would be moderation.']],
      'This is indirect-only mediation, also called full mediation.', 'Which way is open, and which is closed?'),
    mc('11-comp', 'The indirect effect is 0.22 and the direct effect is −0.18. Both are significant. What is this?', 'Competitive mediation', [
      ['Complementary mediation', 'For this, both must have the same sign.'],
      ['Indirect-only mediation', 'The direct effect is significant too.'],
      ['No mediation at all', 'The indirect effect is significant, so there is mediation.']],
      'The two effects pull in opposite directions. In total they nearly cancel out: 0.22 − 0.18 = 0.04. So a small total effect can hide a lot.', 'Look at the signs.'),
    mc('11-sobel', 'How should you test an indirect effect in PLS-SEM?', 'With bootstrapping', [
      ['With the Sobel test', 'It needs normal data, but a product of two paths is not normal. It is also weak.'],
      ['With the Kaiser rule', 'This is for the number of factors.'],
      ['With blindfolding', 'This was used for the old Q².']],
      'Bootstrapping needs no normal data. Then you look at whether zero is in the interval of a × b.', 'It is the same tool as for the paths.'),
    mc('11-multi', 'You think quality works through trust and through satisfaction. How do you test this?', 'Put both mediators in one model', [
      ['Make two models, one per mediator', 'Trust and satisfaction overlap. One by one, each takes credit for the other.'],
      ['Test only the stronger mediator', 'Then you do not learn anything about the second.'],
      ['Add the two into one mediator', 'They are two different ideas.']],
      'In one model you see the specific indirect effect of each and the total indirect effect.', 'What if the two mediators overlap?'),
    mc('11-modmean', 'The interaction term "satisfaction × switching costs" has a significant path of <b>+0.12</b> to loyalty. The path from satisfaction to loyalty is also positive. What does it mean?', 'Satisfaction matters more when switching costs are high', [
      ['Switching costs make customers 12% more satisfied', 'The path is about the <b>effect</b> on loyalty, not on satisfaction.'],
      ['Satisfaction leads to loyalty through switching costs', 'This would be a mediator.'],
      ['Satisfaction has no effect when costs are average', 'At average costs you see the simple effect.']],
      'A plus sign: when the moderator goes up, the effect of satisfaction on loyalty gets stronger.', 'Turn up the moderator. What happens to the effect?'),
    cal('11-simple', 'Effect at a high or low moderator', (r) => {
      const p = r.step(0.25, 0.55, 0.01), i = r.pick([-0.12, -0.09, -0.07, 0.08, 0.11, 0.14]), up = r.chance(0.5), s = up ? 1 : -1, I = i < 0 ? `(${i})` : i;
      return { q: `Satisfaction → loyalty (simple effect): <b>${p}</b><br>Interaction with switching costs: <b>${String(i).replace('-', '−')}</b><br>How strong is the effect of satisfaction for customers with switching costs one standard deviation <b>${up ? 'above' : 'below'}</b> average?`, label: 'Effect of satisfaction', dp: 2, steps: [{ t: `${up ? 'Add the interaction, because the moderator is above average' : 'Take away the interaction, because the moderator is below average'}`, x: `${p} ${up ? '+' : '-'} ${I}` }],
        mist: [[p - s * i, up ? 'You went the wrong way. Above average means: add the interaction (with its sign).' : 'You went the wrong way. Below average means: take away the interaction (watch its sign).'], [p * i, 'You multiplied. For one standard deviation you add or take away the interaction.'], [p, 'This is the effect for average switching costs.']],
        hints: ['The simple effect is true for an average moderator. The interaction says how much it changes per standard deviation.', `Simple effect = ${p}. Interaction = ${String(i).replace('-', '−')}. One standard deviation ${up ? 'above: add it' : 'below: take it away'}. ${i < 0 ? (up ? 'It is a minus number, so the effect gets smaller.' : 'It is a minus number, and taking away a minus number means adding. So the effect gets bigger.') : (up ? 'It is a plus number, so the effect gets bigger.' : 'It is a plus number, so the effect gets smaller.')}`] }; }),
    mc('11-simpleeff', 'A model has a moderator. How do you read the path from X to Y now?', 'As the effect when the moderator is average', [
      ['As the effect for all people in the sample', 'With a moderator, the effect is not the same for everybody.'],
      ['As the effect when the moderator is highest', 'It is for the average, because the data is standardized (average = 0).'],
      ['As the effect that goes through the moderator', 'Effects go through a <b>mediator</b>, not a moderator.']],
      'This is called the simple effect. For other values you add or take away the interaction.', 'After standardizing, what is the value 0?'),
    mc('11-twostage', 'Which way to build the interaction term is the best general choice?', 'The two-stage approach', [
      ['The product indicator way', 'It multiplies all the questions, and it does not work with formative constructs.'],
      ['The Fornell-Larcker way', 'This is a check for discriminant validity.'],
      ['The mean replacement way', 'This is for missing answers.']],
      'It uses the scores of the constructs, works also with formative ones, and finds effects well.', 'Which one also works with formative constructs?'),
    mc('11-slopes', 'In the slope plot, the two lines are parallel. What does it mean?', 'There is no moderation', [
      ['There is strong moderation', 'Then the lines would have different slopes.'],
      ['There is full mediation', 'A slope plot does not show mediation.'],
      ['The sample is too small', 'You cannot see this in the plot.']],
      'Same slope = same effect for low and high values of the moderator.', 'Is the effect different for the two groups?'),
    mc('11-direct', 'What must you always add when you test a moderator?', 'An arrow from the moderator to the outcome', [
      ['An arrow from the outcome back to the moderator', 'This makes a loop. PLS-SEM does not allow loops.'],
      ['A second moderator that works against the first', 'There is no such rule.'],
      ['A question on the moderator with only two answers', 'A moderator can have many values.']],
      'Without this arrow, the interaction term also takes the direct effect of the moderator, and looks too strong.', 'What else could the moderator do by itself?'),
    mcg('11-modf2', 'f² of a moderator', (r) => {
      const [v, k] = r.pick([[0.007, 0], [0.013, 1], [0.031, 2], [0.028, 2]]), N = ['Small', 'Medium', 'Large'];
      return { q: `The interaction term has <b>f² = ${v}</b>. Use the special guide for moderation. What size is it?`, right: N[k], wrong: [...N.filter((_, i) => i !== k).map((x) => [x, `Look at the limits: 0.005, 0.01 and 0.025.`]), ['No effect, below 0.02', 'You used the normal guide (0.02). For moderation the limits are much lower.']], why: 'For moderation: 0.005 small, 0.01 medium, 0.025 large. These effects are normally tiny.', hint: 'For moderation, small starts at 0.005, medium at 0.01 and large at 0.025.' }; }),
    order('11-steps', 'Test a mediation', 'Put the steps in the right order.', ['Explain the mediator with theory', 'Check the measurement models', 'Bootstrap the indirect effect', 'Look at the direct effect', 'Name the type of mediation'], 'Without good measures you cannot trust the test. And you need both effects to name the type.', 'Theory comes first. The indirect effect comes before the direct one.'),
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
