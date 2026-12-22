// Unit 7: PLS-SEM basics
import { mc, mcg, cal, read, order } from '../kit.js';
import { pathModel, measureFig } from '../figs.js';

const CASE = { q: [70, 50, 'Quality'], s: [70, 170, 'Service'], t: [280, 110, 'Satisfaction'], l: [490, 110, 'Loyalty'] };
const ARR = [['q', 't'], ['s', 't'], ['t', 'l']];

export default {
  n: 7, id: 'pls', title: 'PLS-SEM: the basics', blurb: 'What a path model is, how to read one, and when to use PLS-SEM.',
  lesson: [
    { t: 'Many links in one model', c: '7-why', h: `
      <p>A regression has one outcome. Real life is a chain: quality makes people satisfied, and satisfied people become loyal. <b>Structural equation modeling (SEM)</b> tests such a chain in <b>one</b> model.</p>
      ${pathModel(CASE, ARR, { cap: 'The path model of Solsikke Bikes. Each circle is a construct. Each arrow is a hypothesis.', label: 'Quality and Service point to Satisfaction, and Satisfaction points to Loyalty' })}
      <p>In the results, every arrow gets a number. It is called the <b>path coefficient</b>, or just the <b>path</b>. It shows how strong the link is, normally between −1 and 1. Close to 0 = weak, 0.50 = strong. A minus means: when one goes up, the other goes down.</p>
      <p>SEM can also work with things you cannot see directly (constructs), and it takes into account that survey answers are never perfect.</p>
      <p><b>PLS-SEM</b> is one kind of SEM. PLS stands for <i>partial least squares</i>. Its goal is to explain as much as possible of the outcomes (a high R²).</p>` },
    { t: 'Read the picture', c: '7-endo', h: `
      <ul><li><b>Circle</b> = construct (hidden thing). <b>Box</b> = indicator (survey question).</li>
      <li><b>Exogenous</b> construct: no arrow points at it. It only explains others. Here: quality and service.</li>
      <li><b>Endogenous</b> construct: at least one arrow points at it. The model explains it. Here: satisfaction and loyalty.</li></ul>
      <p>Satisfaction is in the middle: it is explained by others <b>and</b> explains loyalty.</p>
      <p>The model has two parts:</p>
      <ul><li><b>Structural model</b> (inner model): the arrows between the circles.</li>
      <li><b>Measurement model</b> (outer model): the links between a circle and its boxes.</li></ul>
      <p>In PLS-SEM the arrows between the circles may not form a loop.</p>` },
    { t: 'Reflective or formative?', c: '7-reflective', h: `
      <p>There are two ways to measure a construct. This is one of the most important ideas in the course.</p>
      ${measureFig()}
      <ul><li><b>Reflective</b>: the construct <b>causes</b> the answers. If somebody is satisfied, all three answers go up. The questions can replace each other.</li>
      <li><b>Formative</b>: the parts <b>build</b> the construct. Fast delivery does not mean that the staff are kind. If you drop one part, you lose a piece of the meaning.</li></ul>
      <div class="imaex"><b>Test yourself:</b> if one goes up, must the others go up too? Yes = reflective. No = formative.<br><b>Another example:</b> being drunk. Reflective: "I walk strangely", "I speak unclearly". Formative: number of beers, number of wines.</div>
      <p><b>How many questions?</b> For facts (age, sales) one question is enough. For feelings, use several. Then you can check if the answers agree with each other, so if the measure is reliable. With only one question there is nothing to compare.</p>` },
    { t: 'PLS-SEM or CB-SEM?', c: '7-cbsem', h: `
      <p>The other kind of SEM is <b>CB-SEM</b> (covariance-based), known from the programs AMOS and LISREL. A <b>covariance</b> is like a correlation: it shows how two questions move together. CB-SEM tries to copy the table of all these covariances as well as possible. If your theory can copy the real table, the theory fits the data.</p>
      <div class="imatw"><table class="data imat"><tr><th>Use PLS-SEM when</th><th>Use CB-SEM when</th></tr>
      <tr><td>You want to predict and find the key drivers</td><td>You want to test or confirm a theory</td></tr>
      <tr><td>The model has formative constructs</td><td>You need a test of the fit of the whole model</td></tr>
      <tr><td>The model is big, or data is not normal</td><td>Error terms are allowed to be linked</td></tr>
      <tr><td>You need the scores of the constructs later</td><td>The model has loops</td></tr></table></div>
      <p>"I have few people" is <b>not</b> a good reason alone. PLS-SEM can run with small samples, but a small sample is still a weak sample.</p>
      <p>Three words from the table:</p>
      <ul><li><b>Fit of the whole model</b> (global fit): how close the table from your model is to the table from the real data.</li>
      <li><b>Error term</b>: the part of an answer that the model cannot explain, like the residual in unit 5. Two error terms are <b>linked</b> if they go up and down together, for example because two questions use nearly the same words.</li>
      <li><b>Score</b>: one number per person for each construct, made from the answers of this person. You can use it later like a normal column of data.</li></ul>` },
    { t: 'How many people do you need?', c: '7-tenrule', h: `
      <p>The old <b>10-times rule</b>: take the construct with the <b>most arrows</b> pointing at it, and multiply by 10. Three arrows: 30 people. In a formative construct the arrows from the questions point at it too, so look also at the number of its questions. In a reflective construct these arrows go out, so they do not count. The rule is easy, but the book calls it only a rough guide. It often gives too few people.</p>
      <p>Better is the <b>inverse square root method</b>. You ask: what is the smallest path that I want to be able to find? For a 5% level and 80% power (you find a real path in 8 of 10 studies):</p>
      <p><b>n &gt; (2.486 ÷ smallest path)²</b></p>
      <p>You do not calculate 2.486. It is a fixed number that belongs to 5% and 80%. Another level has another number.</p>
      <div class="imaex">Smallest path 0.20: 2.486 ÷ 0.20 = 12.43. Squared: 154.5. So you need 155 people.</div>
      <p>Small effects need many people. For a path of 0.10 you need more than 600.</p>` },
    { t: 'What the computer does', c: '7-order', h: `
      <p>In the program (SmartPLS or R) you draw the model and press start. The PLS algorithm first makes a score for each construct from its own questions. Then it looks at the constructs next to it and makes the scores better. It repeats these two steps until the numbers almost stop changing. This is called <b>convergence</b>. It must happen before the limit of <b>300 rounds</b>.</p>
      <p>Then you check the results <b>in this order</b>:</p>
      <ol><li>The <b>measurement</b> model: do my questions measure well?</li><li>The <b>structural</b> model: what do the arrows say?</li></ol>
      <p>If the ruler is broken, you do not use what you measured. So never look at the arrows first. Extra questions come after these two steps. One example is <b>mediation</b>: an effect that goes through a construct in the middle (unit 11).</p>
      <p><b>The whole way:</b> draw the arrows from your theory, choose how to measure each construct, collect and check the data, run the algorithm, check the measurement, check the arrows, draw your conclusions.</p>` },
  ],
  items: [
    mc('7-why', 'What can SEM do that one normal regression cannot?', 'Test a whole chain of links at once', [
      ['Calculate a p-value for a predictor', 'A regression can do this too.'],
      ['Work with more than one predictor', 'A multiple regression can do this too.'],
      ['Explain the differences in an outcome', 'A regression does this too, with R².']],
      'A regression has one outcome. In SEM, satisfaction can be an outcome and a predictor in the same model.', 'How many outcomes does a regression have?'),
    mc('7-goal', 'What is the goal of PLS-SEM?', 'Explain as much of the outcomes as possible', [
      ['Copy the covariance table as well as possible', 'This is the goal of CB-SEM.'],
      ['Put customers into groups that are alike', 'This is the goal of cluster analysis.'],
      ['Show that the null hypothesis is really true', 'You can never prove H0.']],
      'It makes the unexplained part of the outcomes as small as possible. So it gives a high R² and is good for prediction.', 'Think of R².'),
    mcg('7-endo', 'Find the endogenous constructs', (r) => {
      const [a, b, c, d] = r.pick([['Quality', 'Service', 'Satisfaction', 'Loyalty'], ['Price', 'Design', 'Trust', 'Buying'], ['Training', 'Contacts', 'Skill', 'Export']]);
      return { q: 'Which constructs are <b>endogenous</b>?', fig: pathModel({ q: [70, 50, a], s: [70, 170, b], t: [280, 110, c], l: [490, 110, d] }, ARR), right: `${c} and ${d}`, wrong: [[`${a} and ${b}`, 'No arrow points at them. They are exogenous.'], [`Only ${d}`, `${c} also has arrows pointing at it.`], [`Only ${c}`, `${d} also has an arrow pointing at it.`]],
        why: 'Endogenous = at least one arrow points at it. The model explains it.', hint: 'Look for circles with an arrow pointing <b>at</b> them.' }; }),
    mc('7-inner', 'What is the structural (inner) model?', 'The arrows between the constructs', [
      ['The links from constructs to questions', 'This is the measurement model (outer model).'],
      ['The list of all people in the sample', 'This has nothing to do with the model.'],
      ['The setting of the computer program', 'The model is your theory, not a setting.']],
      'Structural model = between the circles. Measurement model = between a circle and its boxes.', 'Inner = between the circles.'),
    mc('7-reflective', 'The construct "joy" is measured with: "I smile when I ride", "Riding makes me happy", "I look forward to riding". Which kind of measure is this?', 'Reflective', [
      ['Formative', 'In a formative measure the parts are different things that build the construct. Here all three say nearly the same.'],
      ['Nominal', 'This is a scale type.'],
      ['Exogenous', 'This tells if arrows between constructs point at it.']],
      'If joy goes up, all three answers go up. The questions can replace each other. So the construct causes the answers.', 'If joy goes up, do all three answers go up?'),
    read('7-refform', 'Reflective or formative?', (r) => {
      const all = r.shuffle([['Satisfaction: "I am happy with it", "It was a good choice"', 0, 'Both answers go up together, because satisfaction causes them.'], ['Service: fast delivery, easy returns, kind staff', 1, 'Three different parts that build service. One can be good and another bad.'], ['Stress in life: lost a job, moved house, got divorced', 1, 'These events build stress. They do not have to happen together.'], ['Trust: "They keep promises", "I can rely on them"', 0, 'Trust causes both answers. They say nearly the same.'], ['Marketing: ads, prices, shops, products', 1, 'Four different parts that build the marketing of a firm.'], ['Wish to buy again: "I will buy again", "I plan to stay"', 0, 'The wish causes both answers.']]).slice(0, 4);
      return { q: 'Is the construct measured in a reflective or a formative way?', parts: all.map(([label, a, why]) => ({ label, o: ['Reflective', 'Formative'], a, why })), hint: 'If one goes up, must the others go up too? Yes = reflective. No = formative.' }; }),
    mc('7-arrows', 'In a path model the arrows go <b>from the questions to the construct</b>. What does it mean?', 'The measure is formative', [
      ['The measure is reflective', 'In a reflective measure, the arrows go from the construct to the questions.'],
      ['The construct is the outcome', 'Outcome or not depends on the arrows between the constructs.'],
      ['The model contains a mistake', 'This is allowed. It is one of the two ways to measure.']],
      'The questions <b>form</b> the construct. So the arrows go in.', 'The questions form it.'),
    mc('7-dropform', 'Why is it risky to drop a question from a <b>formative</b> construct?', 'You lose a part of its meaning', [
      ['The sample gets smaller', 'No person is removed when you drop a question.'],
      ['The alpha gets too high', "Cronbach's alpha is not used for formative measures."],
      ['The other questions change', 'The answers of people stay the same.']],
      'Each question is a different piece. In a reflective construct, questions can replace each other. Here they cannot.', 'Think of service without "kind staff".'),
    read('7-cbsem', 'PLS-SEM or CB-SEM?', (r) => {
      const all = r.shuffle([['You want to find the key drivers of loyalty and predict it', 0, 'Prediction and key drivers: PLS-SEM.'], ['You want to confirm a well-known theory with a test of the whole model fit', 1, 'Confirming a theory with a global fit test: CB-SEM.'], ['Your model has several formative constructs', 0, 'PLS-SEM handles formative constructs easily.'], ['Your model has a loop: A to B to C and back to A', 1, 'PLS-SEM does not allow loops.'], ['You want to use the scores of the constructs in a later analysis', 0, 'PLS-SEM gives you a score for every person.'], ['You need to let error terms be linked with each other', 1, 'Only CB-SEM can do this.']]).slice(0, 4);
      return { q: 'Which method fits better?', parts: all.map(([label, a, why]) => ({ label, o: ['PLS-SEM', 'CB-SEM'], a, why })), hint: 'PLS-SEM: predict, drivers, formative, scores. CB-SEM: confirm a theory, test the fit of the whole model, loops, linked error terms.' }; }),
    mc('7-badreason', 'Which reason alone is <b>not</b> a good reason to choose PLS-SEM?', 'I only got a few answers', [
      ['My model has formative constructs', 'This is a good reason.'],
      ['I want to predict the outcome', 'This is a good reason. PLS-SEM is made for it.'],
      ['I need the construct scores later', 'This is a good reason, because PLS-SEM gives a score for every person.']],
      'PLS-SEM can run with few people, but it cannot make a weak sample strong. You still need enough people to find your effects.', 'Which one sounds like an excuse?'),
    mcg('7-tenrule', '10-times rule', (r) => {
      const [a, b, c] = r.shuffle([2, 4, 6, 3, 5, 7]).slice(0, 3), m = Math.max(a, b, c), sum = a + b + c;
      return { q: `In your model, <b>${a}</b> arrows point at satisfaction, <b>${b}</b> at trust and <b>${c}</b> at loyalty. All constructs are reflective, so the arrows between a construct and its questions do not count. How many people does the 10-times rule ask for?`, right: `${m * 10}`, wrong: [[`${sum * 10}`, 'You used all the arrows. Only the construct with the <b>most</b> arrows counts.'], [`${m}`, 'You forgot to multiply by 10.'], [`${Math.min(a, b, c) * 10}`, 'This is the construct with the fewest arrows. Use the one with the most.']],
        why: `The most arrows at one construct: ${m}. Times 10 = ${m * 10}. Remember that this is only a rough guide.`, hint: 'Find the construct with the most arrows pointing at it.' }; }),
    cal('7-inverse', 'Inverse square root method', (r) => {
      const p = r.pick([0.12, 0.15, 0.18, 0.2, 0.22, 0.25, 0.3]);
      return { q: `The smallest path you want to find is <b>${p}</b>. You use a 5% level and 80% power, so the constant is <b>2.486</b>. How many people do you need at least?`, label: 'Number of people', dp: 0, up: true, steps: [{ t: 'Divide the constant by the smallest path', x: `2.486 / ${p}` }, { t: 'Square it and round up to a whole person. With fewer people you could easily miss a path of this size', x: '{1}^2' }],
        mist: [[Math.ceil(2.486 / p), 'You forgot to square. Square the number, then round up.'], [Math.ceil((2.486 * p) ** 2), 'You multiplied. Divide 2.486 by the path.'], [Math.ceil(2.486 / p / p), 'You squared only the path. Divide first, then square the whole result.']],
        hints: ['Small paths are hard to see, so they need more people. The path is therefore at the bottom of the fraction.', `Constant = 2.486 (for 5% and 80% power). Smallest path = ${p}. Formula: (constant ÷ path)².`] }; }),
    mc('7-smaller', 'You want to find a path of 0.10 and not only 0.20. What happens to the number of people you need?', 'It gets about 4 times bigger', [
      ['It gets about 2 times bigger', 'The formula squares the number. Half the path gives 2² = 4 times more people.'],
      ['It stays about the same as before', 'The size of the path is the main thing in the formula.'],
      ['It gets about half as big as before', 'It is the other way round. Small effects are harder to find.']],
      'n = (2.486 ÷ path)². Half the path means double the number inside, and squared it is 4 times. From 155 to about 619 people.', 'The formula has a square in it.'),
    mc('7-order', 'Which part of the results do you check first?', 'The measurement model', [
      ['The path coefficients', 'You cannot trust the arrows before you know that the questions measure well.'],
      ['The R² of the outcome', 'R² is part of the structural model. This comes second.'],
      ['The mediation effect', 'This comes even later.']],
      'If the ruler is broken, you do not use what you measured. First measurement, then structure.', 'Would you trust a result from a broken ruler?'),
    mc('7-single', 'Why should you be careful with a construct that has only <b>one</b> question?', 'You cannot check how reliable it is', [
      ['The program does not accept it', 'PLS-SEM works with single items without a problem.'],
      ['It always has a negative effect', 'The number of questions does not decide the sign.'],
      ['It cannot be used for facts', 'For facts like age or sales, one question is fine.']],
      'With one question there is nothing to compare it with. For facts (age, sales) this is fine. For feelings, use several questions.', 'Reliability compares several questions with each other.'),
    order('7-proc', 'The PLS-SEM procedure', 'Put the main steps in the right order.', ['Draw the structural model', 'Choose how to measure each construct', 'Collect and check the data', 'Run the PLS algorithm', 'Check the measurement models', 'Check the structural model', 'Draw conclusions'], 'First the theory, then the data, then the results. And in the results: measurement before structure.', 'Theory, data, run, measurement, structure.'),
  ],
  cards: [
    ['Exogenous or endogenous: which one has arrows pointing at it?', 'Endogenous. The model explains it.'],
    ['Reflective or formative: arrow direction', 'Reflective: from the construct <b>out</b> to the questions. Formative: from the questions <b>in</b> to the construct.'],
    ['Question to tell reflective from formative', '"If one goes up, must the others go up too?" Yes = reflective.'],
    ['10-times rule', '<b>10 ×</b> the most arrows that point at one construct. Only a rough guide.', 1],
    ['Inverse square root method (5% level, 80% power)', 'n > (<b>2.486</b> ÷ smallest path)²', 1],
    ['The PLS algorithm must stop before …', '<b>300</b> rounds', 1],
    ['Inner model and outer model', 'Inner = structural (between constructs). Outer = measurement (construct and its questions).'],
  ],
};
