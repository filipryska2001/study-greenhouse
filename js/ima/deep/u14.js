// Unit 14: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    exam: ['Two exam parts, two ways to study', `
The two parts test different things, so you prepare for them in different ways.

<b>Part 1: the multiple-choice test.</b> One hour, no book, no notes, no calculator help. It tests if you know the ideas and the limits. You only see your own memory. So train <b>without</b> looking things up.

- Learn the limits with the cards: 0.05, 1.96, 0.708, 0.70, 0.50, 0.85 and 0.90, 3 and 5.
- For each number, also know <b>what it is for</b> and if high or low is good.
- Do the mock exam with a clock, more than once.

<b>Part 2: the report and the oral.</b> All help is allowed. It tests if you can <b>use</b> the methods and explain your choices. So here you do not need to know numbers by heart, but you need reasons.

> <b>Example:</b> part 1 asks "What is the limit for the AVE?" Part 2 asks "Your AVE is 0.47. Why did you keep the construct?" The first one needs memory, the second one needs understanding.

A tip from learning research: short training on many days works much better than one long night. And testing yourself works better than reading again. Every question you answer here, also a wrong one, is good training.

<b>Watch out:</b> rules can change from year to year. Read the official SDU course page and listen to your lecturer. They are always right, not this app.`],
    where: ['Which sentence belongs to which part of the article', `
Every part of an article answers one question of the reader. If you know the question, you know where a sentence belongs.

- <b>Introduction:</b> why should I read this? The problem, the gap, your question.
- <b>Theory:</b> what do we already know, and what do you expect? The hypotheses.
- <b>Method:</b> what exactly did you do? People, questions, analysis, and why.
- <b>Results:</b> what did you find? Numbers and "supported" or "not supported".
- <b>Discussion:</b> what does it mean? Reasons, advice, limits, next studies.

> <b>One topic in five sentences:</b> Introduction: "Little is known about trust in online bike shops." Theory: "Trust lowers the feeling of risk, so we expect more buying." Method: "We measured trust with three questions." Results: "The path is 0.34 (p = 0.001)." Discussion: "Shops should show customer reviews, because they build trust."

Two borders are difficult:

- <b>Method or results?</b> How many people answered is normally method, because it describes your sample. What the analysis shows is results.
- <b>Results or discussion?</b> The number is a result. As soon as you write "this means", "maybe because" or "firms should", you are in the discussion.

A help is the tense and the tone. Results are dry. If a sentence has an opinion in it, it does not belong there.

<b>Watch out:</b> never bring a new result into the discussion. Everything you discuss must have been shown before.`],
    order: ['Why an article has this order', `
The order tells a story: a problem, an idea, a test, an answer, and what we learn from it. Think of an hourglass. It starts <b>wide</b> (the topic and why it matters), gets <b>narrow</b> (your exact method and numbers) and gets <b>wide</b> again (what it means for firms and research).

- <b>Abstract:</b> the whole story in about 150 to 250 words. It stands first, but you write it <b>last</b>.
- <b>Introduction:</b> from the big problem to your question.
- <b>Theory and hypotheses:</b> what you expect, with reasons.
- <b>Method:</b> so exact that others can repeat it.
- <b>Results:</b> first the measurement, then the arrows.
- <b>Discussion:</b> meaning, advice, limits, next steps.
- <b>References</b> and appendix.

> <b>A good order for writing</b> is different from the order for reading. Many groups write the method first, because they know what they did. Then the results, the theory, the discussion, the introduction, and the abstract at the very end.

Connect the parts with a red thread. The question in the introduction must be answered in the discussion. Each hypothesis from the theory must come back in the results with the same name (H1, H2 and so on). Examiners check this first.

What goes into the appendix? The survey questions, big tables and extra tests. The text must be clear without it.

<b>Watch out:</b> 16 pages are not much. Do not use five of them for the introduction.`],
    must: ['How to write a result in one good sentence', `
A good results sentence has four parts: <b>what</b> you tested, the <b>direction</b>, the <b>numbers</b> and the <b>decision</b>. After it you can add the <b>size</b> of the effect with f².

> <b>Example:</b> "Service has a positive effect on trust (β = 0.42, t = 5.10, p < 0.001), so H2 is supported." You see what (service on trust), direction (positive), numbers and decision (supported).

If a hypothesis fails, the sentence looks the same: "Design has no significant effect on trust (β = 0.06, p = 0.310), so H3 is not supported."

Why "supported" and never "proven"? A test works with chances. Even with p = 0.001 there is a small chance that it was luck. And another study could find something else. Science collects support, study by study. "Proven" is a word for mathematics.

Words to use with care:

- <b>Significant:</b> only for the p-value. Not for "big" or "important".
- <b>Very significant:</b> leave it out. Give the p-value.
- <b>Cause, lead to, make:</b> with one survey, better "is linked to".
- <b>True, right, sure:</b> better "in line with our expectation".

About the numbers: use the same number of decimals everywhere (mostly two or three). The program may show p = 0.000. A p-value is never exactly zero, so write p < 0.001.

β (beta) is the usual sign for a path. Explain it once in the text or under the table.`],
    limit: ['Hypotheses that fail, and honest reporting', `
It feels bad when a hypothesis is not supported. But it is not a mistake. You asked a question, and the data gave an answer. A study in which everything works is often less believable.

What to do with it: report the numbers in the results, and think about reasons in the discussion.

- Maybe the effect is really not there, or very small.
- Maybe the sample was too small to see it (a Type II error).
- Maybe the measure was weak.
- Maybe the effect is only there for some people (moderation or hidden groups).

