// Unit 14: the report and the oral defence (exam part 2)
import { mc, read, order } from '../kit.js';

export default {
  n: 14, id: 'report', title: 'The report and the oral exam', blurb: 'Write it like a journal article, and defend it in 10 minutes.',
  lesson: [
    { t: 'How the exam works', c: '14-exam', h: `
      <p>The exam has two parts (from the SDU course page for spring 2027):</p>
      <div class="imatw"><table class="data imat"><tr><th>Part</th><th>What</th><th>Help allowed</th><th>Grade</th></tr>
      <tr><td><b>1</b></td><td>1 hour multiple choice, on campus, during the semester</td><td>None</td><td>Pass or fail</td></tr>
      <tr><td><b>2</b></td><td>Group report like a journal article (about 16 pages plus appendix), then 10 minutes oral, alone</td><td>All</td><td>7-point scale</td></tr></table></div>
      <p>Part 1 counts 1 ECTS and part 2 counts 9 ECTS. In part 1 you have no help, so learn the important numbers by heart, like 0.50 for AVE or 0.05 for p. Units 1 to 13 train you for part 1. This unit is for part 2. Always check the newest rules on the SDU course page.</p>` },
    { t: 'The parts of an article', c: '14-where', h: `
      <ol><li><b>Abstract</b>: the whole story in a few lines</li><li><b>Introduction</b>: the problem, why it matters, your question, what is new</li><li><b>Theory and hypotheses</b>: what we know, and what you expect</li><li><b>Method</b>: who, how, which questions, which analysis and why</li><li><b>Results</b>: only the facts, first measurement and then structure</li><li><b>Discussion</b>: what it means, advice for firms, limits, next steps</li><li><b>References</b> and appendix</li></ol>
      <p>Keep results and opinions apart. In <b>Results</b> you write what you found. In <b>Discussion</b> you write what you think it means.</p>` },
    { t: 'What a PLS-SEM part must show', c: '14-must', h: `
      <ul><li><b>Why PLS-SEM</b>, and the program with its version</li><li>Sample: size, how you found the people, missing answers</li><li>The settings: number of bootstrap samples, type of interval. Then others can repeat your study</li><li><b>Reflective</b>: loadings, alpha, ρA, ρc, AVE, HTMT</li><li><b>Formative</b>: redundancy analysis, VIF, weights with p-values</li><li><b>Structure</b>: VIF, paths with p-values or intervals, R², f², PLSpredict</li><li><b>NCA</b>: plots, ceiling line, d, p, bottleneck table</li></ul>
      <p>Say "supported" or "not supported" about a hypothesis. Never "proven".</p>
      <div class="imaex">A good sentence: "Trust has a positive and significant effect on loyalty (β = 0.38, p = 0.001), so H2 is supported. The effect is medium (f² = 0.19)."<br>β (beta) is the path coefficient. H2 is your second hypothesis.</div>
      <p><b>"Effect" or "linked to"?</b> For a hypothesis or an arrow in the model, "effect" is the normal word. It is the name for the path. But when you say what your study shows about the real world, be careful. With one survey at one time you do not know what came first. Then write "trust is linked to loyalty", not "trust causes loyalty".</p>` },
    { t: 'Honest limits make you stronger', c: '14-limit', h: `
      <p>Every study has weak points. Name them yourself, and say what they mean:</p>
      <ul><li>Convenience sample: "Our results may not be true for all customers."</li><li>One survey at one time: "We cannot prove what causes what."</li><li>Few countries: "It may be different in other cultures."</li></ul>
      <p>Do not hide a hypothesis that failed. A result that is not significant is still a result. And do not change the hypothesis or the 5% level after you saw the numbers.</p>` },
    { t: 'Ten minutes alone: the oral', c: '14-oral', h: `
      <p>You wrote the report as a group, but you are alone in the room. So you must be able to explain <b>every</b> part, also what the others did.</p>
      <p>A simple way to answer:</p>
      <ol><li>Say what you did.</li><li>Say <b>why</b> you did it and not something else.</li><li>Say what the weak point is.</li></ol>
      <p>For "why", link the method to your goal and your model. "It is easy" or "we learned it" is not a reason.</p>
      <p>Train with the <a href="#/ima/oral"><b>Oral questions</b></a> in this app. Say your answer out loud before you open the model answer.</p>` },
  ],
  items: [
    mc('14-exam', 'Which help may you use in the multiple-choice test (part 1)?', 'None', [['Only the book', 'No. Part 1 is without any help.'], ['All kinds of help', 'This is the rule for the report (part 2).'], ['One page of notes', 'The course page says no aids.']], 'Part 1 is without aids. So you must know the limits by heart. Use the "Numbers by heart" cards.', 'Why does this app have cards for learning by heart?'),
    read('14-where', 'Where does this sentence belong?', (r) => {
      const O = ['Introduction', 'Theory', 'Method', 'Results', 'Discussion'];
      const all = r.shuffle([['"We sent the survey to 900 customers and got 212 usable answers."', 2, 'Who and how: method.'], ['"The path is 0.41 (p = 0.002)."', 3, 'A fact from the analysis: results.'], ['"Firms should first build trust before they lower prices."', 4, 'Advice for firms: discussion.'], ['"More and more firms sell e-bikes abroad, but we know little about loyalty there."', 0, 'The problem and why it matters: introduction.'], ['"We expect that trust has a positive effect on loyalty (H1)."', 1, 'A hypothesis belongs to theory.'], ['"Because we used a convenience sample, the results may not hold for all."', 4, 'Limits belong to the discussion.'], ['"We use PLS-SEM because our model has formative constructs."', 2, 'Which analysis and why: method.']]).slice(0, 4);
      return { q: 'Pick the part of the article.', parts: all.map(([label, a, why]) => ({ label, o: O, a, why })), hint: 'Facts = results. What it means = discussion. How you did it = method.' }; }),
    mc('14-must', 'Which sentence is written in the right way?', 'H1 is supported (β = 0.38, p = 0.001)', [
      ['H1 is proven to be true (p = 0.001)', 'Data never proves a hypothesis. Write "supported".'],
      ['H1 is very significant and important', 'Give the numbers. And significant is not the same as important.'],
      ['H1 is true because the R² is so high', 'R² does not test one single hypothesis.']], 'It says "supported", and it gives the path and the p-value.', 'Look for numbers and for a careful word.'),
    mc('14-limit', 'One of your hypotheses is not supported. What do you do in the report?', 'Report it and discuss possible reasons', [
      ['Leave it out, so that the report looks better', 'This is dishonest, and the examiner will ask about it.'],
      ['Change the hypothesis so that it fits the data', 'You may not change a hypothesis after you saw the result.'],
      ['Raise the level to 20% so that it is supported', 'The level is chosen before the analysis.']], 'Honest reporting is a part of good research. "Not supported" can be very interesting.', 'What would a good researcher do?'),
    mc('14-first', 'In the results part, what do you show first?', 'The measurement model', [['The path coefficients', 'You must first show that you measure well.'], ['The advice for managers', 'This belongs to the discussion.'], ['The limits of your study', 'This belongs to the discussion.']], 'First show that the questions work. Then show the arrows.', 'It is the same order as in the analysis.'),
    mc('14-causal', 'You did one survey at one point in time. Which sentence is the most careful?', 'Trust is positively linked to loyalty', [
      ['Trust is the reason for all loyalty', 'A survey at one time cannot prove this.'],
      ['Trust will make every customer loyal', 'This is far too strong.'],
      ['Trust and loyalty are the same thing', 'If this were so, discriminant validity would fail.']], 'With one survey at one time, you cannot see what came first. So write "linked to".', 'What can one survey at one time show?'),
    mc('14-oral', 'In the oral exam you are asked: "Why did you use PLS-SEM?" What is the best answer?', 'It fits our goal to find key drivers, and one construct is formative', [
      ['It is the only method our teacher has shown us in the lectures', 'This is not a reason from research.'],
      ['It is the easiest one, and we had only very few answers in the end', 'A small sample alone is not a good reason.'],
      ['It always gives better results than every other statistical method', 'No method is always better. It depends on the goal.']], 'It links the method to the goal and to the model. You could add one weak point, like "it has no well-accepted test for the fit of the whole model".', 'A good answer links the method to the goal.'),
    mc('14-repro', 'Why do you report the number of bootstrap samples and the program?', 'So that others can repeat your study', [
      ['So that the report gets longer than before', 'Length is never a goal.'],
      ['So that the p-values become smaller', 'Writing it down does not change the results.'],
      ['So that nobody asks about the sample', 'They will still ask.']], 'Good research can be repeated. For this, others need all your settings.', 'What would you need to copy a study?'),
    order('14-order', 'The parts of an article', 'Put the parts in the right order.', ['Abstract', 'Introduction', 'Theory and hypotheses', 'Method', 'Results', 'Discussion', 'References'], 'This is the normal order in business journals.', 'Theory comes before method, and facts come before opinions.'),
  ],
  cards: [
    ['Exam part 1: form and help', '1 hour multiple choice, no aids, pass or fail.'],
    ['Which comes first in the results part?', 'Measurement model, then structural model.'],
    ['Which word do you use for a hypothesis that fits the data?', '"Supported", never "proven".'],
  ],
  // oral training: question, model answer
  oral: [
    ['Why did you use PLS-SEM and not CB-SEM?', 'Our goal is to explain and predict the outcome and to find the most important drivers. Our model also has a formative construct. PLS-SEM is made for this. If we wanted to confirm a well-known theory with a test of the whole model fit, CB-SEM would be better.'],
    ['How do you know that your sample is big enough?', 'We used the inverse square root method. The smallest path we wanted to find was 0.20. At a 5% level and 80% power this needs at least 155 people. (Say your own numbers here.) The 10-times rule is only a rough guide.'],
    ['Who is missing in your sample?', 'We used a convenience sample from social media. So older people and people without internet are probably missing. This is why we are careful when we speak about all customers. We also compared early and late answers.'],
    ['What is the difference between a reflective and a formative construct in your model?', 'In a reflective construct, the construct causes the answers, so the questions move together. In a formative one, the parts build the construct, and each part is different. That is why we check AVE and reliability only for the reflective ones, and VIF and weights for the formative ones.'],
    ['One of your loadings is 0.62. Why did you keep it?', 'It is between 0.40 and 0.708. We only delete such a question if this lifts reliability or AVE above the limit. Both were already fine, and the question covers an important part of the meaning.'],
    ['Why do you use HTMT and not Fornell-Larcker?', 'Studies show that Fornell-Larcker often does not see when two constructs are too much alike. HTMT finds this better. Our values are below 0.85, and the upper end of the bootstrap interval too. (Check this against your own table.)'],
    ['Explain bootstrapping in simple words.', 'The computer draws many new samples from our own answers, with putting back, and runs the model each time. So we see how much a path jumps around. From this we get the standard error, the t-value and the interval, without normal data.'],
    ['Can you say that X causes Y?', 'No, not with one survey at one time. We see that they are linked, and theory gives a good reason for the direction. To show a cause we would need an experiment or data from several points in time.'],
    ['What does NCA tell you that PLS-SEM does not?', 'PLS-SEM says that more X goes with more Y on average. NCA says which level of X you must have, because without it a high Y is not possible. So a driver can be weak on average but still be a must.'],
    ['How did you make sure that you can compare the countries?', 'We used the same questions, with translation and back-translation. Then we used MICOM to check that the constructs are built in the same way. Only then we compared the paths with MGA.'],
    ['What would you do in another way next time?', 'We would get the outcome from another source, for example real sales data. This lowers common method bias. And we would use a random sample from a customer list.'],
    ['What should a manager do with your results?', 'Start with the driver that has high importance and low performance in the IPMA. And first make sure that all necessary conditions reach their minimum level from the bottleneck table.'],
  ],
};
