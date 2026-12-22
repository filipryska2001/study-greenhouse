// Unit 2: collecting data (sampling and questionnaires)
import { mc, mcg, read, order } from '../kit.js';

export default {
  n: 2, id: 'collect', title: 'Collecting data', blurb: 'Who to ask, how many to ask, and how to write survey questions that work.',
  lesson: [
    { t: 'You ask some to learn about all', c: '2-population', h: `
      <p>The <b>population</b> is everybody you want to say something about. For Solsikke Bikes: all e-bike owners in Germany.</p>
      <p>You cannot ask them all. So you ask a smaller group, the <b>sample</b>. The list you pick people from is the <b>sampling frame</b>, for example a list of all registered customers.</p>
      <p>A good sample is <b>representative</b>: it looks like the population, only smaller.</p>
      <div class="imaex">Tasting one spoon of soup is enough to know the pot, <b>if you stir first</b>. A sample works the same way.</div>` },
    { t: 'Samples where chance decides', c: '2-stratified', h: `
      <p>In a <b>probability sample</b>, chance picks the people, and everybody has a known chance to be picked. This is the best way to be able to speak for the whole population.</p>
      <ul><li><b>Simple random</b>: pull names from a hat.</li>
      <li><b>Systematic</b>: start at a random name, then take every 10th name on the list.</li>
      <li><b>Stratified</b>: split people into groups first (for example countries), then draw at random <b>from every group</b>.</li>
      <li><b>Cluster</b>: split into many small areas (for example shops), pick <b>some areas</b> at random and ask people there.</li></ul>` },
    { t: 'Samples where you decide', c: '2-snowball', h: `
      <p>In a <b>non-probability sample</b>, chance does not pick the people. It is cheap and fast, but you must be careful when you speak for the whole population.</p>
      <ul><li><b>Convenience</b>: the people who are easy to reach, like your friends.</li>
      <li><b>Judgement</b>: you pick people you think are right, like experts.</li>
      <li><b>Quota</b>: you decide "50 men and 50 women" and then take whoever comes first.</li>
      <li><b>Snowball</b>: each person sends you on to the next one. Good for people who are hard to find.</li></ul>
      <p>Student surveys are nearly always convenience samples. That is fine if you <b>say so</b> in the report as a limit of your study.</p>` },
    { t: 'More answers do not fix a bad sample', c: '2-bias', h: `
      <p>There are two different kinds of error:</p>
      <ul><li><b>Sampling error</b>: by chance your sample is a bit different from the population. A <b>bigger</b> sample makes this smaller.</li>
      <li><b>Bias</b>: something pushes your result to one side again and again. A bigger sample does <b>not</b> help.</li></ul>
      <p>A common bias is <b>non-response bias</b>: the people who do not answer are different from those who do. For example, only the happy customers answer.</p>
      <p>You cannot see what people would have said if they never answer. But people who answer late, after a reminder, almost did not answer. So they are probably a bit like the ones who never do. The usual check is to compare <b>early and late answers</b>. If they look alike, that is a good sign.</p>
      <div class="imaex"><b>Response rate</b> = answers you can use ÷ people you asked. 240 answers from 1,200 people: 240 ÷ 1,200 = 0.20 = 20%. Empty answers do not count as answers you can use.</div>` },
    { t: 'Write questions that people understand', c: '2-double', h: `
      <ul><li><b>One thing at a time.</b> "The bike is fast and cheap" asks two things. This is a <b>double-barrelled</b> question.</li>
      <li><b>Do not push.</b> "Do you agree that our great bikes are safe?" is a <b>leading</b> question. It pushes people to say yes.</li>
      <li><b>Use easy words</b> and no "not" inside the question.</li>
      <li><b>Be exact.</b> "Often" is a <b>vague</b> word: it means different things to different people. "How many times last month?" is better.</li>
      <li>Easy questions first. Personal ones (age, income) last.</li></ul>
      <p>Always do a <b>pretest</b>: let a few people try the survey before you send it out. Then you can still fix unclear questions.</p>
      <p>The whole plan has six steps:</p>
      <ol><li>Decide what you want to know.</li>
      <li>Choose the people you want to ask. This comes before the questions, because the words and the language must fit these people.</li>
      <li>Write the questions and scales.</li>
      <li>Translate, and translate back. One person translates the survey, for example from English to Polish. Another person translates it back to English. If the two English texts differ, the translation has a mistake.</li>
      <li>Pretest, in the languages you will use.</li>
      <li>Send out the survey.</li></ol>` },
    { t: 'Answer scales, and one hidden trap', c: '2-cmb', h: `
      <p>A <b>Likert scale</b> lets people say how much they agree, often from 1 (not at all) to 7 (fully). Label the scale clearly and give it the same distance on both sides of the middle.</p>
      <p>The trap is called <b>common method bias</b>. When the same person answers everything, in the same survey, at the same time, the answers can hang together just because of the method. For example, a person in a good mood gives high numbers everywhere. Then a link looks stronger than it is.</p>
      <p>The best help: get the <b>outcome</b> from another source. The outcome is the result you want to explain, here loyalty. If trust comes from the survey and loyalty from real sales numbers, the two no longer share the same method.</p>
      <p>These things also help a bit, but all answers still come from the same person:</p>
      <ul><li>Promise that answers are <b>anonymous</b> (nobody sees who said what). Then people are more honest.</li>
      <li>Use different scale types and mix the order of the questions. Then people must think again and do not just repeat their last answer.</li></ul>` },
  ],
  items: [
    mc('2-population', 'Solsikke Bikes wants to know what all its Polish customers think. It asks 300 of them. What are the 300 called?', 'The sample', [
      ['The population', 'The population is everybody you want to speak about: all Polish customers.'],
      ['The sampling frame', 'The sampling frame is the list you pick people from.'],
      ['The indicators', 'Indicators are the questions that measure a construct.']],
      'The sample is the smaller group you really ask. The population is all Polish customers.', 'Is it all of them or only a part?'),
    mc('2-frame', 'What is a sampling frame?', 'The list you pick people from', [
      ['The number of people who answer', 'That is the number of responses.'],
      ['The time when you send the survey', 'That is only the timing.'],
      ['The group of questions in the survey', 'That is the questionnaire.']],
      'For example a customer list or a business register. If people are missing on the list, they can never be in your sample.', 'Before you can pick somebody, you need something to pick from.'),
    mc('2-stratified', 'You want to be sure that all four countries are in your sample. You split customers by country and draw 100 at random from each. What is this?', 'Stratified sampling', [
      ['Cluster sampling', 'In cluster sampling you pick only <b>some</b> of the groups. Here you draw from <b>every</b> group.'],
      ['Quota sampling', 'Quota also has fixed numbers per group, but the people are not drawn at random.'],
      ['Systematic sampling', 'Systematic means every 10th (or 20th) name on a list.']],
      'Groups first, then a random draw from <b>every</b> group. That is stratified.', 'Do you use all the groups or only some? Is it random inside the group?'),
    mc('2-cluster', 'A chain has 200 shops. You pick 15 shops at random and ask all customers who come in. What is this?', 'Cluster sampling', [
      ['Stratified sampling', 'Stratified would take people from <b>all</b> 200 shops. Here you only use 15.'],
      ['Snowball sampling', 'In snowball sampling, one person sends you on to the next.'],
      ['Judgement sampling', 'In judgement sampling you choose by your own opinion. Here chance picks the shops.']],
      'You pick some groups (shops) at random and ask people only there. It saves travel and money.', 'Are all shops used, or only some?'),
    mc('2-snowball', 'You need to reach founders who moved their firm from Syria to Denmark. No list exists. Each founder gives you the name of another. Which sampling is this?', 'Snowball sampling', [
      ['Quota sampling', 'Quota means you fill fixed numbers per group.'],
      ['Simple random sampling', 'For this you need a list to draw from. There is no list here.'],
      ['Cluster sampling', 'Cluster means picking whole areas at random.']],
      'The sample grows like a snowball, from person to person. It is good for groups that are hard to find, but it is not random.', 'Think of how the sample grows.'),
    mc('2-quota', 'What is the main difference between quota and stratified sampling?', 'Only stratified draws people at random', [
      ['Only quota sampling uses groups of people', 'Both use groups.'],
      ['Only quota works with more than two groups', 'Both can have many groups.'],
      ['Only stratified needs a survey with a scale', 'The scale has nothing to do with it.']],
      'Both fill groups. In stratified sampling chance picks the people inside the group. In quota sampling you take the ones you can get.', 'Who or what picks the people inside each group?'),
    mc('2-bias', 'Your survey is only online, and older customers do not see it. You double the sample size. What happens to this problem?', 'It stays the same', [
      ['It gets half as big', 'A bigger sample makes <b>chance</b> error smaller, but this error does not come from chance.'],
      ['It goes away fully', 'Older customers are still missing, no matter how many young ones you add.'],
      ['It turns into chance', 'It still pushes the result to the same side every time.']],
      'This is bias. You only get more of the same wrong mix. You must change <b>how</b> you reach people, not how many.', 'Would the older customers now see the survey?'),
    mc('2-samplerror', 'What makes the sampling error smaller?', 'A bigger random sample', [
      ['A longer questionnaire', 'More questions do not make the sample more like the population. They may make people stop.'],
      ['A leading question', 'A leading question makes the answers worse.'],
      ['A smaller population', 'You cannot choose this, and it has almost no effect.']],
      'Sampling error is chance. With more people, chance evens out.', 'Sampling error comes from chance.'),
    mc('2-double', 'What is wrong with this question? "Our staff are friendly and fast."', 'It asks two things at the same time', [
      ['It uses words that are hard to understand', 'The words are easy.'],
      ['It has no answer options for the people', 'The scale is not shown here, but that is not the problem with the sentence.'],
      ['It is too short to be used in a survey', 'Short is good.']],
      'This is double-barrelled. What should somebody answer if the staff are friendly but slow? Make two questions out of it.', 'What do you answer if the staff are friendly but slow?'),
    mc('2-leading', 'Which question is <b>leading</b>?', 'How much do you like our new, safer brakes?', [
      ['How safe do you feel on your bike?', 'This is neutral. It does not push the person to an answer.'],
      ['How many times did you ride last week?', 'This is neutral and exact.'],
      ['Which brand of bike did you buy last?', 'This is a neutral question about a fact.']],
      'The word "safer" already tells people what to think, and "like" pushes to a good answer.', 'Which one tells you what to think?'),
    mc('2-pretest', 'Why do you pretest a survey with a few people?', 'To find unclear questions before you send it', [
      ['To get the first results you can report', 'Pretest answers are normally not part of the results.'],
      ['To make the sample size a little bigger', 'A few extra answers do not matter. The goal is a better survey.'],
      ['To test if the hypotheses are supported', 'You need the full data for that.']],
      'People show you which questions they do not understand, and if the survey takes too long. After you send it, it is too late.', 'What can you still change at this point?'),
    mc('2-cmb', 'Every person answers all questions in one survey at one time. Which problem can this give?', 'Common method bias', [
      ['A too low response rate', 'The response rate depends on how many people answer.'],
      ['A formative measure', 'Formative is a way to build a construct. It is not a problem with the survey.'],
      ['A cluster sample', 'This is a way to pick people.']],
      'The answers can hang together only because of the shared method. Then the links look stronger than they really are.', 'The same person, the same method, the same time.'),
    mc('2-cmbfix', 'What is the best way to lower common method bias?', 'Get the outcome from another source', [
      ['Ask more people the same questions', 'More people with the same method have the same bias.'],
      ['Put all questions about one idea first', 'This can make the problem bigger.'],
      ['Ask people to give their full name', 'Then people answer in a "nice" way. Anonymous is better.']],
      'If loyalty comes from real sales data and trust comes from the survey, the shared method is gone.', 'The problem is that everything comes from the same place.'),
    mc('2-nonresp', 'How can you check for non-response bias?', 'Compare early answers with late answers', [
      ['Calculate the average of all answers', 'The average says nothing about the people who are missing.'],
      ['Count how many questions are in the survey', 'This says nothing about who did not answer.'],
      ['Delete all the answers that came in late', 'Then you lose data and make the problem worse.']],
      'People who answer late (after a reminder) are a bit like the people who never answer. If early and late answers look alike, that is a good sign.', 'Which people are most like those who never answer?'),
    mcg('2-rate', 'Response rate', (r) => {
      const sent = r.pick([400, 500, 800, 1000, 1200, 1500]), pc = r.pick([15, 20, 25, 30]), bad = sent * 0.05, use = sent * pc / 100, back = use + bad;
      return { q: `You send a survey to ${sent.toLocaleString('en-US')} people. ${back} come back, but ${bad} of them are empty and cannot be used. What is the response rate of usable answers?`, right: `${pc}%`, wrong: [[`${pc + 5}%`, `This counts the ${bad} empty ones too. Take them away first.`], [`${100 - pc}%`, 'This is the share that did <b>not</b> give a usable answer.'], [`${pc / 5}%`, 'Check the division: usable answers ÷ people you asked.']],
        why: `Usable answers: ${back} − ${bad} = ${use}. Response rate: ${use} ÷ ${sent.toLocaleString('en-US')} = ${pc}%.`, hint: 'First take away the empty ones. Then divide by the number of people you asked.' }; }),
    read('2-types', 'Random or not?', (r) => {
      const all = r.shuffle([['Every 20th name on the customer list', 0, 'Systematic sampling. It counts as a probability sample.'], ['You ask people in your own study group', 1, 'Convenience sampling. You take the people who are easy to reach.'], ['A computer draws 200 names from the full list', 0, 'Simple random sampling. Chance decides.'], ['You stop when you have 50 men and 50 women', 1, 'Quota sampling. You take the first ones who fit.'], ['You pick five experts you think know the most', 1, 'Judgement sampling. You decide, not chance.'], ['You draw 80 firms at random inside each country', 0, 'Stratified sampling. Chance decides inside each group.']]).slice(0, 4);
      return { q: 'Is it a probability sample (chance decides) or not?', parts: all.map(([label, a, why]) => ({ label, o: ['Probability', 'Not probability'], a, why })), hint: 'Ask: does chance pick the people, or does a person pick them?' }; }),
    read('2-fix', 'Find the problem in the question', (r) => {
      const all = r.shuffle([['"The app is easy and looks good."', 0, 'Two things in one question: easy, and looks good.'], ['"Don\'t you agree that service matters most?"', 1, 'The question pushes people to say yes.'], ['"Do you ride often?"', 2, '"Often" means different things to different people. Ask how many times a week.'], ['"Were you happy with the price and the delivery?"', 0, 'Two things in one question: price and delivery.'], ['"How good was our excellent support team?"', 1, 'The word "excellent" tells people what to think.'], ['"Do you have a high income?"', 2, 'What is "high"? Give groups with numbers.']]).slice(0, 4);
      return { q: 'What is the main problem with each question?', parts: all.map(([label, a, why]) => ({ label, o: ['Two things in one', 'Leading', 'Vague word'], a, why })), hint: 'Look for "and", for words that push you, and for words that everybody understands in their own way.' }; }),
    order('2-order', 'Plan a survey', 'Put the steps in the right order.', ['Decide what you want to know', 'Choose the people you want to ask', 'Write the questions and scales', 'Translate, and translate back', 'Pretest with a few people', 'Send out the survey'],
      'You test the survey in the languages you will use, so the translation comes before the pretest.', 'You can only pretest what is already written and translated.'),
  ],
  cards: [
    ['Stratified or cluster: which one uses all the groups?', 'Stratified: draw people from <b>every</b> group. Cluster: draw <b>some</b> groups and ask people there.'],
    ['Can a bigger sample remove bias?', 'No. It only makes the chance error (sampling error) smaller.'],
    ['What is a double-barrelled question?', 'A question that asks two things at once: "friendly and fast".'],
    ['What is common method bias?', 'Answers hang together only because the same person answers everything in the same way at the same time.'],
    ['Response rate', 'Usable answers ÷ people you asked.'],
  ],
};