> <b>Example:</b> "Surprisingly, price has no significant effect on loyalty (β = −0.05, p = 0.42). One reason could be that our customers buy expensive bikes and care less about the price. Future studies could compare different price groups."

Three things that you must not do:

- <b>Hide it.</b> The reader must see all the hypotheses.
- <b>HARKing:</b> change the hypothesis after you saw the result.
- <b>p-hacking:</b> try other levels, other people or other models until p is below 0.05.

Why is this so bad? If everybody only shows what worked, the literature is full of lucky results. Other researchers and firms then build on something that is not true.

<b>In the oral exam</b> a failed hypothesis is a good chance. With a clever explanation you show that you understand your study.`],
    first: ['What to show first in the results', `
The reader must trust your ruler before you show what you measured. So the results have two parts, in the same order as the analysis.

<b>Part 1: measurement model.</b>

- One table for the reflective constructs: questions, loadings, alpha, ρA, ρc, AVE.
- One table for HTMT.
- One table for the formative constructs: redundancy analysis, VIF, weights, p-values.

<b>Part 2: structural model.</b>

- One table with the hypotheses: path, t, p, interval, f², supported or not.
- R² and PLSpredict.
- Then the extras: mediation, moderation, MGA, NCA.

> <b>Example of a first sentence:</b> "We first checked the measurement models. All loadings are above 0.708, except one (0.66), which we kept because AVE and reliability are fine."

Many reports start with a few lines about the people: how many, how old, from where. This can stand at the end of the method or at the start of the results. Both are OK. Follow the articles that your teacher gives you.

A <b>picture</b> of the model with the paths and R² in it helps a lot. The reader sees everything in one place. But the picture does not replace the table.

<b>Watch out:</b> do not repeat every number of the table in the text. The text says what is <b>important</b> in the table and names the exceptions.`],
    causal: ['Careful words: linked to, not causes', `
Your model has arrows, and an arrow looks like a cause. But the arrow comes from your theory, not from the data. With one survey at one time (a <b>cross-sectional</b> study) you see that two things go together. You do not see which one came first.

Trust and loyalty go together. It could be:

- Trust makes people loyal.
- Loyal people start to trust, because they know the firm well.
- Good service makes both, and trust and loyalty do nothing to each other.

All three would give the same path in your model.

> <b>Stronger and weaker sentences:</b> "Trust causes loyalty" is too strong. "Trust has a positive effect on loyalty in our model" is OK in the results. "Customers who trust the firm more are also more loyal" is always safe.

When may you talk about causes?

- In an <b>experiment</b>, where a coin decides who gets what.
- With data from <b>several points in time</b> it gets easier, because you see what came first.

This does not make your study worthless. Your theory gives a good reason for the direction, and your data fits with it. Just say it like this, and name it as a limit: "Because our data comes from one point in time, we cannot say for sure what causes what."

<b>Watch out:</b> also avoid "all", "always" and "every customer". Your result is an average, and there is always somebody who is different.`],
    oral: ['How to answer a "why" question in the oral exam', `
The examiner has read your report. They already know <b>what</b> you did. They want to hear if you know <b>why</b>. So prepare a reason for every choice: the method, the sample, the constructs, every question you deleted, every limit you used.

A simple answer in three parts:

- <b>What:</b> "We used PLS-SEM."
- <b>Why this and not something else:</b> "Our goal was to find the main drivers of loyalty, and service is measured in a formative way. CB-SEM is better for testing the fit of a known theory."
- <b>The weak point:</b> "It has no well-accepted test for the fit of the whole model. So we looked at PLSpredict too."

> <b>Try it now:</b> "Why did you ask 180 people?" Weak answer: "This is how many we got." Better: "With the inverse square root method we needed 155 people to find paths of 0.20. We asked for more, because some answers are always unusable."

Weak reasons that you should not use: it is easy, the teacher showed it, everybody does it, we had little time.

What if you do not know the answer? Do not invent something. Say what you know and how you would find out: "I am not sure about the exact limit. The idea is that two constructs should be different, and I would check it in the PLS-SEM book."

You are alone in the room, also for the parts that others wrote. So explain the whole report to each other in the group before the exam.`],
    repro: ['Why you report every setting', `
Good research can be checked. Somebody else takes your data, does the same steps and gets the same numbers. This is called <b>reproducible</b>. Or they ask new people in the same way and see if the result comes again. This is called <b>replicable</b>. Both only work if they know exactly what you did.

What to write down for a PLS-SEM study:

- the program and its version (for example SmartPLS 4)
- the number of bootstrap samples and the type of interval
- one-sided or two-sided test, and the level
- how you handled missing answers
- who you left out, and why
- every question you deleted, and why
- all survey questions (in the appendix)

> <b>Example:</b> "We used SmartPLS 4 with 10,000 bootstrap samples, percentile intervals and two-sided tests at the 5% level. We removed 14 people who gave the same answer to all questions." With this, anybody can copy your analysis.

Think of a recipe. "Mix some flour with eggs and bake it" is not enough. You need the amounts, the temperature and the time.

It also protects <b>you</b>. When the examiner asks why your p-values are a bit different from theirs, the answer may be the number of bootstrap samples or the seed.

A good habit: keep a small diary while you work. Write down every decision with the date and the reason. At the end you copy it into the method part.`],
  },
  of: {
    '14-exam': 'exam', '14-where': 'where order', '14-must': 'must causal', '14-write': 'must causal', '14-limit': 'limit must', '14-first': 'first order', '14-causal': 'causal must', '14-oral': 'oral repro', '14-repro': 'repro limit', '14-order': 'order where',
  },
};
