// Unit 6: factor analysis
import { mc, mcg, cal, read, order, table, f2, f3 } from '../kit.js';
import { scree } from '../figs.js';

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
      ['Compare the mean of three or more groups', 'This is what ANOVA does.'],
      ['Predict one outcome from many predictors', 'This is what regression does.'],
      ['Find groups of customers who are alike', 'This is cluster analysis. It groups <b>people</b>. Factor analysis groups <b>questions</b>.']],
      'Questions that move together are put into one factor. 12 questions can become 3 topics.', 'What gets grouped: people or questions?'),
    mc('6-efacfa', 'You already have a theory that says which questions belong to which factor. You want to test if the data fits. What do you use?', 'Confirmatory factor analysis', [
      ['Exploratory factor analysis', 'Exploratory lets the data show the groups. You use it when you do not know them.'],
      ['An independent t-test', 'A t-test compares two means.'],
      ['A scree plot of the data', 'A scree plot helps you choose the number of factors.']],
      'You confirm (or not) a structure that you already have.', 'You want to confirm something.'),
    mcg('6-kmo', 'Read KMO and Bartlett', (r) => {
      const k = r.pick([0.38, 0.42, 0.46]), good = r.chance(0.5), g = r.pick([0.78, 0.84, 0.88]);
      return good
        ? { q: `You get <b>KMO = ${g}</b> and Bartlett's test with <b>p < 0.001</b>. What do you do?`, right: 'Go on, the data fits', wrong: [['Stop, because p is too small', 'Here a small p is good news. H0 says "no correlation", and you want to reject it.'], ['Stop, because KMO is not above 1', 'KMO can never be above 1. The lowest OK value is 0.50.'], ['Go on, but only with two factors', 'KMO and Bartlett do not tell you the number of factors.']], why: 'KMO is above 0.50 and Bartlett is significant. The questions are correlated enough.', hint: 'KMO should be 0.50 or higher. For Bartlett you want a small p.' }
        : { q: `You get <b>KMO = ${k}</b>. What does it mean?`, right: 'The data does not fit factor analysis', wrong: [['The data fits factor analysis very well', 'KMO must be 0.50 or higher. This is below.'], [`The factors explain ${Math.round(k * 100)}% of the data`, 'KMO is not the explained variance.'], ['You must keep only one factor', 'KMO does not tell you the number of factors.']], why: `${k} is below 0.50. The questions have too little in common.`, hint: 'The lowest KMO you accept is 0.50. Is this one high enough?' }; }),
    mc('6-bartlett', "What do you want to see in Bartlett's test before a factor analysis?", 'A p-value below 0.05', [
      ['A p-value above 0.05', 'Then you could not reject "no correlation", and factor analysis makes no sense.'],
      ['A p-value close to one', 'This would mean the questions have nothing in common.'],
      ['A p-value equal to KMO', 'These are two different checks.']],
      'H0 says that the questions are not correlated. You want to reject this.', 'H0: "the questions are not correlated". Do you want this to be true?'),
    mcg('6-kaiser', 'Kaiser rule', (r) => {
      const k = r.int(2, 4), hi = [4.2, 2.6, 1.8, 1.2].slice(0, k), all = [...hi, 0.91, 0.62, 0.44, 0.3].slice(0, 6);
      return { q: `You have ${k === 2 ? 10 : 12} questions. The six biggest eigenvalues are: <b>${all.map((x) => x.toFixed(2)).join(' · ')}</b>. How many factors do you keep with the Kaiser rule?`, right: String(k), wrong: [[String(k + 1), 'You counted 0.91 too. It is close to 1, but it must be <b>above</b> 1.'], ['6', 'Then you also keep the weak ones, and you have not made anything simpler.'], [String(k - 1), 'You stopped too early. Every value above 1 counts.']],
        why: `${k} values are above 1. A factor below 1 explains less than one single question.`, hint: 'Count the values above 1.' }; }),
    mc('6-eigen', 'Why do we drop factors with an eigenvalue below 1?', 'They explain less than one single question', [
      ['They always have a negative correlation with Y', 'There is no Y in factor analysis.'],
      ['They have too many people in their group', 'Factors group questions, not people.'],
      ['They have a p-value that is above 0.05', 'Eigenvalues have no p-value here.']],
      'You wanted to make things simpler. A factor that is worth less than one question does not help.', 'An eigenvalue is counted in "questions".'),
    mcg('6-scree', 'Read a scree plot', (r) => {
      const k = r.int(2, 3), v = k === 2 ? [3.9, 2.4, 0.8, 0.6, 0.5, 0.4] : [3.6, 2.5, 1.7, 0.6, 0.5, 0.4];
      return { q: 'How many factors does this scree plot suggest?', fig: scree(v, 'Only the six biggest are shown. Made-up data.'), right: `${k} factors`, wrong: [[`${k + 1} factors`, 'The next factor is already on the flat part of the line.'], ['1 factor', 'The next one is still high above the flat part.'], ['6 factors', 'Then you also keep the weak ones on the flat part.']],
        why: `After factor ${k} the line becomes flat. Also, ${k} eigenvalues are above 1. Both rules agree.`, hint: 'Find the place where the line becomes flat. Keep what comes before.' }; }),
    cal('6-explained', 'Explained variance of a factor', (r) => {
      const m = r.pick([8, 10, 12, 15]), e = r.step(2.1, 4.8, 0.1);
      return { q: `You have <b>${m}</b> questions. The first factor has an eigenvalue of <b>${e}</b>. How many percent of the variance does it explain?`, label: 'Explained variance in %', dp: 1, pct: true, steps: [{ t: 'Divide the eigenvalue by the number of questions', x: `${e} / ${m}` }, { t: 'Multiply by 100 to get percent. This is the share of all the differences between the answers that the first factor explains', x: '{1} * 100' }],
        mist: [[m / e, 'You turned it around. It is the eigenvalue divided by the number of questions.'], [e * 10, `You divided by 10, but there are ${m} questions.`]],
        hints: ['An eigenvalue is counted in questions. So compare it with the total number of questions.', `Eigenvalue = ${e}. Number of questions = ${m}.`] }; }),
    cal('6-comm', 'Communality', (r) => {
      const a = r.step(0.6, 0.85, 0.01), b = r.step(0.1, 0.35, 0.01), c = r.step(0.05, 0.2, 0.01);
      return { q: `A question loads on three factors: <b>${a}</b>, <b>${b}</b> and <b>${c}</b>. What is its communality?`, label: 'Communality (0 to 1)', dp: 3, steps: [{ t: 'Square the first loading', x: `${a}^2` }, { t: 'Square the second loading', x: `${b}^2` }, { t: 'Square the third loading', x: `${c}^2` }, { t: 'Add them up. If the result is above 0.50, the factors explain more than half of this question, and that is good', x: '{1} + {2} + {3}' }],
        mist: [[a + b + c, 'You added the loadings without squaring them first.'], [(a + b + c) ** 2, 'You added first and squared after. Square each one first, then add.'], [(a * a + b * b + c * c) / 3, 'Do not divide by 3. For a communality you only add.']],
        hints: ['Communality is how much of this question all the factors explain together.', `A squared loading is the share that one factor explains. The three loadings are ${a}, ${b} and ${c}.`] }; }),
    mc('6-loading', 'A question has loadings 0.12, 0.81 and 0.20 on three factors. Where does it belong?', 'To factor 2', [['To factor 1', '0.12 is almost nothing.'], ['To factor 3', '0.20 is weak. Look for the highest one.'], ['To all three factors', 'Only one loading is high.']],
      '0.81 is by far the highest loading. The other two are weak, so the question is clear.', 'Look for the highest loading.'),
    mc('6-cross', 'A question has loadings 0.58 on factor 1 and 0.55 on factor 2. What is the problem?', 'It has a cross-loading', [
      ['It has a too small sample', 'The sample size has nothing to do with this pattern.'],
      ['It has a negative loading', 'Both loadings are positive.'],
      ['It has no communality', 'It has: 0.58² + 0.55² = 0.64.']],
      'It belongs to both factors at the same time, so it is not clear what it measures. Think about dropping it.', 'It belongs to two places at the same time.'),
    mc('6-rotation', 'Why do you rotate the factors?', 'To make the loadings easier to read', [
      ['To explain more of the variance', 'The total explained variance stays the same.'],
      ['To get more people in the sample', 'Rotation does not touch the sample.'],
      ['To make the p-value smaller', 'Rotation is not a test.']],
      'After rotation each question loads high on one factor and low on the others. The total that is explained does not change.', 'What changes: the total, or how you see it?'),
    mc('6-varimax', 'You think that your factors "service" and "trust" are correlated. Which rotation fits?', 'Oblique, like promax or oblimin', [
      ['Orthogonal, like varimax', 'Varimax forces the factors to be uncorrelated.'],
      ['No rotation is allowed', 'Oblique rotation is made for this.'],
      ['Both give the same factors', 'They differ: only oblique lets factors correlate.']],
      'Oblique rotation lets the factors correlate. Varimax keeps them uncorrelated.', 'Which one allows correlation between factors?'),
    mc('6-pca', 'What is the difference between PCA and factor analysis?', 'PCA uses all variance, factor analysis only the shared part', [
      ['PCA groups people, and factor analysis groups the questions', 'Both work with questions. Cluster analysis groups people.'],
      ['PCA needs a theory first, and factor analysis never does', 'PCA needs no theory. Confirmatory factor analysis does.'],
      ['PCA works with names, and factor analysis with numbers', 'Both need numbers.']],
      'PCA wants to make the data smaller. Factor analysis looks for the hidden topic that the questions share.', 'One wants to shrink the data, the other looks for what questions share.'),
    read('6-table', 'Read a loading table', (r) => {
      const F = r.shuffle(['Service', 'Design', 'Price']), Q = r.shuffle([['Fast repair', 'Service'], ['Friendly staff', 'Service'], ['Nice colours', 'Design'], ['Looks modern', 'Design'], ['Good value', 'Price']]);
      const x = r.pick(Q), rows = Q.map(([q, f]) => [q, ...F.map((g) => (g === f ? r.step(0.72, 0.89, 0.01) : r.step(0.05, 0.24, 0.01)))]);
      const crossRow = ['Good guarantee', ...F.map((g) => (g === 'Design' ? 0.11 : g === 'Service' ? 0.56 : 0.53))], all = [...rows, crossRow], names = all.map((z) => z[0]);
      return { q: 'Loadings after rotation. The factors have no names yet.', table: table(['Question', 'Factor 1', 'Factor 2', 'Factor 3'], all.map((z) => [z[0], ...z.slice(1).map(f2)])),
        parts: [{ label: `Where does "${x[0]}" belong?`, o: ['Factor 1', 'Factor 2', 'Factor 3'], a: F.indexOf(x[1]), why: `Its highest loading is on factor ${F.indexOf(x[1]) + 1}.` }, { label: 'Which question has a cross-loading?', o: names, a: names.indexOf('Good guarantee'), why: 'Good guarantee loads 0.56 and 0.53 on two factors. Think about dropping it.' }, { label: 'What is a good name for factor 1?', o: ['Service', 'Design', 'Price'], a: ['Service', 'Design', 'Price'].indexOf(F[0]), why: `The questions with high loadings on factor 1 are about ${F[0].toLowerCase()}.` }], hint: 'Go row by row and find the highest number. Two high numbers in one row = cross-loading.' }; }),
    order('6-steps', 'The steps of a factor analysis', 'Put the steps in the right order.', ['Check KMO and Bartlett', 'Choose the number of factors', 'Rotate the factors', 'Read the loadings and name the factors', "Check each group with Cronbach's alpha"], 'You rotate the factors you decided to keep, and you can only name them after the loadings are easy to read.', 'You must know how many factors you keep before you rotate them. Cronbach needs finished groups.'),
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
