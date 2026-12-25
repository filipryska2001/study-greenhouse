// Unit 7: PLS-SEM basics
import { mc, mcg, cal, read, order } from '../kit.js';
import { pathModel, measureFig } from '../figs.js';

const CASE = { q: [70, 50, 'Quality'], s: [70, 170, 'Service'], t: [280, 110, 'Satisfaction'], l: [490, 110, 'Loyalty'] };
const ARR = [['q', 't'], ['s', 't'], ['t', 'l']];

// typical mistakes: two mistakes that give the same number are shown only once (the first one).
// on = results on the way (steps): "you are on the way" fits them better than a mistake
const uniq = (m, on = [], tol = 0.003) => m.filter(([v], i) => ![...on, ...m.slice(0, i).map((x) => x[0])].some((w) => Math.abs(w - v) <= Math.max(tol, 0.004 * Math.abs(v))));

// 7-endo: two causes, a middle one and the outcome, one model for every version
const MODELS = [['Quality', 'Service', 'Satisfaction', 'Loyalty'], ['Price', 'Design', 'Trust', 'Buying'], ['Training', 'Contacts', 'Skill', 'Export'], ['Safety', 'Comfort', 'Joy', 'Return'], ['Salary', 'Leadership', 'Wellbeing', 'Effort'], ['Freshness', 'Health', 'Value', 'Purchase'], ['Clarity', 'Feedback', 'Motivation', 'Grade'],
  ['Speed', 'Privacy', 'Trust', 'Use'], ['Style', 'Fame', 'Image', 'Demand'], ['Advice', 'Honesty', 'Closeness', 'Renewal'], ['Research', 'Courage', 'Innovation', 'Growth']];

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
      <ul><li><b>Circle</b> = construct (hidden thing). <b>Box</b> = indicator (survey question, also called item).</li>
      <li><b>Exogenous</b> construct: no arrow from another construct points at it. It only explains others. Here: quality and service.</li>
      <li><b>Endogenous</b> construct: at least one arrow from another construct points at it. The model explains it. Here: satisfaction and loyalty.</li></ul>
      <p>Only the arrows between circles count here, not the arrows between a circle and its boxes.</p>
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
      <p>The same idea can be measured in both ways. In unit 6 the service questions asked for the same feeling, so they moved together. Here each one is a different part.</p>
      <div class="imaex"><b>Test yourself:</b> if one goes up, must the others go up too? Yes = reflective. No = formative.<br><b>Another example:</b> being drunk. Reflective: "I walk strangely", "I speak unclearly". Formative: number of beers, number of wines.</div>
      <p><b>How many questions?</b> For facts (age, sales) one question is enough. For feelings, use several. Then you can check if the answers agree with each other, so if the measure is reliable. With only one question there is nothing to compare.</p>` },
    { t: 'PLS-SEM or CB-SEM?', c: '7-cbsem', h: `
      <p>The other kind of SEM is <b>CB-SEM</b> (covariance-based), known from the programs AMOS and LISREL. A <b>covariance</b> is like a correlation: it shows how two questions move together. CB-SEM tries to copy the table of all these covariances as well as possible. If your theory can copy the real table, the theory fits the data.</p>
      <div class="imatw"><table class="data imat"><tr><th>Use PLS-SEM when</th><th>Use CB-SEM when</th></tr>
      <tr><td>You want to predict and find the key drivers</td><td>You want to test or confirm a theory</td></tr>
      <tr><td>The model has formative constructs</td><td>You need a test of the fit of the whole model</td></tr>
      <tr><td>The model is big (data that is not normal is an extra point)</td><td>Error terms are allowed to be linked</td></tr>
      <tr><td>You need the scores of the constructs later</td><td>The model has loops</td></tr></table></div>
      <p>"I have few people" is <b>not</b> a good reason alone. PLS-SEM can run with small samples, but a small sample is still a weak sample.</p>
      <p>Three words from the table:</p>
      <ul><li><b>Fit of the whole model</b> (global fit): how close the table from your model is to the table from the real data.</li>
      <li><b>Error term</b>: the part of an answer that the model cannot explain, like the residual in unit 5. Two error terms are <b>linked</b> if they go up and down together, for example because two questions use nearly the same words.</li>
      <li><b>Score</b>: one number per person for each construct, made from the answers of this person. You can use it later like a normal column of data.</li></ul>` },
    { t: 'How many people do you need?', c: '7-tenrule', h: `
      <p>The old <b>10-times rule</b>: take the construct with the <b>most arrows</b> pointing at it, and multiply by 10. Three arrows: 30 people. In a formative construct the arrows from the questions point at it too, so look also at the number of its questions. In a reflective construct these arrows go out, so they do not count. The rule is easy, but the book calls it only a rough guide. It often gives too few people.</p>
      <p>Better is the <b>inverse square root method</b>. You ask: what is the smallest path that I want to be able to find? For a 5% level (one-sided: you expect a plus, or you expect a minus) and 80% power (you find a real path in 8 of 10 studies):</p>
      <p><b>n &gt; (2.486 ÷ smallest path)²</b></p>
      <p>You do not calculate 2.486. It is a fixed number that belongs to 5% (one-sided) and 80%. Another level has another number.</p>
      <div class="imaex">Smallest path 0.20: 2.486 ÷ 0.20 = 12.43. Squared: 154.5. So you need 155 people.</div>
      <p>Small effects need many people. For a path of 0.10 you need more than 600.</p>` },
    { t: 'What the computer does', c: '7-order', h: `
      <p>In the program (SmartPLS or R) you draw the model and press start. The PLS algorithm first makes a score for each construct from its own questions. Then it looks at the constructs next to it and makes the scores better. It repeats these two steps until the numbers almost stop changing. This is called <b>convergence</b>. It must happen before the limit of rounds: <b>3,000</b> in SmartPLS 4 (older books say 300).</p>
      <p>Then you check the results <b>in this order</b>:</p>
      <ol><li>The <b>measurement</b> model: do my questions measure well?</li><li>The <b>structural</b> model: what do the arrows say?</li></ol>
      <p>If the ruler is broken, you do not use what you measured. So never look at the arrows first. Extra questions come after these two steps. One example is <b>mediation</b>: an effect that goes through a construct in the middle (unit 11).</p>
      <p><b>The whole way:</b> draw the arrows from your theory, choose how to measure each construct, collect and check the data, run the algorithm, check the measurement, check the arrows, draw your conclusions.</p>` },
  ],
  items: [
    mc('7-why', 'What can SEM do that one normal regression cannot?', 'Test a whole chain of links at once', [
      ['Calculate a p-value for a predictor', 'A regression gives you a p-value for every predictor too. So this is nothing new in SEM.'],
      ['Work with more than one predictor', 'A regression can have many predictors too. So this is nothing new in SEM. Think about the number of outcomes.'],
      ['Explain the differences in an outcome', 'A regression does this too, for one outcome, and shows it with R². So this is nothing new in SEM.']],
      'A regression has one outcome. In SEM, satisfaction can be an outcome and a predictor in the same model.', 'How many outcomes does a regression have?'),
    mc('7-goal', 'What is the goal of PLS-SEM?', 'Explain as much of the outcomes as possible', [
      ['Copy the covariance table as well as possible', 'This is the goal of CB-SEM, the other kind of SEM. It wants a model that copies how the questions vary together (their covariances).'],
      ['Put customers into groups that are alike', 'To put people into groups you use cluster analysis. PLS-SEM works with arrows between constructs, not with groups of people.'],
      ['Show that the null hypothesis is really true', 'No method can show that H0 is true. You can only reject it or not reject it.']],
      'It makes the unexplained part of the outcomes as small as possible. So it gives a high R² and is good for prediction.', 'Think of R².'),
    mcg('7-endo', 'Find the endogenous constructs', (r, n) => {
      const [a, b, c, d] = MODELS[n];
      return { q: 'Which constructs are <b>endogenous</b>?', fig: pathModel({ q: [70, 50, a], s: [70, 170, b], t: [280, 110, c], l: [490, 110, d] }, ARR), right: `${c} and ${d}`, wrong: [[`${a} and ${b}`, 'No arrow from another construct points at these two. The arrows only go out from them. Such constructs are called exogenous.'], [`Only ${d}`, `${d} is right, but you missed one. ${c} also has arrows pointing at it, from ${a} and ${b}.`], [`Only ${c}`, `${c} is right, but you missed one. ${d} also has an arrow pointing at it, from ${c}.`]],
        why: 'Endogenous = at least one arrow from another construct points at it. The model explains it.', hint: 'Look for circles with an arrow from another circle pointing <b>at</b> them.' }; }, 'words'),
    mc('7-inner', 'What is the structural (inner) model?', 'The arrows between the constructs', [
      ['The links from constructs to questions', 'The links from a construct to its questions (circle to boxes) are the measurement model, also called the outer model.'],
      ['The list of all people in the sample', 'The list of people belongs to your data. A model is the drawing with circles and arrows.'],
      ['The setting of the computer program', 'A setting is a choice in the program, like the number of rounds. The structural model is your theory, drawn with arrows.']],
      'Structural model = between the circles. Measurement model = between a circle and its boxes.', 'Inner = between the circles.'),
    mc('7-reflective', 'The construct "joy" is measured with: "I smile when I ride", "Riding makes me happy", "I look forward to riding". Which kind of measure is this?', 'Reflective', [
      ['Formative', 'In a formative measure the parts are different things that build the construct. Here all three say nearly the same.'],
      ['Nominal', 'Nominal is a type of scale: answers that are only names, like countries. The question here is how the three sentences belong to joy.'],
      ['Exogenous', 'Exogenous means that no arrow from another construct points at it. It does not say how you measure the construct.']],
      'If joy goes up, all three answers go up. The questions can replace each other. So the construct causes the answers.', 'If joy goes up, do all three answers go up?'),
    read('7-refform', 'Reflective or formative?', (r) => {
      const all = r.shuffle([
        ['Satisfaction: "I am happy with it", "It was a good choice"', 0, 'Both answers go up together, because satisfaction causes them.', 'In a formative measure, the questions are different parts. Here both sentences say nearly the same.'],
        ['Service: "The delivery was fast", "The returns were easy", "The staff were kind"', 1, 'Three different parts that build service. One can be good and another bad.', 'In a reflective measure, all answers go up and down together. But delivery can be fast while the staff are not kind.'],
        ['Stress in life: lost a job, moved house, got divorced', 1, 'These events build stress. They do not have to happen together.', 'In a reflective measure, all answers go up and down together. But a person can lose a job and not move house.'],
        ['Trust in a firm: seeing it as honest, relying on it, believing its promises', 0, 'Trust causes all three. They are signs of the same feeling.', 'In a formative measure, the questions are different parts. Here a person who says yes to one will normally say yes to the others too.'],
        ['Marketing: ads, prices, shops, products', 1, 'Four different parts that build the marketing of a firm.', 'In a reflective measure, all parts go up and down together. But a firm can have more ads and not more shops.'],
        ['Wish to buy again: "I will buy again", "I plan to stay"', 0, 'The wish causes both answers.', 'In a formative measure, the questions are different parts. Here both sentences say nearly the same. If the wish gets stronger, both go up.']]).slice(0, 4);
      return { q: 'Is the construct measured in a reflective or a formative way?', one: 'Is this construct measured in a reflective or a formative way?<br><b>{x}</b>', parts: all.map(([label, a, why, no]) => ({ label, o: ['Reflective', 'Formative'], a, no: { [1 - a]: no }, why })), hint: 'If one goes up, must the others go up too? Yes = reflective. No = formative.' }; }),
    mc('7-arrows', 'In a path model the arrows go <b>from the questions to the construct</b>. What does it mean?', 'The measure is formative', [
      ['The measure is reflective', 'You turned it around. In a reflective measure, the arrows go from the construct <b>out</b> to the questions.'],
      ['The construct is the outcome', 'A construct is an outcome if an arrow from another <b>construct</b> points at it. Here the arrows come from the questions.'],
      ['The model contains a mistake', 'This is not a mistake. Arrows may go out to the questions or in from the questions. These are the two ways to measure.']],
      'The questions <b>form</b> the construct. So the arrows go in.', 'The questions form it.'),
    mc('7-dropform', 'Why is it risky to drop a question from a <b>formative</b> construct?', 'You lose a part of its meaning', [
      ['The sample gets smaller', 'The sample is the number of people. If you drop a question, all people stay in the data.'],
      ['The alpha gets too high', "Alpha checks if questions say nearly the same. In a formative construct they are different on purpose, so you do not use Cronbach's alpha there."],
      ['The other questions change', 'People have already answered, so the other questions stay the same. But the construct is now built from fewer parts.']],
      'Each question is a different piece. In a reflective construct, questions can replace each other. Here they cannot.', 'Think of service without "kind staff".'),
    read('7-cbsem', 'PLS-SEM or CB-SEM?', (r) => {
      const all = r.shuffle([
        ['You want to find the key drivers of loyalty and predict it', 0, 'Prediction and key drivers: PLS-SEM.', 'CB-SEM is made to test if a whole theory fits the data. Here you want to predict and to see what matters most.'],
        ['You want to confirm a well-known theory with a test of the whole model fit', 1, 'Confirming a theory and testing the fit of the whole model: CB-SEM.', 'PLS-SEM is made to predict and to explain the outcomes. It has no well-accepted test for the fit of the whole model.'],
        ['Your model has several formative constructs', 0, 'PLS-SEM handles formative constructs easily.', 'CB-SEM can use formative constructs only with extra rules in the model, and this is often difficult.'],
        ['Your model has a loop: A to B to C and back to A', 1, 'CB-SEM can work with loops.', 'PLS-SEM does not allow loops. The arrows between the constructs may never lead back to the start.'],
        ['You want to use the scores of the constructs in a later analysis', 0, 'PLS-SEM gives you a score for every person.', 'CB-SEM does not give one clear score for each person on a construct. So you have nothing safe to use later.'],
        ['You need to let error terms be linked with each other', 1, 'Only CB-SEM can do this.', 'An error term is the part of an answer that the construct does not explain. PLS-SEM does not let you link these parts.']]).slice(0, 4);
      return { q: 'Which method fits better?', one: 'Which method fits better here?<br><b>{x}</b>', parts: all.map(([label, a, why, no]) => ({ label, o: ['PLS-SEM', 'CB-SEM'], a, no: { [1 - a]: no }, why })), hint: 'PLS-SEM: predict, drivers, formative, scores. CB-SEM: confirm a theory, test the fit of the whole model, loops, linked error terms.' }; }),
    mc('7-badreason', 'Which reason alone is <b>not</b> a good reason to choose PLS-SEM?', 'I only got a few answers', [
      ['My model has formative constructs', 'This is a good reason, because PLS-SEM handles formative constructs easily. You had to find the one that is <b>not</b> good.'],
      ['I want to predict the outcome', 'This is a good reason, because PLS-SEM is made for prediction. You had to find the one that is <b>not</b> good.'],
      ['I need the construct scores later', 'This is a good reason. PLS-SEM gives you a score for every person, and you can use it in other methods. You had to find the one that is <b>not</b> good.']],
      'PLS-SEM can run with few people, but it cannot make a weak sample strong. You still need enough people to find your effects.', 'Which one sounds like an excuse?'),
    // four stories, one after the other: only reflective constructs, one formative construct, a reflective one with many questions, and "is it enough?"
    mcg('7-tenrule', '10-times rule', (r, n) => {
      const [a, b, c] = r.shuffle([2, 4, 6, 3, 5, 7]).slice(0, 3), m = Math.max(a, b, c), sum = a + b + c, s = r.shuffle([2, 3, 4, 5]), hi = Math.max(s[0], s[1]), lo = Math.min(s[0], s[1]), many = r.int(6, 9), no = r.chance(0.6), have = no ? m * 10 - r.pick([5, 10]) : m * 10 + r.pick([5, 10, 20]);
      if (n % 4 === 1) return { q: `Satisfaction is <b>formative</b> and is built from <b>${many}</b> questions. No other construct points at it. Trust and loyalty are reflective: <b>${s[0]}</b> constructs point at trust and <b>${s[1]}</b> at loyalty. How many people does the 10-times rule ask for?`, right: `${many * 10}`, wrong: [[`${hi * 10}`, `You only looked at the arrows between the constructs. In a formative construct the arrows from its questions point at it too. These are ${many}, and this is more.`], [`${(many + hi + lo) * 10}`, `You added all the arrows. Only the construct with the <b>most</b> arrows counts, and that is satisfaction with ${many}.`], [`${many}`, `You found the right construct (${many} arrows), but you forgot to multiply by 10.`]],
        why: `In a formative construct the arrows go in from the questions. So ${many} arrows point at satisfaction, more than at any other construct. Times 10 = ${many * 10}.`, hint: 'One construct is formative. Which way do the arrows of its questions go?' };
      if (n % 4 === 2) return { q: `Loyalty is <b>reflective</b> and has <b>${many}</b> questions. <b>${hi}</b> constructs point at loyalty, and <b>${lo}</b> point at trust, which is reflective too. How many people does the 10-times rule ask for?`, right: `${hi * 10}`, wrong: [[`${many * 10}`, `You counted the ${many} questions of loyalty. Loyalty is reflective, so these arrows go <b>out</b> to the questions. They do not count.`], [`${(hi + many) * 10}`, `You added the questions to the constructs. In a reflective construct the arrows to the questions go out, so only the ${hi} arrows from other constructs count.`], [`${lo * 10}`, 'This is the construct with fewer arrows. Use the one with the most.']],
        why: `The arrows to reflective questions go out, so they do not count. The most arrows that point at one construct: ${hi}. Times 10 = ${hi * 10}.`, hint: 'Count only the arrows that point <b>at</b> a construct. Which way do the arrows of reflective questions go?' };
      if (n % 4 === 3) return { q: `You asked <b>${have}</b> customers. All constructs are reflective. <b>${a}</b> constructs point at satisfaction, <b>${b}</b> at trust and <b>${c}</b> at loyalty. Are these enough people for the 10-times rule?`, right: no ? `No, the rule asks for ${m * 10}` : `Yes, the rule asks for ${m * 10}`, wrong: no ? [[`Yes, the rule asks for ${Math.min(a, b, c) * 10}`, 'You used the construct with the fewest arrows. The one with the most arrows counts.'], [`No, the rule asks for ${sum * 10}`, `"No" is right, but the number is not. You added all the arrows. Only the construct with the most arrows counts, and that is ${m}.`], [`Yes, the rule asks for ${m}`, `You forgot to multiply by 10. ${m} arrows ask for ${m * 10} people.`]]
          : [[`No, the rule asks for ${sum * 10}`, `You added all the arrows. Only the construct with the <b>most</b> arrows counts, and that is ${m}.`], [`Yes, the rule asks for ${Math.min(a, b, c) * 10}`, '"Yes" is right, but the number is not. You used the construct with the fewest arrows. The one with the most arrows counts.'], [`Yes, the rule asks for ${m}`, `"Yes" is right, but the number is not. ${m} arrows ask for ${m * 10} people.`]],
        why: `The most arrows at one construct: ${m}. Times 10 = ${m * 10}, and you have ${have}. But remember: also with enough people for this rule, a small path is easy to miss.`, hint: 'First work out what the rule asks for. Then compare it with the people you have.' };
      return { q: `In your model, <b>${a}</b> arrows point at satisfaction, <b>${b}</b> at trust and <b>${c}</b> at loyalty. All constructs are reflective, so the arrows between a construct and its questions do not count. How many people does the 10-times rule ask for?`, right: `${m * 10}`, wrong: [[`${sum * 10}`, `You used all ${sum} arrows together. Only the construct with the <b>most</b> arrows counts, and that is ${m}.`], [`${m}`, `You found the right construct (${m} arrows), but you forgot to multiply by 10.`], [`${Math.min(a, b, c) * 10}`, 'This is the construct with the fewest arrows. Use the one with the most.']],
        why: `The most arrows at one construct: ${m}. Times 10 = ${m * 10}. Remember that this is only a rough guide.`, hint: 'Find the construct with the most arrows pointing at it.' }; }),
    // the last versions: another level, and the way back from the people to the path
    cal('7-inverse', 'Inverse square root method', (r, k) => {
      if (k === 2) {
        const n = r.int(90, 420);
        return { q: `You have answers from <b>${n}</b> customers. You use a 5% level (one-sided) and 80% power, so the constant is <b>2.486</b>. What is the smallest path from trust to loyalty that you can still find? Turn the formula around: smallest path = constant ÷ √people.`, label: 'Smallest path', dp: 3, sheet: [[['Constant', 2.486], ['Number of people', n]], ['=SQRT(B2)', '=B1/{1}']], steps: [{ t: 'Take the square root of the number of people', n: 'root of the number of people', x: `sqrt(${n})` }, { t: 'Divide the constant by this root', n: 'smallest path', x: '2.486 / {1}' }],
          mist: uniq([[2.486 / n, `You forgot the square root. Divide 2.486 by √${n}, not by ${n}.`], [Math.sqrt(n) / 2.486, 'You turned the division around. The constant goes on top, and the root of the people goes at the bottom.'], [Math.sqrt(2.486 / n), 'You took the root of the whole fraction. Take the root of the number of people only, then divide.'], [(2.486 / n) ** 2, 'You squared, but here you go back from the people to the path. So you need the square root of the people.']]),
          verdict: (v, s) => `With ${n} people you can find a path of about ${s} or more. A smaller path is easy to miss.`, limits: [0, 1, 'This path lies between 0 and 1.'], hints: ['The formula is n = (constant ÷ path)². Go back: undo the square first.', `Constant = 2.486. People = ${n}. Smallest path = constant ÷ √people.`] };
      }
      const p = r.step(0.11, 0.32, 0.01), [lev, C] = k ? r.pick([['1%', 3.168], ['10%', 2.123]]) : ['5%', 2.486], w = Math.floor(C / p);
      return { q: `The smallest path you want to find is <b>${p}</b>. You use a ${lev} level (one-sided) and 80% power, so the constant is <b>${C}</b>${k ? ' and not the usual 2.486' : ''}. How many people do you need at least?`, label: 'Number of people', dp: 0, up: true, sheet: [[['Constant', C], ['Smallest path', p]], ['=B1/B2', '=ROUNDUP({1}^2,0)']], steps: [{ t: 'Divide the constant by the smallest path', n: 'result of the division', x: `${C} / ${p}` }, { t: 'Square it and round up to a whole person', n: 'number of people', x: '{1}^2' }],
        verdict: (v, s) => `You need at least ${s} people. With fewer people you could easily miss a path of ${p}.`,
        mist: uniq([...(k ? [[Math.ceil((2.486 / p) ** 2), `You used 2.486. This number belongs to the 5% level. For the ${lev} level the question gives you ${C}.`]] : []), [Math.ceil(C / p), 'You forgot to square, and you rounded too early. Multiply the exact result of the division by itself. Round up to a whole person only at the end.'], [Math.ceil(C / p) ** 2, 'You rounded up too early. Square the exact result of the division first, and round up only at the end.'], [Math.ceil((C * p) ** 2), `You multiplied. Divide ${C} by the path, then square the result.`], [Math.ceil(C / p / p), 'You squared only the path. Divide first, then square the whole result.'], [Math.ceil(C ** 2 / p), `You squared only ${C}. Divide first, then square the whole result.`], [Math.ceil(2 * C / p), 'You multiplied by 2. Squaring means that you multiply the number by itself.']]),
        limits: [w * w, (w + 1) ** 2, `${C} ÷ ${p} lies between ${w} and ${w + 1}. So the square must lie between ${w} × ${w} = ${w * w} and ${w + 1} × ${w + 1} = ${(w + 1) ** 2}.`],
        hints: ['Small paths are hard to see, so they need more people. The path is therefore at the bottom of the fraction.', `Constant = ${C} (for ${lev} and 80% power). Smallest path = ${p}. Formula: (constant ÷ path)².`] }; }, { tasks: 2 }),
    mc('7-smaller', 'You want to find a path of 0.10 and not only 0.20. What happens to the number of people you need?', 'It gets about 4 times bigger', [
      ['It gets about 2 times bigger', 'The formula squares the number. Half the path gives 2² = 4 times more people.'],
      ['It stays about the same as before', 'The number must change, because the path stands in the formula: (2.486 ÷ path)². A smaller path gives a bigger result.'],
      ['It gets about half as big as before', 'It is the other way round. Small effects are harder to find.']],
      'n = (2.486 ÷ path)². Half the path means double the number inside, and squared it is 4 times. From 155 to about 619 people.', 'The formula has a square in it.'),
    mc('7-order', 'Which part of the results do you check first?', 'The measurement model', [
      ['The path coefficients', 'You cannot trust the arrows before you know that the questions measure well.'],
      ['The R² of the outcome', 'R² is part of the structural model. This comes second.'],
      ['The mediation effect', 'A mediation effect goes through a construct in the middle (unit 11). It is made of arrows, so you check it even later.']],
      'If the ruler is broken, you do not use what you measured. First measurement, then structure.', 'Would you trust a result from a broken ruler?'),
    mc('7-single', 'Why should you be careful with a construct that has only <b>one</b> question?', 'You cannot check how reliable it is', [
      ['The program does not accept it', 'The program accepts it. PLS-SEM can calculate with one question. The problem is that you cannot see how good this question is.'],
      ['It always has a negative effect', 'An effect is negative when one thing goes up and the other goes down. The number of questions does not change that.'],
      ['It cannot be used for facts', 'It is the other way round. For facts like age or sales, one question is fine. It is risky for feelings like trust.']],
      'With one question there is nothing to compare it with. For facts (age, sales) this is fine. For feelings, use several questions.', 'Reliability compares several questions with each other.'),
    order('7-proc', 'The PLS-SEM procedure', 'Put the main steps in the right order.', ['Draw the structural model', 'Choose how to measure each construct', 'Collect and check the data', 'Run the PLS algorithm', 'Check the measurement models', 'Check the structural model', 'Draw conclusions'], 'First the theory, then the data, then the results. And in the results: measurement before structure.', 'Theory, data, run, measurement, structure.', [
      [0, 1, 'You chose how to measure before you drew the model. The drawing tells you which constructs you have. Only then can you decide how to measure each one.'],
      [1, 2, 'You collected data before you chose the measures. The measures are your survey questions, and you need them before you can ask people.'],
      [2, 3, 'You ran the algorithm before you had checked data. The algorithm needs data, and bad data gives bad results.'],
      [3, 4, 'You checked the measurement models before you ran the algorithm. The numbers you check, like the loadings, come from the algorithm.'],
      [4, 5, 'You checked the structural model before the measurement models. If the questions measure badly, you cannot trust the arrows.'],
      [5, 6, 'You drew conclusions before you checked the structural model. The arrows in it are your hypotheses, so look at them first.']]),
  ],
  cards: [
    ['Exogenous or endogenous: which one has arrows from other constructs pointing at it?', 'Endogenous. The model explains it.'],
    ['Reflective or formative: arrow direction', 'Reflective: from the construct <b>out</b> to the questions. Formative: from the questions <b>in</b> to the construct.'],
    ['Question to tell reflective from formative', '"If one goes up, must the others go up too?" Yes = reflective.'],
    ['10-times rule', '<b>10 ×</b> the most arrows that point at one construct. Only a rough guide.', 1],
    ['Inverse square root method (5% level one-sided, 80% power)', 'n > (<b>2.486</b> ÷ smallest path)²', 1],
    ['The PLS algorithm must stop before …', '<b>3,000</b> rounds in SmartPLS 4 (older books: 300)', 1],
    ['Inner model and outer model', 'Inner = structural (between constructs). Outer = measurement (construct and its questions).'],
  ],
};
