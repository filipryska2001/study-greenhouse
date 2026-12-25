// Unit 1: how research works in international business
import { mc, mcg, read, order } from '../kit.js';

export default {
  n: 1, id: 'research', title: 'How research works', blurb: 'Questions, theory, hypotheses, and what is special when you study several countries.',
  lesson: [
    { t: 'Start with one clear question', c: '1-rq', h: `
      <p>This course is about finding answers with data. Every study starts with a <b>research question</b>: one clear question that data can answer.</p>
      <p>We follow one made-up firm through the whole course. <b>Solsikke Bikes</b> is a Danish e-bike firm. It sells in Denmark, Germany, Poland and Spain, and it wants to know why some customers stay and others leave.</p>
      <div class="imaex"><b>Too wide:</b> "What do customers want?"<br><b>Good:</b> "Are e-bike customers in Germany and Poland more loyal when they trust the brand more?"</div>
      <p>The good question names <b>who</b> you study (e-bike customers in two countries) and <b>which things</b> you connect (trust and loyalty).</p>
      <p>Two kinds of questions do not work. "Is loyalty a good thing?" asks for an opinion. "Should we open a new shop?" asks for a decision. Data can help you decide, but it cannot answer such a question directly.</p>` },
    { t: 'From theory to data, or from data to theory', c: '1-deductive', h: `
      <p>A <b>theory</b> is an explanation of how things hang together. For example: people stay with a brand they trust, because changing feels risky. A theory drawn as boxes and arrows is often called a <b>model</b>.</p>
      <ul><li><b>Deductive</b> research starts with a theory and tests it with data. This is the main way in this course.</li>
      <li><b>Inductive</b> research starts with data (for example interviews) and builds a new theory from it.</li></ul>
      <p>A <b>hypothesis</b> is a clear statement you can test: "The more customers trust the brand, the more loyal they are." It names two things and says the direction (more goes with more, or more goes with less). More goes with more is a <b>positive</b> direction. More goes with less is a <b>negative</b> direction. The data can support it or not support it. Data never <i>proves</i> a hypothesis for all time.</p>
      <p>A deductive survey study goes in this order: research question, theory and hypotheses, plan the design and the survey, collect the data, analyse the data, report the results. The <b>design</b> is the plan for the study: who you ask, when and how. The hypotheses come before the survey, because they tell you what you must ask about.</p>` },
    { t: 'Numbers or words, new data or old data', c: '1-secondary', h: `
      <ul><li><b>Quantitative</b> research uses numbers from many people. It answers "how much" and "how strong".</li>
      <li><b>Qualitative</b> research uses words, for example interviews with a few people. It answers "why" and "how".</li></ul>
      <p>Your data can also be new or old:</p>
      <ul><li><b>Primary data</b>: you collect it yourself for your own question, like your own survey.</li>
      <li><b>Secondary data</b>: somebody else collected it for another reason, like numbers from Eurostat (the statistics office of the EU) or a firm's yearly report. It is fast and cheap, but it may not fit your question well.</li></ul>` },
    { t: 'Three kinds of studies', c: '1-causal', h: `
      <ul><li><b>Exploratory</b>: you know little and look around. Example: ten interviews about why people buy e-bikes.</li>
      <li><b>Descriptive</b>: you describe how things are. Example: 42% of the customers are over 50.</li>
      <li><b>Causal</b>: you want to know if X <i>makes</i> Y change. X is the cause and Y is the result. Example: does free service (X) make people buy again (Y)?</li></ul>
      <p>To say "X causes Y" you need three things: X and Y move together, X comes <b>before</b> Y, and no <b>third thing</b> (a <b>confounder</b>) explains both. An <b>experiment</b> is the best way to check this. You split people into two groups by chance and change only one thing for one group. The group without the change is the <b>control group</b>. With enough people, chance makes the groups almost alike in everything else. So if they differ clearly afterwards, the one thing you changed is the best explanation. In unit 4 you learn to test if a difference is bigger than luck.</p>
      <p>One survey at one time (<b>cross-sectional</b>) only shows that things are linked. If you ask the same people again later (<b>longitudinal</b>), you also see what came first.</p>
      <div class="imaex">Ice cream sales and drowning accidents go up together. Ice cream does not cause drowning. The third thing is hot weather.</div>` },
    { t: 'Things you cannot see: constructs', c: '1-construct', h: `
      <p>A <b>variable</b> is anything that can differ from person to person, like age, country or trust.</p>
      <p>Trust and loyalty are real, but you cannot measure them with a ruler. Such a hidden thing is called a <b>construct</b> (or <b>latent variable</b>; latent means hidden).</p>
      <p>You measure it through questions you <i>can</i> see the answers to. These are called <b>indicators</b> or <b>items</b>. For trust: "This brand keeps its promises", rated from 1 to 7.</p>
      <p>A good measure is two things:</p>
      <ul><li><b>Reliable</b>: it gives a steady result when you measure again.</li><li><b>Valid</b>: it really measures the thing you want.</li></ul>
      <div class="imaex">A scale that always shows 2 kg too much is reliable (steady) but not valid (wrong).</div>
      <p>A measure that jumps around cannot measure the right thing well. So you need reliability first, but reliability alone is not enough.</p>` },
    { t: 'What is special with several countries', c: '1-equiv', h: `
      <p>International research has one extra problem. A question can mean different things in different countries. If you compare the countries anyway, the numbers do not mean the same thing. It is like comparing apples with oranges.</p>
      <p>So you check for <b>equivalence</b>: does the idea exist in both places, and is it measured in the same way?</p>
      <ul><li><b>Translation</b>: use <b>back-translation</b>. One person translates to Polish, another translates back to English, and you compare the two English texts.</li>
      <li><b>Answer style</b> (<b>response style</b>): in some countries people often pick the ends of a scale, in others they stay in the middle.</li>
      <li><b>Etic</b> = one measure used in all countries. <b>Emic</b> = a measure made for one culture, with ideas that people in that culture use themselves. Example: the same five trust questions in all four countries are etic. A trust question about something that only matters in Poland is emic.</li></ul>` },
  ],
  items: [
    mc('1-rq', 'Which one is the best research question for a survey study?', 'Are German e-bike customers more loyal when they trust the brand more?', [
      ['What do customers all over the world really want?', 'This is far too wide. It does not say who you study or what you connect.'],
      ['Should our firm open a new shop in Berlin next year, or wait one more year?', 'This is a decision for the manager. Research can help with it, but data cannot answer it directly.'],
      ['Is customer loyalty a good thing for firms and for people?', 'This asks what is good, and that is an opinion. Data can show how things are, but not what people should find good.']],
      'It names who you study (German e-bike customers) and which two things you connect (trust and loyalty). So you can collect data and test it.', 'A good question says who you study and which things you connect.'),
    mc('1-deductive', 'You take a known theory, write hypotheses from it, and test them with a survey. What is this way of working called?', 'Deductive', [
      ['Inductive', 'Inductive goes the other way: it starts with data and builds a theory from it.'],
      ['Making a theory', 'The theory is already there. You only test it.'],
      ['Asking a research question', 'The question is the first step of a study. It is not the name of this way of working.']],
      'Deductive goes from theory down to data. Memory trick: <b>D</b>eductive = <b>d</b>own from theory to data.', 'Ask yourself: what comes first, the theory or the data?'),
    mc('1-inductive', 'A student does 12 open interviews with export managers. From the interviews they build a new theory (drawn as a model) of how trust grows. Which approach is this?', 'Inductive', [
      ['Deductive', 'Deductive would start with a finished model and test it. Here the model comes at the end.'],
      ['Causal', 'A causal study tests if one thing makes another thing change. Here nothing is tested yet. The student builds a new model from interviews.'],
      ['Quantitative', 'Quantitative research works with numbers from many people. Here you have words from 12 open interviews, so the data is qualitative.']],
      'The data comes first and the theory comes last. That is inductive.', 'What comes first here, the data or the theory?'),
    mc('1-secondary', 'Which of these is secondary data?', 'Export numbers you download from Eurostat', [
      ['Answers from your own online survey', 'You collected this yourself for your own question. That is primary data.'],
      ['Notes from interviews you did last week', 'You did the interviews yourself, so this is primary data.'],
      ['Results of an experiment you ran in a shop', 'You ran it yourself for your own question. That is primary data.']],
      'Somebody else (Eurostat) collected the numbers, and for another reason than yours. That makes it secondary data.', 'Who collected the data first: you or somebody else?'),
    mc('1-secondary-risk', 'What is the most common problem with secondary data?', 'It may not measure exactly what you need', [
      ['It always takes longer to get than a survey', 'It is the other way round. Secondary data is normally faster and cheaper.'],
      ['It can never be used in a scientific study', 'It can. Researchers use it a lot, for example trade numbers in studies of countries. You only have to check if it fits your question.'],
      ['It only exists as text and never as numbers', 'It can be text or numbers. A lot of it is numbers, like export data from Eurostat.']],
      'It was collected for another reason. So the definitions, the year or the group of people may not fit your question.', 'Think about why somebody else collected it.'),
    mc('1-causal', 'Shops with more staff also sell more. Why can you <b>not</b> yet say that more staff causes higher sales?', 'Shop size could explain both', [
      ['The two things do not move together', 'They do move together: shops with more staff also sell more. But moving together is only the first of three rules for a cause.'],
      ['Sales can never be measured with numbers', 'You can measure sales with numbers, for example in euro per month. The problem is that something else can be behind both staff and sales.'],
      ['A cause can only be found with interviews', 'Interviews can give you ideas about causes, but they cannot test them. An experiment is the best way to check a cause.']],
      'A third thing can be behind both. Big shops have more staff <b>and</b> more sales. You must rule this out before you say "causes".', 'Remember the ice cream example. Is there a third thing?'),
    mc('1-cause3', 'Which of these is <b>not</b> needed to say that X causes Y?', 'X and Y have the same unit', [
      ['X comes before Y in time', 'This is needed, because a cause must come before its effect. You had to find the one that is <b>not</b> needed.'],
      ['X and Y move together', 'This is needed. If they do not move together, you have no sign of a link. You had to find the one that is <b>not</b> needed.'],
      ['No third thing explains both', 'This is needed. Think of ice cream and drowning: hot weather is behind both. You had to find the one that is <b>not</b> needed.']],
      'Units do not matter. Money (kr) can cause a change in trust (1 to 7). You need: they move together, X comes first, and no third thing.', 'There are three rules for a cause. One option is not on the list.'),
    mc('1-experiment', 'Which method is best for showing that free delivery <b>causes</b> more orders?', 'Give free delivery to a random half of the customers', [
      ['Ask 500 customers if they like free delivery', 'This tells you what people like, not what makes them order.'],
      ['Interview ten managers about free delivery', 'The managers tell you what they think. This gives you ideas, but it does not show what customers really do with free delivery.'],
      ['Compare orders with another firm that already has free delivery', 'The two firms differ in many other ways, so a third thing can explain it.']],
      'This is an experiment. Chance decides who gets free delivery, so the two halves are almost alike in everything else. A clear difference in orders then most likely comes from the free delivery.', 'Look for the option where only one thing is different between two groups.'),
    mc('1-construct', 'Which of these is a construct (a latent variable)?', 'Trust in a brand', [
      ['Age in years', 'Age is not hidden. You can ask for it directly with one question. A construct is something you cannot see or count.'],
      ['Number of bikes sold', 'You can count sold bikes directly. A construct is something you cannot see or count.'],
      ['Price of a bike in euro', 'You can read this directly from the price tag. A construct is something you cannot see or count.']],
      'You cannot see or count trust directly. You need several questions to catch it.', 'Which one can you not see or count directly?'),
    mc('1-relval', 'A survey question gives almost the same result every time, but it measures price feelings and not trust as planned. What is true?', 'It is reliable but not valid', [
      ['It is valid but not reliable', 'It is the other way round. Steady = reliable. Measuring the wrong thing = not valid.'],
      ['It is both reliable and valid', '"Reliable" is right, because the results are steady. But it measures the wrong thing, so it is not valid.'],
      ['It is neither reliable nor valid', '"Not valid" is right, because it measures the wrong thing. But it gives steady results, so it is reliable.']],
      'Steady results = reliable. But it does not measure the right thing, so it is not valid.', 'Reliable = steady. Valid = the right thing.'),
    mc('1-equiv', 'You compare trust in Denmark and Spain. What must you check before you compare the numbers?', 'That the questions mean the same in both countries', [
      ['That the average trust is the same in both countries', 'The averages may differ. That is what you want to find out.'],
      ['That both countries have the same number of people', 'A big and a small country can be compared well. The size does not change what a question means to people.'],
      ['That all people answer in English and not in their own language', 'People should answer in the language they know best. Then you need a good translation.']],
      'This is called equivalence. If the questions mean different things, a difference in the numbers can come from the questions and not from trust.', 'Think of apples and oranges.'),
    mc('1-backtrans', 'What is back-translation used for?', 'To find mistakes in a translated survey', [
      ['To make the survey shorter to answer', 'Back-translation does not remove any question, so the survey stays just as long. It checks if the words still mean the same.'],
      ['To turn text answers into numbers', 'That is called coding: you give every kind of answer a number, for example 1 = yes and 2 = no. It has nothing to do with translation.'],
      ['To get more people to answer it', 'People never see the back-translation, so it does not bring you more answers. It is a check for you: is the translated text right?']],
      'One person translates the survey, and another translates it back. Where the two texts differ, the translation has a problem.', 'Compare the first text with the one that comes back.'),
    mc('1-emic', 'A researcher uses the same trust questions in ten countries, so the results can be compared. What is this called?', 'An etic approach', [
      ['An emic approach', 'Emic means a measure made for one culture only. Here the same questions are used in ten countries.'],
      ['An inductive approach', 'Inductive means that you build a theory from data. The question here is another one: does every country get the same questions or its own?'],
      ['A causal approach', 'Causal means that you test if one thing makes another thing change. Here the point is that all countries get the same questions.']],
      'Etic = one shared measure for all cultures. Emic = made for one culture.', 'Is this measure made for one culture or for all? Which word stands for that?'),
    mcg('1-hyp', 'Is it a good hypothesis?', (r) => {
      const [a, b] = r.pick([['trust', 'loyalty'], ['service quality', 'satisfaction'], ['a fair price', 'the wish to buy again'], ['export experience', 'export sales']]);
      return { q: 'Which sentence is a good hypothesis?', right: `The higher the ${a.replace(/^a /, '')}, the higher ${b === 'loyalty' || b === 'satisfaction' ? 'the ' + b : b}.`.replace('The higher the fair price', 'The fairer the price').replace('the higher the wish', 'the stronger the wish').replace('the higher export sales', 'the higher the export sales'),
        wrong: [[`How can firms work with ${a} and ${b}?`, 'This is a question. A hypothesis is a statement you can test.'], [`We should improve ${a} as soon as we can.`, 'This is advice. You cannot test it with data.'], [`${a[0].toUpperCase() + a.slice(1)} is important in many ways.`, 'This is too vague. It does not say what it is linked to or in which direction.']],
        why: 'It is a statement, it links two things, and it says the direction (higher goes with higher). So data can support it or not.', hint: 'A hypothesis is a statement with two things and a direction.' }; }),
    read('1-types', 'Name the type of study', (r) => {
      const all = r.shuffle([
        ['Ten open talks with customers to find out what bothers them', 0, { 1: 'Descriptive tells how things are in numbers, for example how many customers have a problem. Here you do not know the problems yet.', 2: 'Causal means you test if one thing makes another thing change. Open talks do not test anything yet.' }],
        ['Counting how many customers are over 50 years old', 1, { 0: 'Exploratory means you look around for first ideas. Here you already know what you want to count: customers over 50.', 2: 'Causal means you test if one thing makes another thing change. Counting people over 50 does not test any change.' }],
        ['Giving half of the shops a new sign and measuring if sales change', 2, { 0: 'Exploratory means you look around for first ideas. Here you already have a clear idea to test: does the new sign change sales?', 1: 'In a descriptive study you change nothing, you only tell how things are. Here you change the sign in half of the shops and watch what happens.' }],
        ['Reading online reviews to get first ideas', 0, { 1: 'Descriptive gives an exact picture of how things are, for example "42% are over 50". First ideas are not an exact picture yet.', 2: 'Causal means you test if one thing makes another thing change. Reading reviews does not test anything yet.' }],
        ['A report on the average price of e-bikes in four countries', 1, { 0: 'Exploratory means you know little and look for first ideas. Here you already know what to measure: the average price.', 2: 'Causal means you test if one thing makes another thing change. An average price does not tell you what causes the price.' }],
        ['Testing if a longer guarantee makes more people buy', 2, { 0: 'Exploratory means you look around for first ideas. Here you already have a clear idea to test: a longer guarantee makes more people buy.', 1: 'Descriptive only tells how things are, for example how many people buy. Here you want to know if the guarantee <b>makes</b> more people buy.' }]]).slice(0, 4);
      const y = ['You know little and look for ideas. That is exploratory.', 'It only describes how things are. That is descriptive.', 'It tests if one thing makes another thing change. That is causal.'];
      return { q: 'What type of study is each of these?', one: 'What type of study is this?<br><b>{x}</b>', parts: all.map(([t, a, no]) => ({ label: t, o: ['Exploratory', 'Descriptive', 'Causal'], a, no, why: y[a] })), hint: 'Looking for ideas = exploratory. Telling how things are = descriptive. Testing if X changes Y = causal.' }; }),
    order('1-steps', 'The steps of a study', 'Put the steps of a deductive survey study in the right order. Tap the first step first.', ['Write the research question', 'Read theory and write hypotheses', 'Plan the design and the survey', 'Collect the data', 'Analyse the data', 'Report the results'],
      'You must know the question before you read theory, and you need the hypotheses before you can write the survey questions. Then you collect, analyse and report the data, because each step needs the one before it.', 'Theory comes before data in a deductive study.', [
      [0, 1, 'You read theory before you had a research question. The question tells you which theory you need, so write it first.'],
      [1, 2, 'You planned the survey before you had hypotheses. The hypotheses tell you what to ask, so they come first.'],
      [2, 3, 'You collected data before you had a plan. You need the finished survey, and you must know who gets it, before you can collect answers.'],
      [3, 4, 'You analysed the data before you collected it. Without answers there is nothing to analyse.'],
      [4, 5, 'You reported the results before the analysis. The analysis gives you the results, so it comes first.']]),
  ],
  cards: [
    ['Deductive or inductive: which one starts with theory?', 'Deductive. It goes from theory to data. Inductive goes from data to theory.'],
    ['Primary or secondary data: who collected it?', 'Primary: you did, for your own question. Secondary: somebody else did, for another reason.'],
    ['Three things you need to say "X causes Y"', 'They move together, X comes first, and no third thing explains both.'],
    ['Reliable or valid: what is the difference?', 'Reliable = steady results. Valid = it measures the right thing.'],
    ['Etic or emic?', 'Etic = one measure for all cultures. Emic = made for one culture.'],
    ['What is a confounder?', 'A third thing that changes both X and Y. Then it looks as if X causes Y.'],
    ['What is a control group?', 'The group in an experiment that does not get the new thing. You compare with it.'],
    ['Cross-sectional or longitudinal?', 'Cross-sectional = one survey at one time. Longitudinal = the same people again later.'],
    ['What is a response style?', 'A habit in how people use a scale, for example always picking the ends or the middle.'],
  ],
};
