// Unit 13: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    logic: ['What "necessary" means', `
Most methods think in averages: more trust gives, on average, more loyalty. <b>NCA</b> (necessary condition analysis) thinks in must-haves: <b>without</b> enough trust, high loyalty does not happen.

This is another kind of sentence. "On average" allows exceptions. "Necessary" allows none, or almost none. If you find many loyal customers without trust, trust is not necessary.

> <b>Example:</b> to drive a car you need fuel, a key and a driver. Each one is necessary. A better key does not replace the fuel. And a full tank does not make the car drive by itself.

Three points to remember about a necessary condition:

- If it is <b>missing</b>, the outcome is blocked.
- If it is <b>there</b>, the outcome is possible, but not sure.
- <b>Nothing else can replace it.</b> This is the big difference to regression, where a plus in one place can balance a minus in another.

Why is this useful for a firm? It tells you what to do <b>first</b>. If trust is a must, spending money on design is wasted as long as trust is too low. First you open the bottleneck, then you improve the rest.

NCA was developed by Jan Dul, and the first big article came out in 2016. So it is quite new. In your report, explain it in two or three sentences, because many readers do not know it.

<b>Signal words:</b> "must have", "need", "without ... no", "is required for", "bottleneck".`],
    necsuf: ['Necessary and sufficient', `
These two words come from logic. Many people mix them up, so test every sentence with two questions.

- <b>Necessary:</b> can Y happen <b>without</b> X? If no, X is necessary.
- <b>Sufficient:</b> is X <b>alone enough</b> for Y? If yes, X is sufficient.

There are four cases:

- <b>Necessary, not sufficient:</b> oxygen for a fire. Without it no fire. But oxygen alone does not burn.
- <b>Sufficient, not necessary:</b> rain makes the street wet. It is enough, but a broken water pipe can do it too.
- <b>Both:</b> for a whole number, "can be divided by 2" makes it even, and there is no other way.
- <b>Neither:</b> a nice shop window for loyal customers. It may help, but you can do without it, and it is not enough.

> <b>Example:</b> "Having a ticket" for a concert. Can you get in without it? No, so it is necessary. Is it enough? If you come one day late, you do not get in. So it is not sufficient.

In marketing almost nothing is sufficient. No single thing makes all customers loyal. That is why "trust guarantees loyalty" is nearly always wrong, but "without trust no loyalty" can be right.

<b>Watch out:</b> you can turn the sentence around. If X is necessary for Y, then everybody with Y must have X. All loyal customers trust the firm. But not everybody who trusts the firm is loyal.`],
    corner: ['The empty corner in the scatter plot', `
Draw a plot with X on the bottom (low to high) and Y on the side (low to high). Every person is one dot. Now think about what each corner means:

- <b>Lower left</b> (low X, low Y): X is missing and the outcome too. Normal.
- <b>Upper right</b> (high X, high Y): both are there. Normal.
- <b>Lower right</b> (high X, low Y): X is there, but it was not enough. Allowed, because necessary is not sufficient.
- <b>Upper left</b> (low X, high Y): high outcome <b>without</b> X. If X is necessary, this must not happen.

So when X is necessary, the upper left corner is <b>empty</b>. The emptier it is, the stronger the condition.

> <b>Example:</b> X is the hours of practice, Y is the level in piano. You find people with much practice at every level. But you find nobody with almost no practice at a very high level. The upper left corner is empty.

Compare this with a correlation. There the dots lie around a line from the lower left to the upper right, and <b>two</b> corners are quite empty. In NCA only one corner counts. The dots often look like a triangle.

This is why a normal regression can miss a necessary condition. The average line may be nearly flat, and the corner is empty anyway.

<b>Watch out:</b> this is for a <b>high</b> level of X that is needed for a <b>high</b> Y. If something must be <b>absent</b> (for example no fear), another corner is empty.`],
    line: ['Regression line and ceiling line', `
Think of a room full of people of different heights. The regression line is like the <b>average height</b>. The ceiling line is like the <b>ceiling</b>: nobody can be higher.

- The <b>regression line</b> goes through the middle of the dots. About half of them are above it. It answers: what do we expect on average?
- The <b>ceiling line</b> lies on top of the dots. (Almost) none are above it. It answers: what is the highest Y that is possible with this X?

