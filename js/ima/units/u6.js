// Unit 6: factor analysis
import { mc, mcg, cal, read, order, table, f2, f3, num } from '../kit.js';
import { scree } from '../figs.js';

// typical mistakes: two mistakes that give the same number are shown only once (the first one).
// on = results on the way (steps): "you are on the way" fits them better than a mistake
const uniq = (m, on = [], tol = 0.003) => m.filter(([v], i) => ![...on, ...m.slice(0, i).map((x) => x[0])].some((w) => Math.abs(w - v) <= Math.max(tol, 0.004 * Math.abs(v))));

// 6-table: three factors, their questions, and a question that fits the first and the third factor. One set for every version
const LOADS = [['Service', 'Design', 'Price', 'Fast repair', 'Friendly staff', 'Nice colours', 'Looks modern', 'Good value', 'Good guarantee'],
  ['Room', 'Food', 'Location', 'Soft bed', 'Clean bathroom', 'Tasty breakfast', 'Fresh fruit', 'Close to the beach', 'Nice view from the window'],
  ['Teaching', 'Campus', 'Friends', 'Clear lectures', 'Helpful teachers', 'Big library', 'Good canteen', 'I know many students', 'Good group work'],
  ['Leadership', 'Pay', 'Teamwork', 'My boss listens', 'My boss is fair', 'Good salary', 'Good bonus', 'We help each other', 'My boss brings the team together'],
  ['Security', 'Ease', 'Help', 'My money is safe', 'My data is safe', 'Easy to log in', 'Easy to pay', 'Fast answers in the chat', 'Quick help after a stolen card'],
  ['Comfort', 'Punctuality', 'Staff', 'Wide seats', 'Room for my legs', 'Leaves on time', 'Lands on time', 'Friendly crew', 'The crew brings me a pillow'],
  ['Films', 'Technology', 'Price', 'Many new films', 'Films for every taste', 'Sharp picture', 'Starts at once', 'Cheap every month', 'Many films for the money'],
  ['Taste', 'Health', 'Planet', 'Tastes fresh', 'Strong flavour', 'Few calories', 'Many vitamins', 'Little plastic', 'Fresh from farms nearby'],
  ['Advice', 'Style', 'Fit', 'Staff know the clothes', 'Staff tell the truth', 'New trends', 'Beautiful colours', 'Sits well on my body', 'Staff find the right size'],
  ['Sound', 'Look', 'Battery', 'Deep bass', 'Clear voices', 'Thin and light', 'Nice shape', 'Lasts all day', 'Loud for many hours'],
  ['Trainers', 'Machines', 'Opening hours', 'Trainers motivate me', 'Trainers explain well', 'New machines', 'Clean machines', 'Open at night', 'A trainer is there also late']];

