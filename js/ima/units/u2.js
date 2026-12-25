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
      <p>A <b>Likert scale</b> lets people say how much they agree, often from 1 (not at all) to 7 (fully). Label the scale clearly and make it <b>balanced</b>: the same number of answers on the good side and on the bad side, with the same distance to the middle. Every person must also find exactly one answer that fits. So write the age groups 18 to 29 and 30 to 39, not 18 to 30 and 30 to 40.</p>
      <p>The trap is called <b>common method bias</b>. When the same person answers everything, in the same survey, at the same time, the answers can hang together just because of the method. For example, a person in a good mood gives high numbers everywhere. Then a link often looks stronger than it is. (Sometimes it can also look weaker.)</p>
      <p>The best help: get the <b>outcome</b> from another source. The outcome is the result you want to explain, here loyalty. If trust comes from the survey and loyalty from real sales numbers, the two no longer share the same method.</p>
      <p>These things also help a bit, but all answers still come from the same person:</p>
      <ul><li>Promise that answers are <b>anonymous</b> (nobody sees who said what). Then people are more honest.</li>
      <li>Use different scale types and mix the order of the questions. Then people must think again and do not just repeat their last answer.</li></ul>` },
  ],
  items: [
    mc('2-population', 'Solsikke Bikes wants to know what all its Polish customers think. It asks 300 of them. What are the 300 called?', 'The sample', [
      ['The population', 'The population is everybody you want to speak about: all Polish customers.'],
      ['The sampling frame', 'The sampling frame is only the list you pick people from, for example the customer list. The 300 are the people you really asked.'],
      ['The indicators', 'Indicators are survey questions, not people. They measure a hidden thing like trust. The 300 are people.']],
      'The sample is the smaller group you really ask. The population is all Polish customers.', 'Is it all of them or only a part?'),
    mc('2-frame', 'What is a sampling frame?', 'The list you pick people from', [
      ['The number of people who answer', 'That is the number of responses. You only know it at the end. You need the sampling frame at the start, before you ask anybody.'],
      ['The time when you send the survey', 'That is only the timing of the survey. A sampling frame is about people: from which list do you pick them?'],
      ['The group of questions in the survey', 'That is the questionnaire. It is about what you ask. The sampling frame is about who you can ask.']],
      'For example a customer list or a business register. If people are missing on the list, they can never be in your sample.', 'Before you can pick somebody, you need something to pick from.'),
    mc('2-stratified', 'You want to be sure that all four countries are in your sample. You split customers by country and draw 100 at random from each. What is this?', 'Stratified sampling', [
      ['Cluster sampling', 'In cluster sampling you pick only <b>some</b> of the groups. Here you draw from <b>every</b> group.'],
      ['Simple random sampling', 'Then you would draw from one big list, and a small country could be missing. Here you draw inside each country.'],
      ['Systematic sampling', 'Systematic means that you take every 10th (or 20th) name on a list. Here you make groups by country first and then draw at random in each one.']],
      'Groups first, then a random draw from <b>every</b> group. That is stratified.', 'Do you use all the groups or only some? Is it random inside the group?'),
    mc('2-cluster', 'A chain has 200 shops. You pick 15 shops at random and ask all customers who come in. What is this?', 'Cluster sampling', [
      ['Stratified sampling', 'Stratified would take people from <b>all</b> 200 shops. Here you only use 15.'],
      ['Snowball sampling', 'In snowball sampling, one person sends you on to the next. Here chance picks the shops, and you ask everybody who comes in.'],
      ['Judgement sampling', 'In judgement sampling you choose by your own opinion. Here chance picks the shops.']],
      'You pick some groups (shops) at random and ask people only there. It saves travel and money.', 'Are all shops used, or only some?'),
    mc('2-snowball', 'You need to reach founders who moved their firm from Syria to Denmark. No list exists. Each founder gives you the name of another. Which sampling is this?', 'Snowball sampling', [
      ['Quota sampling', 'Quota means that you decide a number for each group, like 50 men and 50 women, and fill it. Here nobody set such numbers.'],
      ['Simple random sampling', 'For this you need a list to draw from. There is no list here.'],
      ['Cluster sampling', 'Cluster means that you pick some whole groups at random, like 15 shops. Here nothing is picked at random. One founder leads you to the next.']],
      'The sample grows like a snowball, from person to person. It is good for groups that are hard to find, but it is not random.', 'Think of how the sample grows.'),
    mc('2-quota', 'What is the main difference between quota and stratified sampling?', 'Only stratified draws people at random', [
      ['Only quota sampling uses groups of people', 'Quota sampling uses groups, that is right. But stratified sampling does it too, so this is not the difference.'],
      ['Only quota works with more than two groups', 'Quota works with many groups, that is right. But stratified sampling does it too, so this is not the difference.'],
      ['Only stratified needs a survey with a scale', 'A scale is about how people answer. Quota and stratified are about how you find the people. You can use any survey with both.']],
      'Both fill groups. In stratified sampling chance picks the people inside the group. In quota sampling you take the ones you can get.', 'Who or what picks the people inside each group?'),
    mc('2-bias', 'Your survey is only online, and older customers do not see it. You double the sample size. What happens to this problem?', 'It stays the same', [
      ['It gets half as big', 'A bigger sample makes <b>chance</b> error smaller, but this error does not come from chance.'],
      ['It goes away fully', 'Older customers are still missing, no matter how many young ones you add.'],
      ['It turns into chance', 'It still pushes the result to the same side every time.']],
      'This is bias. You only get more of the same wrong mix. You must change <b>how</b> you reach people, not how many.', 'Would the older customers now see the survey?'),
    mc('2-samplerror', 'What makes the sampling error smaller?', 'A bigger random sample', [
      ['A longer questionnaire', 'More questions do not make the sample more like the population. They may make people stop.'],
      ['A leading question', 'A leading question pushes people to one answer. This adds bias, and it does not make the chance error smaller.'],
      ['A smaller population', 'You cannot choose how big the population is. And for a big population its size has almost no effect. It is the size of your <b>sample</b> that counts.']],
      'Sampling error is chance. With more people, chance evens out.', 'Sampling error comes from chance.'),
    mc('2-double', 'What is wrong with this question? "Our staff are friendly and fast."', 'It asks two things at the same time', [
      ['It uses words that are hard to understand', '"Friendly" and "fast" are easy words that everybody knows. Look at what the sentence asks: how many things are in it?'],
      ['It has no answer options for the people', 'You only see the sentence here. The answer scale comes below it in the survey. The problem is in the sentence itself.'],
      ['It is too short to be used in a survey', 'Short sentences are good in a survey, because people understand them fast. The problem is how many things this one asks.']],
      'This is double-barrelled. What should somebody answer if the staff are friendly but slow? Make two questions out of it.', 'What do you answer if the staff are friendly but slow?'),
    mc('2-leading', 'Which question is <b>leading</b>?', 'How much do you like our new, safer brakes?', [
      ['How safe do you feel on your bike?', 'This question asks for your own feeling, and it does not praise a product. The brakes question pushes much more: it says that they are "new" and "safer" before you can answer.'],
      ['How many times did you ride last week?', 'This question only asks for a number. It does not tell you which answer is good, so it does not push you.'],
      ['Which brand of bike did you buy last?', 'This is a neutral question about a fact. It does not tell you which brand is good.']],
      'The word "safer" already tells people what to think, and "like" pushes to a good answer.', 'Which one tells you what to think?'),
    mc('2-pretest', 'Why do you pretest a survey with a few people?', 'To find unclear questions before you send it', [
      ['To get the first results you can report', 'Pretest answers are normally not part of the results.'],
      ['To make the sample size a little bigger', 'A few extra answers do not matter. The goal is a better survey.'],
      ['To test if the hypotheses are supported', 'A few people are far too few to test a hypothesis. For that you need the answers from the full sample.']],
      'People show you which questions they do not understand, and if the survey takes too long. After you send it, it is too late.', 'What can you still change at this point?'),
    mc('2-cmb', 'Every person answers all questions in one survey at one time. Which problem can this give?', 'Common method bias', [
      ['A too low response rate', 'The response rate is about how many people answer. Here the problem is that all answers come from the same person in the same way.'],
      ['A bad translation', 'A bad translation comes from the person who translates, not from asking everything at one time.'],
      ['A cluster sample', 'A cluster sample is a way to pick people, for example 15 shops at random. Here the problem is how people answer, not how you pick them.']],
      'The answers can hang together only because of the shared method. Then the links often look stronger than they really are.', 'The same person, the same method, the same time.'),
    mc('2-cmbfix', 'What is the best way to lower common method bias?', 'Get the outcome from another source', [
      ['Ask more people the same questions', 'More people with the same method have the same bias.'],
      ['Put all questions about one idea first', 'If all questions about one idea stand together, people see what you measure and try to give answers that match. This can make the bias bigger. Mixing the order helps more.'],
      ['Ask people to give their full name', 'Then people answer in a "nice" way. Anonymous is better.']],
      'If loyalty comes from real sales data and trust comes from the survey, the shared method is gone.', 'The problem is that everything comes from the same place.'),
    mc('2-nonresp', 'How can you check for non-response bias?', 'Compare early answers with late answers', [
      ['Calculate the average of all answers', 'The average says nothing about the people who are missing.'],
      ['Count how many questions are in the survey', 'The number of questions is about the survey, not about the people. It cannot show if the people who did not answer are different.'],
      ['Delete all the answers that came in late', 'Then you lose data and make the problem worse.']],
      'People who answer late (after a reminder) are a bit like the people who never answer. If early and late answers look alike, that is a good sign.', 'Which people are most like those who never answer?'),
    // the last three versions ask for something else with the same idea: how many usable answers, how many to ask, which survey is better
    mcg('2-rate', 'Response rate', (r, v = 0) => {
      const n = (x) => x.toLocaleString('en-US'), sent = r.pick([400, 500, 800, 1000, 1200, 1500]), pc = r.pick([15, 20, 25, 30]), use = sent * pc / 100;
      if (v === 8) return { q: `You send a survey to ${n(sent)} customers. The response rate of usable answers is ${pc}%. How many usable answers do you have?`, right: n(use),
        wrong: [[n(sent - use), `These are the people who did <b>not</b> give you a usable answer: ${n(sent)} − ${use} = ${n(sent - use)}.`], [n(sent / pc % 1 ? Math.round(sent / pc) : sent / pc), `You divided ${n(sent)} by ${pc}. To take ${pc}% of a number, you multiply it by ${pc / 100}.`], [n(use * 2), `This would be ${pc * 2}% of ${n(sent)}. Count again: 10% of ${n(sent)} is ${sent / 10}.`]],
        why: `${pc}% of ${n(sent)}: ${n(sent)} × ${pc / 100} = ${use}.`, hint: 'The response rate is a share of the people you asked. Start with 10% of them.' };
      if (v === 9) { const want = r.pick([120, 150, 180, 240, 300]), ask = Math.round(want / pc * 100);
        return { q: `You need ${want} usable answers from your customers. You expect a response rate of ${pc}%. How many people must you ask?`, right: n(ask),
          wrong: [[n(Math.round(want * (1 + pc / 100))), `You added ${pc}% to ${want}. But only ${pc} of 100 people answer, so you must ask many more. Divide ${want} by ${pc / 100}.`], [n(Math.round(want / (1 - pc / 100))), `You divided by ${1 - pc / 100}, the share of people who do <b>not</b> answer. Divide by the share who do: ${pc / 100}.`], [n(want * r.pick([2, 10])), `Check it: ${pc}% of this number is not ${want}. Divide ${want} by ${pc / 100}.`]],
          why: `People you ask = usable answers ÷ response rate: ${want} ÷ ${pc / 100} = ${n(ask)}. Check: ${pc}% of ${n(ask)} is ${want}.`, hint: 'Usable answers ÷ people you asked = response rate. Turn this around.' }; }
      if (v === 10) { const [a, b] = r.pick([[[300, 1500], [120, 400]], [[240, 1200], [90, 300]], [[400, 1600], [180, 600]], [[200, 1000], [150, 500]]]).map(([u, s]) => [u, s, Math.round(u / s * 100)]), flip = r.int(0, 1), [A, B] = flip ? [b, a] : [a, b], hi = flip ? 'A' : 'B', lo = flip ? 'B' : 'A';
        return { q: `Survey A: ${A[0]} usable answers from ${n(A[1])} customers. Survey B: ${B[0]} usable answers from ${n(B[1])} customers. Which survey has the higher response rate?`, right: `Survey ${hi}, with ${b[2]}%`,
          wrong: [[`Survey ${lo}, with ${a[2]}%`, `${a[2]}% is right for survey ${lo}, but it is the lower one. Survey ${hi} has ${b[0]} ÷ ${n(b[1])} = ${b[2]}%.`], [`Survey ${lo}, with ${a[0]} answers`, `It has more answers, but it also asked many more people. A rate is answers ÷ people you asked.`], [`Both have the same rate`, `Calculate both: ${a[0]} ÷ ${n(a[1])} = ${a[2]}% and ${b[0]} ÷ ${n(b[1])} = ${b[2]}%.`]],
          why: `Survey ${hi}: ${b[0]} ÷ ${n(b[1])} = ${b[2]}%. Survey ${lo}: ${a[0]} ÷ ${n(a[1])} = ${a[2]}%. More answers do not mean a higher rate.`, hint: 'Calculate the rate of each survey: usable answers ÷ people you asked.' }; }
      const e = r.pick([2, 4, 5, 8, 10]), bad = sent * e / 100, back = use + bad, of = Math.round(use / back * 100);
      // typical mistakes: the one with the empty answers always, and two of the others. So the right answer has no fixed place by size
      const more = r.shuffle([[100 - pc, 'This is the share of people who did <b>not</b> give you a usable answer. The response rate is the other part: the people who did.'], [of, `You divided by the answers that came back: ${use} ÷ ${back}. Divide by all the people you asked.`],
        [e, `This is the share of the empty answers: ${bad} ÷ ${n(sent)} = ${e}%. You need the answers that you can use.`], [pc - e, `You took the empty answers away two times. Take them away once: ${back} − ${bad} = ${use}. Then divide by ${n(sent)}.`]])
        .filter(([x], i, l) => x !== pc && x !== pc + e && l.findIndex((y) => y[0] === x) === i).slice(0, 2);
      return { q: `You send a survey to ${n(sent)} people. ${back} come back, but ${bad} of them are empty and cannot be used. What is the response rate of usable answers?`, right: `${pc}%`,
        wrong: [[`${pc + e}%`, `You counted the ${bad} empty ones too: ${back} ÷ ${n(sent)} = ${pc + e}%. Take the empty ones away first.`], ...more.map(([x, t]) => [`${x}%`, t])],
        why: `Usable answers: ${back} − ${bad} = ${use}. Response rate: ${use} ÷ ${n(sent)} = ${pc}%.`, hint: 'First take away the empty ones. Then divide by the number of people you asked.' }; }),
    read('2-types', 'Random or not?', (r) => {
      const all = r.shuffle([
        ['#every A random start, then every 20th name on the list', 0, 'Systematic sampling. It counts as a probability sample.', 'You do not choose the names yourself. The rule "every 20th" does it, so your own opinion about a person plays no role.'],
        ['#easy You ask people in your own study group', 1, 'Convenience sampling. You take the people who are easy to reach.', 'In a probability sample, chance picks the people. Here only people you know can be in the sample, and all others have no chance.'],
        ['#hat A computer draws 200 names from the full list', 0, 'Simple random sampling. Chance decides.', '"Not probability" would mean that a person picks who is in the sample. Here the computer draws the names, and every name on the list has the same chance.'],
        ['#quota You stop when you have 50 men and 50 women', 1, 'Quota sampling. You take the first ones who fit.', 'Fixed numbers like 50 and 50 do not make a sample random. You take the men and women you can get, and chance does not pick them.'],
        ['#judge You pick five experts you think know the most', 1, 'Judgement sampling. You decide, not chance.', 'In a probability sample, chance picks the people. Here you pick the five experts yourself, because of your own opinion.'],
        ['#strat You draw 80 firms at random inside each country', 0, 'Stratified sampling. Chance decides inside each group.', 'You choose the countries yourself, but not the firms. The words "at random" tell you that chance picks the firms.']]).slice(0, 4);
      return { q: 'Is it a probability sample (chance decides) or not?', one: 'Is this a probability sample or not?<br><b>{x}</b>', parts: all.map(([label, a, why, no]) => ({ label, o: ['Probability', 'Not probability'], a, no: { [1 - a]: no }, why })), hint: 'Ask: does chance pick the people, or does a person pick them?' }; }),
    read('2-fix', 'Find the problem in the question', (r) => {
      const all = r.shuffle([
        ['"How many days last week did you ride to work and to the gym?"', 0, 'Two things in one question: riding to work, and riding to the gym. Make two questions out of it.', { 1: 'A leading question pushes you to one answer. This one only asks for a number, and no number sounds better than another.', 2: 'A vague word is one like "often". "How many days last week" is exact. The problem is the word "and": what do you answer if you rode to work on 4 days, but to the gym on 1 day?' }],
        ['"Don\'t you agree that service matters most?"', 1, 'The question pushes people to say yes.', { 0: 'The question asks only about one thing: how important service is. The problem is how it starts: "Don\'t you agree".', 2: 'A vague word is one that people understand in different ways, like "often". The problem here is how the question starts: "Don\'t you agree".' }],
        ['"Do you ride often?"', 2, '"Often" means different things to different people. Ask how many times a week.', { 0: 'The question asks only about one thing: how much you ride. There is no "and" in it.', 1: 'A leading question pushes you to one answer. This one does not push you, you can easily say yes or no.' }],
        ['"What do you think of the price and the delivery time?"', 0, 'Two things in one question: price and delivery time. Make two questions out of it.', { 1: 'A leading question pushes you to one answer. This one is open: you can say something good or something bad. Look at the word "and".', 2: 'The words are clear enough here. The problem is the word "and": what do you answer if you like the price but not the delivery time?' }],
        ['"How good was our excellent support team?"', 1, 'The word "excellent" tells people what to think.', { 0: 'The question asks only about one thing: the support team. Look at the word that stands before "support team".', 2: 'A vague word makes people unsure what you mean, like "often". Here one word already gives an opinion before people can answer.' }],
        ['"Do you have a high income?"', 2, 'What is "high"? Everybody understands it in their own way. Give groups with numbers.', { 0: 'The question asks only about one thing: income. There is no "and" in it.', 1: 'A leading question pushes you to one answer. This one does not say which answer is the good one.' }]]).slice(0, 4);
      return { q: 'Each survey question below has one problem. Which one is it?', one: 'This survey question has one problem. Which one is it?<br><b>{x}</b>', parts: all.map(([label, a, why, no]) => ({ label, o: ['Two things in one', 'Leading', 'Vague word'], a, no, why })), hint: 'Look for "and", for words that push you, and for words that everybody understands in their own way.' }; }),
    order('2-order', 'Plan a survey', 'Put the steps in the right order.', ['Decide what you want to know', 'Choose the people you want to ask', 'Write the questions and scales', 'Translate, and translate back', 'Pretest with a few people', 'Send out the survey'],
      'You choose the people before you write, because the words and the language must fit them. You test the survey in the languages you will use, so the translation comes before the pretest.', 'You can only pretest what is already written and translated.', [
      [0, 1, 'You chose the people before you knew your goal. First decide what you want to know. Then you can see who can tell you.'],
      [1, 2, 'You wrote the questions before you chose the people. The words and the language must fit the people, so choose them first.'],
      [2, 3, 'You translated before the questions were written. You need a finished text before you can translate it.'],
      [3, 4, 'You did the pretest before the translation. Then nobody tests the translated text, and mistakes in it stay hidden.'],
      [4, 5, 'You sent out the survey before the pretest. Then it is too late to repair unclear questions.']]),
    mc('2-scale', 'Which answer scale is balanced?', 'very bad, bad, neutral, good, very good', [
      ['bad, quite good, good, very good, excellent', 'Four of the five answers are good and only one is bad. This pushes people to a good answer.'],
      ['poor, okay, good, great, perfect', 'Only one answer is really bad. So people with a bad opinion have less choice than people with a good one.'],
      ['very bad, neutral, good, very good', '"Bad" is missing. There are two good answers but only one bad answer.']],
      'Two bad and two good answers, with a neutral one in the middle. Both sides have the same steps.', 'Count the good and the bad answers.'),
  ],
  cards: [
    ['Stratified or cluster: which one uses all the groups?', 'Stratified: draw people from <b>every</b> group. Cluster: draw <b>some</b> groups and ask people there.'],
    ['Can a bigger sample remove bias?', 'No. It only makes the chance error (sampling error) smaller.'],
    ['What is a double-barrelled question?', 'A question that asks two things at once: "friendly and fast".'],
    ['What is common method bias?', 'Answers hang together only because the same person answers everything in the same way at the same time.'],
    ['Response rate', 'Usable answers ÷ people you asked.'],
  ],
};