> <b>Example:</b> trust is 3. The regression line says loyalty 3.8. So people with trust 3 have about 3.8 on average. The ceiling line says 5.2. So nobody with trust 3 gets higher than about 5.2. To reach 6, you need more trust.

You can also read the ceiling line the other way round, and this is what managers like. Start with the outcome you want, go to the line, and look down. There you see the <b>lowest X you need</b>. The bottleneck table does exactly this.

The two lines use different people. The regression line uses everybody. The ceiling line is made only by the people at the top edge. So a few unusual people can move it.

Both lines can be true at the same time. The regression line shows how much <b>more helps</b>. The ceiling line shows what you <b>must have</b>. That is why PLS-SEM and NCA are used together.`],
    ceiling: ['CE-FDH and CR-FDH: stairs or a straight line', `
There are two common ways to draw a line on top of the dots.

<b>CE-FDH</b> looks like <b>stairs</b>. It starts on the left and goes up each time there is a new highest dot. No dot is above it, so its accuracy is always 100%.

<b>CR-FDH</b> is a <b>straight line</b>. It is drawn through the corners of these stairs, like a small regression. A few dots may lie above it. So check the accuracy: it should be close to 100%.

Which one do you take?

- <b>Few levels</b>, like a 1 to 5 scale: stairs. The dots sit on a few columns, so stairs fit naturally.
- <b>Many levels</b>, like age or sales: the straight line, if the edge of the dots looks straight. Single people matter less.
- <b>Scores from PLS-SEM:</b> they have many levels, but they come from answers with few levels. So you must choose and give a reason. In articles that join PLS-SEM and NCA you often see the stairs.

> <b>Example:</b> you ask one question about trust with 1 to 5 points. There are only 5 possible X values: take CE-FDH. Later you use trust scores with values like 3.27 and 4.81: look at the edge. Straight edge: CR-FDH is possible. Steps or bends: CE-FDH.

The empty area is not exactly the same for both, so d is a bit different too. Run both, report both, and say which one you use and why. This is called a robustness check. In a good study both lead to the same conclusion.

<b>Memory trick:</b> C<b>R</b> has the R of <b>r</b>uler, and with a ruler you draw a straight line. C<b>E</b> has an E, and the letter E looks like steps.`],
    d: ['The effect size d and how to calculate it', `
How strong is a necessary condition? NCA looks at how much space is <b>empty</b> in the upper left corner, compared with all the space where dots could be.

- <b>Scope:</b> the whole area. It is a rectangle from the lowest to the highest X and from the lowest to the highest Y. Width times height.
- <b>Empty area:</b> the part above the ceiling line. The computer measures it. It is also called the ceiling zone.
- <b>d = empty area ÷ scope.</b> So d is a share between 0 and 1.

> <b>Example:</b> trust goes from 1 to 5 and loyalty from 1 to 7. Width 4, height 6, so the scope is 24. The empty area is 4.8. d = 4.8 ÷ 24 = 0.20. One fifth of the space is empty.

Why do you use the lowest and highest value of the <b>data</b>? Dots can only lie inside this rectangle. If nobody gave a 1, the real rectangle is smaller. You can also use the ends of the scale (for example 1 to 7). Then d is a bit different, so say in the report which one you used.

What does d tell you? A big d means that X limits Y over a large range. A small d means that only the very highest Y need some X.