export default {
  n: 6, id: 'factor', title: 'Factor analysis', blurb: 'Turn many survey questions into a few clear topics.',
  lesson: [
    { t: 'Many questions, a few topics', c: '6-why', h: `
      <p>Solsikke Bikes asked 12 questions about its bikes and service. Customers who like the delivery also like the repairs and the hotline. These answers move together, so behind them is probably one topic: <b>service</b>.</p>
      <p>One word you need on this page: <b>variance</b>. It tells how different the answers of the people are (unit 3). To "explain variance" means to explain why people answer differently.</p>
      <p><b>Factor analysis</b> finds such groups. A group is called a <b>factor</b>. In the end you may have 3 factors instead of 12 questions. This is easier to understand and to use in a regression.</p>
      <ul><li><b>Exploratory</b> (EFA): you do not know the groups. The data shows them.</li><li><b>Confirmatory</b> (CFA): you already have a theory about the groups and test if the data fits.</li></ul>` },
    { t: 'Is the data good enough?', c: '6-kmo', h: `
      <p>Factor analysis only makes sense if the questions are correlated. Two checks:</p>
      <ul><li><b>KMO</b> (also called MSA) tells if the questions have enough in common. It goes from 0 (almost nothing) to 1 (very much). It must be <b>0.50 or higher</b>. From 0.80 it is really good.</li>
      <li><b>Bartlett's test</b>: its H0 says "the questions are not correlated at all". You want to reject this. So here you want <b>p below 0.05</b>. A p this small means: if the questions had nothing to do with each other, you would almost never see answers like these.</li></ul>
      <p>You also need enough people. A usual rule is <b>10 people per question</b>. For 12 questions: 120 people.</p>` },
    { t: 'How many factors?', c: '6-kaiser', h: `
      <p>Each factor has an <b>eigenvalue</b>. It says how much the factor explains, counted in questions. A factor with eigenvalue 3 explains as much as 3 questions together.</p>
      <ul><li><b>Kaiser rule</b>: keep factors with an eigenvalue <b>above 1</b>. A factor below 1 explains less than one single question.</li>
      <li><b>Scree plot</b>: look for the bend (the "elbow"). Keep the factors before the line gets flat.</li>
      <li><b>Theory</b>: do the groups make sense?</li></ul>
      ${scree([4.1, 2.3, 1.4, 0.7, 0.5, 0.4], 'Three factors are above 1, and the line gets flat after the third. Keep three. Only the six biggest are shown. Made-up data.')}
      <p><b>Explained variance</b> of a factor = eigenvalue ÷ number of questions. It is the share of all the differences between the answers that this factor explains.</p>
      <div class="imaex">Eigenvalue 3 and 12 questions: 3 ÷ 12 = 0.25. The factor explains 25% of the variance.</div>` },
    { t: 'Loadings: which question belongs where?', c: '6-loading', h: `
      <p>A <b>loading</b> is the correlation between a question and a factor. The question belongs to the factor where its loading is highest (ignore the sign).</p>
      <p>Why ignore the sign? The size shows how strong the link is. A minus only shows the direction: people who are high on the factor give this question a low number. So −0.70 is a stronger link than 0.40.</p>
      <p>Loadings below <b>0.40</b> are weak. (Some books say 0.30. For PLS-SEM, unit 8 gives a stricter goal.) If a question has loadings of 0.40 or more on <b>two</b> factors (for example 0.55 and 0.52), this is a <b>cross-loading</b>. The question is not clear, and you may drop it.</p>
      <p><b>Communality</b> = how much of one question all the kept factors explain together. You get it when you square its loadings and add them up. It should be above <b>0.50</b>.</p>
      <div class="imaex">Loadings 0.80 and 0.20: 0.64 + 0.04 = 0.68. The factors explain 68% of this question.</div>` },
    { t: 'Turn it until it is easy to read', c: '6-rotation', h: `
      <p>First results are often messy: every question loads a bit on everything. <b>Rotation</b> turns the factors so that each question loads high on one factor and low on the others. It does <b>not</b> change how much is explained in total.</p>
      <ul><li><b>Varimax</b> (orthogonal): the factors stay <b>uncorrelated</b>.</li>
      <li><b>Promax</b> and <b>oblimin</b> (oblique): the factors <b>may correlate</b>. In real life topics often do.</li></ul>
      <p>So the order is: first choose how many factors you keep, then rotate them, then read the loadings.</p>
      <p>In the end <b>you</b> give each factor a name. The computer cannot do that. Look at the questions with high loadings on it and ask what they have in common.</p>` },
    { t: 'PCA or factor analysis?', c: '6-pca', h: `
      <ul><li><b>Principal component analysis (PCA)</b> wants to <b>make the data smaller</b>. It uses all the variance of the questions.</li>
      <li><b>Factor analysis</b> wants to find the <b>hidden topic behind</b> the answers. It uses only the variance that questions share.</li></ul>
      <div class="imaex"><b>What is shared?</b> People who like the service give high numbers to "fast repair" and to "friendly staff". This part is shared. But "fast repair" also depends on things that only this question asks about, like a missing spare part. This part is not shared. PCA uses both parts, factor analysis only the first one.</div>
      <p>In practice the results are often close. People use the two names in a mixed way, so say in your report which one you used.</p>
      <p>Last check: is each group of questions <b>reliable</b>? This means: do the questions of one group agree with each other? <b>Cronbach's alpha</b> is a number for this, normally from 0 to 1. It should be <b>0.70 or higher</b>. Unit 8 shows how to calculate it.</p>` },
  ],
  items: [
    mc('6-why', 'What is the main goal of factor analysis?', 'Find a few topics behind many questions', [
      ['Compare the mean of three or more groups', 'To compare the means of groups you use ANOVA (unit 4). Factor analysis does not compare groups. It looks at which questions move together.'],
      ['Predict one outcome from many predictors', 'To predict an outcome you use regression (unit 5). Factor analysis has no outcome. It only looks at which questions move together.'],
      ['Find groups of customers who are alike', 'This is cluster analysis. It groups <b>people</b>. Factor analysis groups <b>questions</b>.']],
      'Questions that move together are put into one factor. 12 questions can become 3 topics.', 'What gets grouped: people or questions?'),
    mc('6-efacfa', 'You already have a theory that says which questions belong to which factor. You want to test if the data fits. What do you use?', 'Confirmatory factor analysis', [
      ['Exploratory factor analysis', 'Exploratory lets the data show the groups. You use it when you do not know them.'],
      ['An independent t-test', 'A t-test compares the means of two groups. Here you want to know if questions belong to the factors in your theory.'],
      ['A scree plot of the data', 'A scree plot helps you choose the number of factors when you do not know it. Your theory already tells you the factors.']],
      'You confirm (or not) a structure that you already have.', 'You want to confirm something.'),
    mcg('6-kmo', 'Read KMO and Bartlett', (r) => {
      const k = r.step(0.31, 0.47, 0.01), good = r.chance(0.5), g = r.step(0.73, 0.92, 0.01);
      return good
        ? { q: `You get <b>KMO = ${g}</b> and Bartlett's test with <b>p < 0.001</b>. What do you do?`, right: 'Go on, the data fits', wrong: [['Stop, because p is too small', 'Here a small p is good news. The H0 of Bartlett says "the questions are not correlated", and you want to reject it.'], ['Stop, because KMO is not above 1', 'KMO can never be above 1. The rule "above 1" is for eigenvalues. For KMO, 0.50 or higher is enough.'], ['Go on, but only with two factors', 'Going on is right, but these two checks do not tell you the number of factors. You choose it later with the eigenvalues and the scree plot.']], why: 'KMO is above 0.50 and Bartlett is significant (p below 0.05). The questions are correlated enough.', hint: 'KMO should be 0.50 or higher. For Bartlett you want a small p.' }
        : { q: `You get <b>KMO = ${k}</b>. What does it mean?`, right: 'The data does not fit factor analysis', wrong: [['The data fits factor analysis very well', 'KMO must be 0.50 or higher. This is below. You want KMO to be as close to 1 as possible.'], [`The factors explain ${Math.round(k * 100)}% of the data`, 'KMO is not a share that the factors explain. You get that share from the eigenvalues. KMO only tells if the questions have enough in common.'], ['You must keep only one factor', 'KMO does not tell you the number of factors. With such a low KMO you should not even start the factor analysis.']], why: `${k} is below 0.50. The questions have too little in common.`, hint: 'The lowest KMO you accept is 0.50. Is this one high enough?' }; }),
    mc('6-bartlett', "What do you want to see in Bartlett's test before a factor analysis?", 'A p-value below 0.05', [
      ['A p-value above 0.05', 'Then you could not reject "no correlation", and factor analysis makes no sense.'],
      ['A p-value close to one', 'A p-value close to 1 would mean that the questions look like they have nothing in common. Then there are no groups to find.'],
      ['A p-value equal to KMO', 'KMO and Bartlett are two different checks, and their numbers do not have to be equal. KMO should be 0.50 or higher. Bartlett gives a p-value.']],
      'H0 says that the questions are not correlated. You want to reject this.', 'H0: "the questions are not correlated". Do you want this to be true?'),
    mcg('6-kaiser', 'Kaiser rule', (r) => {
      const k = r.int(2, 4), hi = [r.step(3.4, 4.1, 0.01), r.step(2.2, 2.7, 0.01), r.step(1.5, 1.9, 0.01), r.step(1.11, 1.32, 0.01)].slice(0, k), near = r.step(0.86, 0.96, 0.01), all = [...hi, near, r.step(0.56, 0.71, 0.01), r.step(0.4, 0.5, 0.01), r.step(0.22, 0.33, 0.01)].slice(0, 6);
      return { q: `You have ${k === 2 ? 10 : 12} questions. The six biggest eigenvalues are: <b>${all.map((x) => x.toFixed(2)).join(' · ')}</b>. How many factors do you keep with the Kaiser rule?`, right: String(k), wrong: [[String(k + 1), `You counted ${near.toFixed(2)} too. It is close to 1, but it must be <b>above</b> 1.`], ['6', `You counted all six values, also the small ones like ${all[5].toFixed(2)}. That does not make things simpler. Count only the values above 1.`], [String(k - 1), `You stopped too early. ${all[k - 1].toFixed(2)} is also above 1, and every value above 1 counts.`]],
        why: `${k} values are above 1. A factor below 1 explains less than one single question.`, hint: 'Count the values above 1.' }; }),
    mc('6-eigen', 'Why do we drop factors with an eigenvalue below 1?', 'They explain less than one single question', [
      ['They always have a negative correlation with Y', 'Y is an outcome, like in a regression. Factor analysis has no outcome, only questions. The eigenvalue tells how much a factor explains.'],
      ['They have too many people in their group', 'Factors group questions, not people. The eigenvalue is counted in questions: 3 means "worth as much as 3 questions".'],
      ['They have a p-value that is above 0.05', 'The Kaiser rule does not use a p-value. It compares the eigenvalue with 1, because 1 is what one single question is worth.']],
      'You wanted to make things simpler. A factor that is worth less than one question does not help.', 'An eigenvalue is counted in "questions".'),
    mcg('6-scree', 'Read a scree plot', (r) => {
      const k = r.int(2, 3), v = [r.step(3.5, 4.1, 0.1), r.step(2.4, 2.8, 0.1), ...(k === 2 ? [0.8] : [r.step(1.6, 1.9, 0.1)]), 0.6, 0.5, 0.4];
      return { q: 'How many factors does this scree plot suggest?', fig: scree(v, 'Only the six biggest are shown. Made-up data.'), right: `${k} factors`, wrong: [[`${k + 1} factors`, `You counted one too many. Factor ${k + 1} is already on the flat part of the line, with an eigenvalue of only ${v[k]}.`], ['1 factor', `You stopped too early. Factor 2 has an eigenvalue of ${v[1]}. It still stands high above the flat part of the line.`], ['6 factors', 'You counted every dot in the plot, also the ones on the flat part. These factors explain very little, so you drop them.']],
        why: `After factor ${k} the line becomes flat. Also, ${k} eigenvalues are above 1. Both rules agree.`, hint: 'Find the place where the line becomes flat. Keep what comes before.' }; }),
    cal('6-explained', 'Explained variance of a factor', (r) => {
      const m = r.pick([8, 10, 12, 15]), e = r.step(2.1, 4.8, 0.1), f = Math.ceil(e - 1e-9) - 1, g = Math.floor(e + 1e-9) + 1, pc = (x) => num(x / m * 100, 1);
      return { q: `You have <b>${m}</b> questions. The first factor has an eigenvalue of <b>${e}</b>. How many percent of the variance does it explain?`, label: 'Explained variance in %', dp: 1, pct: true, sheet: [[['Eigenvalue', e], ['Number of questions', m]], ['=B1/B2', '={1}*100']], steps: [{ t: 'Divide the eigenvalue by the number of questions', x: `${e} / ${m}` }, { t: 'Multiply by 100 to get percent. This is the share of all the differences between the answers that the first factor explains', x: '{1} * 100' }],
        mist: uniq([[e, 'This is the eigenvalue itself. It is counted in questions, not in percent. Divide it by the number of questions, then multiply by 100.'], [m / e, `You turned it around. It is the eigenvalue ${e} divided by the ${m} questions, and then × 100.`], ...(m === 10 ? [] : [[e * 10, `You divided by 10, but there are ${m} questions. Divide ${e} by ${m}, then multiply by 100.`]]), [100 - e / m * 100, 'This is the part that the factor does <b>not</b> explain. The eigenvalue divided by the number of questions gives the explained part.'],
          [e * 100, `You forgot to divide by the ${m} questions. A factor can never explain more than 100%.`]], [], 0.12),
        limits: [+pc(f), +pc(g), `The eigenvalue ${e} is worth between ${f} and ${g} questions. ${f} of ${m} questions are ${pc(f)}%, and ${g} of ${m} are ${pc(g)}%. So your answer must lie between these two.`],
        hints: ['An eigenvalue is counted in questions. So compare it with the total number of questions.', `Eigenvalue = ${e}. Number of questions = ${m}.`] }; }),
    cal('6-comm', 'Communality', (r) => {
      const a = r.step(0.6, 0.85, 0.01), b = r.step(0.1, 0.35, 0.01), c = r.step(0.05, 0.2, 0.01);
      return { q: `A question loads on three factors: <b>${a}</b>, <b>${b}</b> and <b>${c}</b>. What is its communality?`, label: 'Communality (0 to 1)', dp: 3, sheet: [[['Loadings', a, b, c]], ['=B1^2', '=C1^2', '=D1^2', '={1}+{2}+{3}'], '=SUMSQ(B1:D1)'], steps: [{ t: 'Square the first loading', x: `${a}^2` }, { t: 'Square the second loading', x: `${b}^2` }, { t: 'Square the third loading', x: `${c}^2` }, { t: 'Add them up. If the result is above 0.50, the factors explain more than half of this question, and that is good', x: '{1} + {2} + {3}' }],
        mist: uniq([[a * a + b * b, `You forgot the third loading. Add ${c}² too, even if it is small.`], [a + b + c, 'You added the loadings without squaring them first.'], [(a + b + c) ** 2, 'You added first and squared after. Square each one first, then add.'], [(a * a + b * b + c * c) / 3, 'You took the average of the squares. Do not divide by 3. For a communality you only add.'], [1 - (a * a + b * b + c * c), 'This is the part that the factors do <b>not</b> explain. Do not take it away from 1. The sum of the squares is already the answer.'], [2 * (a + b + c), 'You multiplied the loadings by 2. Squaring means that you multiply a number by itself.']], [a * a]),
        limits: [+num(a * a), +num(a * a + 0.2), `The first loading alone gives ${a}² = ${num(a * a)}. The two small loadings add only a little, together less than 0.2. So the answer must lie between ${num(a * a)} and ${num(a * a + 0.2)}.`],
        hints: ['Communality is how much of this question all the factors explain together.', `A squared loading is the share that one factor explains. The three loadings are ${a}, ${b} and ${c}.`] }; }),
    mc('6-loading', 'A question has loadings 0.12, 0.81 and 0.20 on three factors. Where does it belong?', 'To factor 2', [['To factor 1', 'The loading on factor 1 is 0.12. That is almost nothing, so this question has little to do with factor 1.'], ['To factor 3', 'The loading on factor 3 is 0.20. That is weak, below 0.40. Look for the highest number.'], ['To all three factors', 'Only one of the three loadings is high. 0.12 and 0.20 are below 0.40, so they are too weak to count.']],
      '0.81 is by far the highest loading. The other two are weak, so the question is clear.', 'Look for the highest loading.'),
    mc('6-cross', 'A question has loadings 0.58 on factor 1 and 0.55 on factor 2. What is the problem?', 'It has a cross-loading', [
      ['It has a too small sample', 'Loadings do not tell you how many people you asked. Look at the two numbers: both are high.'],
      ['It has a negative loading', 'Both loadings are positive, there is no minus sign. The problem is that both are high.'],
      ['It has no communality', 'It has a communality: 0.58² + 0.55² = 0.64. That is even above 0.50. The problem is that the question loads on two factors.']],
      'It belongs to both factors at the same time, so it is not clear what it measures. Think about dropping it.', 'It belongs to two places at the same time.'),
    mc('6-rotation', 'Why do you rotate the factors?', 'To make the loadings easier to read', [
      ['To explain more of the variance', 'Rotation does not explain more. The total stays the same, it is only shared in another way between the factors.'],
      ['To get more people in the sample', 'Rotation only turns the result after you have the data. The number of people stays the same.'],
      ['To make the p-value smaller', 'Rotation is not a test, so it has no p-value. It only turns the factors so that you can see the groups better.']],
      'After rotation each question loads high on one factor and low on the others. The total that is explained does not change.', 'What changes: the total, or how you see it?'),
    mc('6-varimax', 'You think that your factors "service" and "trust" are correlated. Which rotation fits?', 'Oblique, like promax or oblimin', [
      ['Orthogonal, like varimax', 'Varimax forces the factors to be uncorrelated. But you think that service and trust are correlated.'],
      ['No rotation is allowed', 'You may rotate factors that are correlated. You only need the kind of rotation that is made for this.'],
      ['Both give the same factors', 'They are not the same. Orthogonal rotation keeps the factors uncorrelated, and oblique rotation lets them correlate.']],
      'Oblique rotation lets the factors correlate. Varimax keeps them uncorrelated.', 'Which one allows correlation between factors?'),
    mc('6-pca', 'What is the difference between PCA and factor analysis?', 'PCA uses all variance, factor analysis only the shared part', [
      ['PCA groups people, and factor analysis groups the questions', 'Both PCA and factor analysis work with questions. If you want to group people, you use cluster analysis.'],
      ['PCA needs a theory first, and factor analysis never does', 'It is the other way round. PCA needs no theory, but one kind of factor analysis does: confirmatory factor analysis.'],
      ['PCA works with names, and factor analysis with numbers', 'Both need numbers, because they use correlations between the answers. You cannot use names like brands.']],
      'PCA wants to make the data smaller. Factor analysis looks for the hidden topic that the questions share.', 'One wants to shrink the data, the other looks for what questions share.'),
    read('6-table', 'Read a loading table', (r, n) => {
      // the factors A, B, C with the questions a1, a2, b1, b2, c1, and one question that belongs to A and C
      const [A, B, C, a1, a2, b1, b2, c1, both] = LOADS[n], F = r.shuffle([A, B, C]), Q = r.shuffle([[a1, A], [a2, A], [b1, B], [b2, B], [c1, C]]);
      const x = r.pick(Q), rows = Q.map(([q, f]) => [q, ...F.map((g) => (g === f ? r.step(0.72, 0.89, 0.01) : r.step(0.05, 0.24, 0.01)))]);
      const crossRow = [both, ...F.map((g) => (g === B ? r.step(0.08, 0.15, 0.01) : g === A ? r.step(0.55, 0.59, 0.01) : r.step(0.51, 0.54, 0.01)))], all = [...rows, crossRow], names = all.map((z) => z[0]);
      const xr = all.find((z) => z[0] === x[0]), good = F.indexOf(x[1]), cr = F.flatMap((g, i) => (g === B ? [] : [i + 1]));
      const nof = Object.fromEntries([0, 1, 2].filter((i) => i !== good).map((i) => [i, `On factor ${i + 1}, "${x[0]}" has a loading of only ${f2(xr[i + 1])}. That is weak.`]));
      const noc = Object.fromEntries(rows.map((z, i) => { const h = 1 + F.indexOf(Q[i][1]); return [i, `"${z[0]}" has only one high loading: ${f2(z[h])} on factor ${h}. A cross-loading means two high loadings in one row.`]; }));
      const N = [A, B, C], hiQ = { [A]: `"${a1}" and "${a2}" load`, [B]: `"${b1}" and "${b2}" load`, [C]: `"${c1}" loads` };
      const non = Object.fromEntries(N.map((g, i) => [i, `${g} fits factor ${F.indexOf(g) + 1}, because ${hiQ[g]} high there. You were asked about factor 1.`]).filter(([i]) => N[i] !== F[0]));
      return { q: 'Loadings after rotation. The factors have no names yet.', table: table(['Question', 'Factor 1', 'Factor 2', 'Factor 3'], all.map((z) => [z[0], ...z.slice(1).map(f2)])),
        parts: [{ label: `Where does "${x[0]}" belong?`, o: ['Factor 1', 'Factor 2', 'Factor 3'], a: good, no: nof, why: `Its highest loading is ${f2(xr[good + 1])} on factor ${good + 1}. A question belongs to the factor with its highest loading.` }, { label: 'Which question has a cross-loading?', o: names, a: names.indexOf(both), no: noc, why: `"${both}" has two high loadings: ${f2(crossRow[cr[0]])} on factor ${cr[0]} and ${f2(crossRow[cr[1]])} on factor ${cr[1]}. Think about dropping it.` }, { label: 'What is a good name for factor 1?', o: N, a: N.indexOf(F[0]), no: non, why: `On factor 1, ${hiQ[F[0]]} highest. This is about ${F[0].toLowerCase()}.` }], hint: 'Go row by row and find the highest number. Two high numbers in one row = cross-loading.' }; }, true),
    order('6-steps', 'The steps of a factor analysis', 'Put the steps in the right order.', ['Check KMO and Bartlett', 'Choose the number of factors', 'Rotate the factors', 'Read the loadings and name the factors', "Check each group with Cronbach's alpha"], 'First you check if the data is good enough. You rotate the factors you decided to keep, and you can only name them after the loadings are easy to read. Alpha comes last, because you must know the groups first.', 'You must know how many factors you keep before you rotate them. Cronbach needs finished groups.', [
      [0, 1, 'You chose the number of factors before you checked the data. If KMO is too low, you do not do the factor analysis at all. So check first.'],
      [1, 2, 'You rotated before you chose the number of factors. You only rotate the factors that you keep, so decide first how many.'],
      [2, 3, 'You named the factors before the rotation. Before it, every question loads a bit on everything, so you cannot see the groups well.'],
      [3, 4, "You checked Cronbach's alpha before you read the loadings. Alpha checks one group of questions, and only the loadings tell you which questions are in the group."]]),
  ],
  cards: [
    ['KMO: lowest value you accept', '<b>0.50</b>. From 0.80 it is really good.', 1],
    ["Bartlett's test: which p do you want?", '<b>Below 0.05</b>. You want to reject "no correlation".', 1],
    ['Kaiser rule', 'Keep factors with an <b>eigenvalue above 1</b>.', 1],
    ['Communality: how to get it, and the limit', 'Square the loadings and add them up. Above <b>0.50</b>.', 1],
    ['Varimax or promax: which one lets factors correlate?', 'Promax (oblique). Varimax keeps them uncorrelated.'],
    ['How many people for a factor analysis?', 'About <b>10 per question</b>.', 1],
  ],
};