<b>Watch out:</b> this d has nothing to do with Cohen's d for two means. Also, do not forget to take away the lowest values: the width of a scale from 1 to 5 is 4, not 5.`],
    three: ['Three things you need before you say "necessary"', `
A single number is never enough. You may only call X necessary when all three points are OK.

- <b>1. Theory.</b> You can explain why Y cannot happen without X.
- <b>2. Size.</b> d is 0.1 or more. Below this, the empty corner is so small that it hardly matters.
- <b>3. Significance.</b> The p-value of the permutation test is below 0.05. The empty corner is probably not luck.

Why do you need both numbers? They protect you from different mistakes. With many people, a tiny corner can be significant, but it is not important. With few people, a big corner can be empty only because there are not enough dots to fill it.

> <b>Example 1:</b> d = 0.06, p = 0.01. Real, but too small. Not necessary in a way that matters.
> <b>Example 2:</b> d = 0.19, p = 0.16. The size is fine, but it can be luck. Not shown.
> <b>Example 3:</b> d = 0.22, p = 0.003, and a good theory. Necessary.

And the theory? Shoe size and reading skills of children: nobody with tiny shoes reads very well. The corner is empty, d is big and p is small. But small shoes do not block reading. Both depend on the age. Only thinking can tell you this, not a number.

What do you write when one point is missing? "A necessary condition was <b>not shown</b>." Do not write that you have proven that X is not necessary.`],
    size: ['How to name the size of d', `
The guide from the founder of NCA has these steps:

- below <b>0.1</b>: small
- from 0.1, but below 0.3: medium
- from <b>0.3</b>, but below 0.5: large
- <b>0.5</b> or more: very large

d is a share, so you can picture it. d = 0.1 means that one tenth of the space is empty. d = 0.3 is nearly a third. d = 0.5 means that half of the space is empty. This is the most a straight line can cut off when it goes from corner to corner.

> <b>Example:</b> trust has d = 0.31 and price has d = 0.12. Both can be necessary, but trust is the stronger limit. It holds back the outcome over a much larger range.

In real studies with surveys most values lie between 0.05 and 0.30. So "medium" is a good result, and values above 0.5 are very rare.

You now know four guides for sizes. Do not mix them up:

- <b>R²:</b> 0.25, 0.50, 0.75 (more is explained)
- <b>f²:</b> 0.02, 0.15, 0.35 (one arrow)
- <b>f² for moderation:</b> 0.005, 0.01, 0.025
- <b>d in NCA:</b> 0.1, 0.3, 0.5 (empty space)

<b>Watch out:</b> the size alone does not make a condition necessary. You also need the p-value and a theory. Say "a medium effect (d = 0.22, p = 0.003)".`],
    perm: ['The permutation test in NCA', `
Every plot has some empty space, even when X and Y have nothing to do with each other. With few dots there is even a lot of it. So the question is: is my corner <b>emptier than luck would make it</b>?

The computer answers it by playing with your data. Permutation means changing the order.

- It keeps all the X values and all the Y values, but it deals out the Y values to the people <b>at random</b>, like cards. Now every real link is gone.
- It draws the ceiling line and calculates d for this mixed data.
- It repeats this, for example 10,000 times.
- It counts how often the mixed data gives a d as big as yours, or bigger. This share is the <b>p-value</b>.

> <b>Example:</b> your d is 0.21. In 10,000 mixed versions, only 60 had a d of 0.21 or more. p = 60 ÷ 10,000 = 0.006. So luck almost never makes such a corner.

It does not matter if the data follows a normal curve, because the test only uses your own numbers.

You have met three tests that let the computer play. Do not mix them up:

- <b>Bootstrapping:</b> draws people with putting back. It shows how much a number jumps.
- <b>Permutation in NCA:</b> mixes X and Y. It shows what luck does without any link.
- <b>Permutation in MGA:</b> mixes the people between two groups. It shows what luck does without a real group difference.`],
    bottle: ['How to read a bottleneck table', `
The ceiling line says what you need for each level of the outcome. The <b>bottleneck table</b> writes this down for several conditions at the same time. It is made for people who have to decide something.

- Choose the <b>row</b> with the outcome you want.
- Read the <b>whole row</b>. Every number is a minimum that you must reach.
- <b>All</b> of them count at the same time. If one is missing, you do not get to this level.

> <b>Example:</b> for 70% loyalty the row says trust 20%, quality 40%, price NN. A customer has 80% trust and 30% quality. Trust is far above the minimum, but quality is too low. So 70% is not possible for this customer. Quality is the bottleneck, and the extra trust does not help.

To find the highest level a customer can reach, start at the lowest row and go up. Stop at the first row where one number is not reached.

What you often see: in the low rows most conditions say NN, and in the high rows more and more numbers appear. This makes sense. For a medium result you need little. For a top result everything must be right.

<b>Percent of what?</b> 0% is the lowest value in the data and 100% is the highest. So 40% quality does not mean 40% of the customers. Some programs also offer <b>percentiles</b>, and there the number does mean a share of the people. Check which one you have.`],
    level: ['From a percent to a score and back', `
A bottleneck table says "you need 35% trust". But your customers gave answers on a scale. So a manager will ask: which score is this?

Think of a road. It starts at the lowest value in your data (0%) and ends at the highest value (100%). 35% means: go 35% of the road.

<b>Score = lowest + percent ÷ 100 × (highest − lowest)</b>

- <b>Highest − lowest</b> is the length of the road.
- <b>Percent ÷ 100</b> is the share that you walk.
- Then <b>add the lowest value</b>, because the road does not start at 0.

> <b>Example:</b> trust goes from 2 to 7, and you need 35%. The road is 7 − 2 = 5 long. 0.35 × 5 = 1.75. So the score is 2 + 1.75 = 3.75.

The way back, from a score to a percent:

<b>Percent = (score − lowest) ÷ (highest − lowest) × 100</b>

A customer with a score of 4 has (4 − 2) ÷ 5 × 100 = 40%. This is more than 35%, so trust does not block this customer.

Why is this useful? "35% trust" says nothing to a manager. "A trust score of at least 3.75 on our scale from 1 to 7" is a goal that a firm can check in its next survey.

<b>Watch out:</b> NCA counts from the lowest and highest value <b>in your data</b>. If nobody ticked 1, the road starts at 2. In an IPMA (unit 12) it is different: there you take the two ends of the scale.`],
    nn: ['NN: not necessary at this level', `
NN stands for "not necessary". It is a real answer: for <b>this</b> level of the outcome, the condition can have any value, even the lowest one in your data.

It comes straight from the ceiling line. For a low outcome, the line starts high enough on the left side, so also people with the lowest X can reach it. For a high outcome you must go to the right, and then a number appears.

> <b>Example:</b> trust for bike customers. 40% loyalty: NN. 60% loyalty: NN. 80% loyalty: 25%. 100% loyalty: 55%. So you can have customers who are a bit loyal without any trust. But for very loyal customers trust is a must.

So a condition can be necessary for a high level and not for a low one. That is why the sentence "trust is necessary for loyalty" is not exact. Better: "trust is necessary <b>for high levels of</b> loyalty".

What NN does <b>not</b> mean:

- It does not mean that data is missing.
- It does not mean that the condition has no effect. On average more trust may still give more loyalty.
- It does not mean zero percent of the people.

For a manager NN is useful too. If the goal is only 60% loyalty, no money is needed for a minimum of trust. The money can go to the conditions that already have a number in this row.`],
    combo: ['What PLS-SEM and NCA say together', `
PLS-SEM asks: does more X help <b>on average</b>? NCA asks: do you need a <b>minimum</b> of X? The answers can be yes or no for both, so there are four cases.

- <b>Path yes, necessary yes:</b> first reach the minimum, then go on, because more helps. This is the most important kind of driver.
- <b>Path yes, necessary no:</b> more helps, but you can also reach the goal in other ways. Nice to have.
- <b>Path no, necessary yes:</b> make sure you have the minimum, then stop. More brings nothing.
- <b>Path no, necessary no:</b> forget it, at least for this outcome.

> <b>Example for the third case:</b> brakes on a bike. Without good brakes nobody is satisfied. But when they work, even better brakes do not make people happier. On average you see hardly any effect, and PLS-SEM would say "not important". NCA shows that it is a must.

This third case is the reason to use both methods. With PLS-SEM alone you would tell the firm to save money on the brakes.

How do you decide yes or no? For the path: p below 0.05. For necessary: d of 0.1 or more <b>and</b> p below 0.05.

In the report you can use one table: driver, path, p, d, p, and in the last column what it means for the firm.

<b>For the exam:</b> learn the two words "should have" (PLS-SEM) and "must have" (NCA).`],
    data: ['Which data goes into NCA', `
NCA draws one dot for each <b>person</b>. So for every person you need one number for X and one for Y. But trust is a construct with several questions. How do you get one number?

PLS-SEM has already done it. While it runs, it calculates a <b>score</b> for each person on each construct (latent variable score). It is a weighted sum of the answers, in which better questions count more. You export these scores and use them in NCA.

The order is therefore:

- Run PLS-SEM and check the measurement models. Bad questions give bad scores.
- Save the scores.
- Run NCA with them: plot, ceiling line, d, p, bottleneck table.

> <b>Example:</b> 250 people and 4 constructs. You get a table with 250 rows and 4 columns. For the plot of trust and loyalty you use two of the columns, so you see 250 dots.

You can use NCA without PLS-SEM too. Then you take the average of the questions, or a single question, or a fact like sales.

One detail: standardized scores have strange numbers, like −0.8 or 1.3. For managers it is nicer to change them back to the original scale (for example 1 to 7). d does not change when you do this, because the picture only gets another scale.

What does not work: p-values, averages and paths. They describe the <b>whole group</b>, so they would give you only one dot.`],
    replace: ['Why nothing can make up for a missing condition', `
In a regression, everything is added up: loyalty = 0.4 × trust + 0.3 × price + ... If trust is low, a very good price can bring the sum back up. The parts <b>balance</b> each other. This is called compensation.

A necessary condition does not work like a sum. It works like a <b>chain</b>. A chain is only as strong as its weakest link. If one link breaks, it does not matter how strong the others are.

> <b>Example:</b> a plant needs water, light and earth. If you forget the water, more light does not help. It makes things even worse. First water, then we can talk about light.

For a firm this changes where the money goes:

- <b>Regression thinking:</b> improve the thing with the strongest effect.
- <b>Bottleneck thinking:</b> first find the condition that is below its minimum. Improve this one, even if its average effect is small.

So a big discount for customers who do not trust the firm is wasted money. It may bring one more sale, but not high loyalty.

Is this always true for every single person? In real data a few people may break the rule, for example because of mistakes in the answers. NCA says that it is very unlikely, not that it is a law of nature.

<b>Watch out:</b> the condition does not have to be at the maximum. It only has to reach the <b>level in the bottleneck table</b> for the outcome you want.`],
    outlier: ['Outliers: when one person moves the line', `
An <b>outlier</b> is a person who is very different from all the others. In most methods one person among 300 does little. In NCA one person can change everything, because the ceiling line lies on the <b>top dots</b>.

Imagine an empty corner, and now one single dot appears in it: a customer with almost no trust and very high loyalty. The stairs line must go up over this dot. The empty area shrinks, and d falls.

> <b>Example:</b> with all 300 people d is 0.08, so trust is not necessary. Without one single person it is 0.21. So the whole result depends on this one dot. The reader must know this.

What do you do?

- <b>Look at the person.</b> Did they click the same number everywhere? Did they need only one minute for the survey? Then it is a mistake in the data, and you may take the person out.
- <b>If it is a real answer, keep it.</b> A real loyal customer without trust is a fact against your hypothesis.
- <b>Show both results</b>, with and without the person, and say what you did and why.

Never delete someone only because the result gets nicer. This is cheating, and in the oral exam somebody may ask.

An outlier can also work the other way. A person with an extremely high or low value makes the <b>scope</b> bigger, and then d changes too.

The straight line (CR-FDH) is a bit less sensitive than the stairs.`],
    steps: ['The way through an NCA', `
The steps go from thinking, to seeing, to measuring, to using.

- <b>1. Hypothesis.</b> Write it with the right words: "Trust is <b>necessary for</b> high loyalty." Not "trust has a positive effect", because this is a PLS-SEM hypothesis.
- <b>2. Data.</b> Collect it, or use the scores from PLS-SEM.
- <b>3. Scatter plot.</b> Look with your own eyes: is the upper left corner empty? Are there strange dots?
- <b>4. Ceiling line.</b> Stairs for few levels or an uneven edge, a straight line for many levels and a straight edge.
- <b>5. d and p.</b> Is the corner big enough, and is it more than luck?
- <b>6. Bottleneck table.</b> How much do you need for which level?

> <b>Example of a result in a report:</b> "Trust is a necessary condition for loyalty (CE-FDH, d = 0.23, p = 0.002). To reach 80% of the loyalty range, a customer needs at least 35% of the trust range."

Why do you look at the plot before you calculate? A number can hide problems. You see a data mistake or an outlier in the plot in one second.

And why does the table come last? If X is not necessary, its numbers in the table mean nothing. So check first, then read.

NCA is only two pages in a report, but it adds an answer that PLS-SEM cannot give. You can run it in SmartPLS or with a free package in R that is also called NCA.`],
  },
  of: {
    '13-logic': 'logic necsuf', '13-necsuf': 'necsuf logic', '13-corner': 'corner line', '13-line': 'line ceiling', '13-ceiling': 'ceiling line', '13-scope': 'd size', '13-dread': 'three perm', '13-dsize': 'size d', '13-perm': 'perm three',
    '13-bottle': 'bottle nn', '13-level': 'level bottle', '13-nn': 'nn bottle', '13-combo': 'combo logic', '13-data': 'data combo', '13-replace': 'replace bottle', '13-outlier': 'outlier ceiling', '13-steps': 'steps three',
  },
};
