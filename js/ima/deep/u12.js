// Unit 12: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    ipma: ['IPMA: from numbers to a decision', `
A path model tells a manager what matters. But the next question is always: "And what should I do on Monday?" The <b>IPMA</b> helps, because it adds a second piece of information: how good you already are.

Draw a map. From left to right: <b>importance</b> (how much it matters). From bottom to top: <b>performance</b> (how good you are, 0 to 100). Now there are four corners:

- <b>Important and weak:</b> start here. Every step forward helps the outcome.
- <b>Important and strong:</b> keep it up. Do not let it fall.
- <b>Not important and weak:</b> leave it. Getting better would change little.
- <b>Not important and strong:</b> maybe you spend too much here.

> <b>Example:</b> service has importance 0.40 and performance 55. If service goes up by 1 point, from 55 to 56, loyalty goes up by 0.40 points on its own 0 to 100 scale (with unstandardized effects, see the next text). For design with 0.05 it would be only 0.05 points.

Why not just take the most important one? If it is already at 90, there are only 10 points left, and the last points are the most expensive ones.

You can also make the map for single <b>questions</b>. This is even more useful, because "improve service" is vague, but "answer the phone faster" is clear.

<b>Watch out:</b> the map does not know what things cost. A manager still has to compare the price of each step.`],
    axes: ['The two sides of the map', `
<b>Importance</b> is the <b>total effect</b> on the outcome: the direct arrow plus all the indirect ways. Why total? Because the manager does not care which way the effect takes. If better service makes people loyal through trust, it is still a success of the service.

<b>Performance</b> is the <b>average score</b> of the construct, changed to a scale from 0 to 100. Why change it? Some questions go from 1 to 5, others from 1 to 7. An average of 4 is very good on the first and only medium on the second. On 0 to 100 you can compare them.

> <b>Example:</b> trust has a direct effect of 0.20 and an indirect effect of 0.15, so its importance is 0.35. Its average is 4.6 on a scale from 1 to 7, so its performance is 60. On the map trust is the point (0.35; 60).

The IPMA normally takes the <b>unstandardized</b> total effect. Then you can say: one point more performance here gives so many points more there. Some articles show the standardized effect. Then this sentence does not work, so say in your report which one you used.

To make the map easier to read, people often draw two lines: the average importance and the average performance of all the constructs. They cut the map into four fields.

Two things must be right before you use it:

- All questions must point in the <b>same direction</b>: high = good. A question like "I often have problems" must be turned around first.
- The weights of the questions should not be negative. If they are, the scores can leave the 0 to 100 scale.

p-values are not on the map. But check them: a driver that is not significant should not be your first advice.`],
    perf: ['How to turn an average into 0 to 100', `
You know this from a thermometer or a battery. 0 means the lowest possible, 100 means the highest possible. The question is: <b>how far along the way</b> is the average?

<b>performance = (average − lowest) ÷ (highest − lowest) × 100</b>

- On top: how far you have come from the start.
- At the bottom: how long the whole way is.

> <b>Example:</b> an average of 3.4 on a scale from 1 to 5. You have come 2.4 steps from the 1. The whole way is 4 steps. 2.4 ÷ 4 = 0.60, so the performance is 60.

Why do you take away the lowest value? Because most survey scales start at 1, not at 0. Somebody who always clicks 1 is as unhappy as possible. This must be 0, not 20. If you just divide 3.4 by 5, you get 68, and this is too friendly.

Test your formula with the two ends. The lowest answer must give 0 and the highest must give 100. For 1 to 5: (1 − 1) ÷ 4 = 0 and (5 − 1) ÷ 4 = 1. It works.

The length of a scale is <b>highest minus lowest</b>. From 1 to 7 there are 7 numbers, but only 6 steps. Think of a fence: 7 posts, 6 gaps.

The same formula comes back in unit 13. In the bottleneck table 0% is the lowest value in the <b>data</b> and 100% the highest. This is the difference between the two: here you take the ends of the <b>scale</b>.

<b>Watch out:</b> SmartPLS starts with the lowest and highest answer in your data. If nobody clicked 1, the performance is wrong. So first set the range of every question to the real scale, for example 1 and 7.`],
    mga: ['MGA: is the difference between two groups real?', `
You run the model for Germany and for Poland. The path from trust to loyalty is 0.31 and 0.19. Is trust more important in Germany? Not so fast. Two numbers from two samples are almost never the same. The difference can be luck.

<b>MGA</b> (multigroup analysis) tests the <b>difference itself</b>. H0 says: in the whole population the path is the same in both countries. If the p-value of the difference is below 0.05, you reject this.

The classic trap: "It is significant in Germany and not in Poland, so the countries are different." This is wrong. Significant or not depends on the number of people too.

> <b>Example:</b> in Germany you asked 400 people: path 0.20, p = 0.001. In Poland you asked 60 people: path 0.21, p = 0.11. One is significant and the other one is not, but the paths are nearly the same! The only difference is how many people answered.

How does the <b>permutation test</b> work? The computer mixes all the people and makes two new groups at random. In these groups the country means nothing, so a difference is pure luck. It does this 1,000 times or more. If your real difference is bigger than 95% of these, it is significant.

Before MGA, check two things: MICOM must be OK (the construct means the same), and the groups should not have very different sizes.

You can use MGA for all known groups: countries, men and women, new and old customers.`],
    mgaread: ['How to read an MGA table', `
In an MGA table you see one row for each arrow: the path in group 1, the path in group 2, often the difference, and the p-value of the difference. Read it in this order.

- <b>First the p-value of the difference.</b> 0.05 or higher: stop. You say that there is no clear difference, even when one number looks bigger.
- <b>Then the two paths.</b> If the difference is significant, look at which one is bigger.
- <b>Then the meaning.</b> Why could it be like this? Use what you know about the countries.

> <b>Example:</b> price → loyalty is −0.12 in Denmark and −0.41 in Poland, p of the difference = 0.006. The difference is real. Both are minus, and the effect is much stronger in Poland. So customers in Poland react more to the price. A price increase is more dangerous there.

With minus signs look at the distance from zero. −0.41 is the "smaller" number, but the <b>stronger</b> effect.

Some programs give a <b>one-sided</b> p-value for the difference. Then values close to 0 <b>and</b> close to 1 are significant: 0.98 means that the second group is clearly bigger. So check in the program what the p-value means.

If you compare more than two groups, for example five countries, there are many pairs. By luck alone one of them may be significant. So use a stricter level.

<b>Watch out:</b> the table is only worth something if MICOM was OK before.`],
    micom: ['Measurement invariance: do both groups mean the same thing?', `
Imagine two people measure the same table. One gets 100 and the other one gets 39. Is the table different? No, one used centimetres and the other one used inches. Before you compare numbers, you must know that both used the <b>same ruler</b>.

In a survey the ruler is your set of questions. People in two countries can understand the same question in different ways. "I trust this shop" may mean "it is honest" in one country and "the products are good" in another. Then a different path does not tell you anything about trust. It only tells you about words.

<b>Measurement invariance</b> means that the construct is measured in the same way in all groups. In PLS-SEM you check it with <b>MICOM</b> (measurement invariance of composite models).

> <b>Example:</b> loyalty is measured with "I would recommend the shop". In one country people often recommend shops, in the other one it is not polite to give advice. So this question works differently, although the translation is perfect.

What can you do to get it right? Work with care <b>before</b> the survey: translate, let another person translate it back, and test the questions with a few people in each country (unit 1).

If MICOM fails, you may not compare the paths. You can still analyse each country alone. Often one single question is the reason. Then take it out in both countries and test again.`],
    micomread: ['The three steps of MICOM, and what each one allows', `
The steps go from easy to strict. You only go on when a step is passed.

<b>Step 1, configural:</b> is everything set up in the same way? Same questions, same data cleaning, same settings. There is no number for it. You check it yourself.

<b>Step 2, compositional:</b> are the scores built in the same way? The computer makes the scores once with the weights of group 1 and once with the weights of group 2. If both give nearly the same scores, their correlation is almost 1. A permutation test checks if it is really lower than 1. Here you want a p of <b>0.05 or higher</b>. So 0.985 with p = 0.30 is OK, and 0.97 with p = 0.01 is not.

<b>Step 3, equal means and variances:</b> do both groups have about the same average and the same spread?

What it means for you:

- Step 1 or 2 fails: <b>no comparison</b>.
- Steps 1 and 2 are OK: <b>partial</b> invariance. You may compare the <b>paths</b>.
- All three are OK: <b>full</b> invariance. You may also <b>pool</b>, so put the people of both groups in one file.

> <b>Example:</b> the Danes are more satisfied on average than the Germans. Then step 3 fails, but this is not bad. It is a real result. The way the construct is built is the same, so you can still compare what satisfaction <b>does</b> in each country.

Why does pooling need step 3? If one country is higher in everything, the mixed file shows a link between all these things, only because of the country. You would see effects that do not exist inside any country.`],
    partial: ['Why partial invariance is enough to compare paths', `
A path answers the question: if trust goes up by one step, how much does loyalty go up? For this it does not matter where people <b>start</b>. It only matters that trust and loyalty mean the same in both groups.

This is why steps 1 and 2 are enough. They make sure that the construct has the same questions and is built in the same way. Step 3 asks if the averages and the spread are equal, and this is not needed for the paths.

> <b>Example:</b> two hills. One starts at the sea, the other one starts at 500 metres. You can still compare how <b>steep</b> they are. The path is the steepness. The average is the height at the start.

When do you need step 3? When you want to put all the people in one file and calculate one model for everybody (pooling). Then the different starting heights would disturb the picture.

In real studies step 3 often fails, at least for some constructs. This is normal, because countries and age groups often have different averages. So do not be disappointed. Partial invariance is what most studies get, and MGA is allowed with it.

A sentence for the report: "MICOM showed partial measurement invariance for all constructs. So we compared the paths with a multigroup analysis and did not pool the data."

<b>Watch out:</b> "partial" sounds like "not good enough". Here it means exactly what you need for comparing paths.`],
    hoc: ['Higher-order constructs', `
Some ideas are so big that they have sides, and each side is an idea too. "Service quality" has speed, kindness and knowledge. You can measure each side with its own questions, and then join the sides into one big construct. This is a <b>higher-order construct</b>. The sides are called lower-order components.

Why do this?

- <b>Fewer arrows.</b> The model is easier to read, and each arrow says more.
- <b>Less overlap.</b> If the three sides are strongly linked, they give high VIF values as three predictors. As one construct they no longer fight each other as predictors of loyalty. But if the big construct is formative, check the VIF of its parts too: high overlap makes the weights hard to trust.
- <b>It fits the theory.</b> People often think of "the service" as one thing.

> <b>Example:</b> 4 sides of brand image point at 3 outcomes: 12 arrows. With one big construct there are 3 arrows, plus the links from the 4 sides to the big one.

The big construct can also be reflective or formative. If the sides build the idea (speed, kindness and knowledge build service quality), it is formative. Then you use the checks for formative constructs: redundancy analysis, VIF and weights.

What does it cost? You lose detail. If you only see "service quality matters", you do not see which side does the work. The weights of the sides help here.

<b>Watch out:</b> do not join things only because it makes the picture nicer. There must be a theory that says that the parts belong together. And you must check the small constructs first, then the big one.`],
    fimix: ['Hidden groups and FIMIX-PLS', `
When you know who belongs to which group, you compare them with MGA. But often you do not know. Nobody has a label on the head that says "I only care about the price". Such groups are <b>hidden</b>. The difficult name is <b>unobserved heterogeneity</b>. Heterogeneity means that people are different. Unobserved means that you did not measure the reason.

<b>FIMIX-PLS</b> looks for groups in which the <b>arrows</b> are different. You tell the program: "Try 2 groups. Now try 3. Now try 4." For each number it shows how well the result fits. You compare these fit numbers and also look at the size of the groups. A group with only 12 people is not useful.

> <b>Example:</b> FIMIX says that two groups are best, with 60% and 40% of the people. In the first group price → loyalty is −0.50, in the second one it is −0.05. Now you look at who they are. Many people in the first group are students. So you have found an explanation, and a firm can treat the two groups in different ways.

FIMIX is good at finding <b>how many</b> groups there are. To sort the people into the groups, there are other methods, for example <b>PLS-POS</b>.

It is not the same as cluster analysis. Cluster analysis groups people with similar <b>answers</b>. FIMIX groups people for whom the <b>effects</b> are similar.

If FIMIX finds nothing, this is good news too. Then one model for everybody is fine.`],
    hidden: ['How groups can cancel each other out', `
An average can hide a lot. If you put one hand in ice water and the other one in hot water, the average temperature is nice. But neither hand feels good.

The same happens with paths. If an effect is plus in one group and minus in another, the path for everybody is near zero. You would write "no effect", and this would be true for nobody.

> <b>Example:</b> a bike firm raises its prices. For people who love brands a high price is a sign of quality: +0.35. For people who look for a bargain it is bad: −0.35. In the whole sample the path is about 0. The firm thinks that prices do not matter, and it is wrong for all its customers.

When should you think of hidden groups?

- Theory says there should be an effect, but you find none.
- R² is much lower than in other studies.
- You find different results in different samples.

What can you do? First test the groups that you know, with MGA (age, country, gender). Then look for hidden ones with FIMIX-PLS. The authors of the PLS-SEM book advise checking this in every study, as a normal extra test.

This is close to moderation (unit 11). There, a third thing that you <b>measured</b> makes the effect stronger or weaker. Here it is a third thing that you did <b>not</b> measure.

<b>Watch out:</b> do not delete a group because it "disturbs" the result. The difference is the result.`],
    tool: ['Which tool answers which question?', `
Four short names that are easy to mix up. Do not learn them as letters. Learn the <b>question</b> that each one answers.

- <b>IPMA: "What should we improve first?"</b> It is for managers. It compares how important something is with how good you are. No groups are needed.
- <b>MICOM: "Do we measure the same thing in both groups?"</b> It is a check before a comparison. It gives no result for managers.
- <b>MGA: "Is the effect different in the two groups?"</b> You know the groups before. It gives a p-value for the difference.
- <b>FIMIX-PLS: "Are there groups that we do not know?"</b> It looks for them.

> <b>One story with all four:</b> Solsikke Bikes sells in Denmark and Spain. MICOM shows that both countries understand the questions in the same way. MGA shows that price matters more in Spain. Inside Spain FIMIX finds two hidden types of customers. At the end an IPMA for each country shows where the firm should start.

A quick way to decide: does the question talk about <b>groups</b>? If no, it is IPMA. If yes, do you <b>know</b> the groups? If no, it is FIMIX. If yes: is it about the <b>meaning</b> of the questions (MICOM) or about the <b>strength</b> of an arrow (MGA)?

<b>Memory trick:</b> MI<b>CO</b>M checks if you may <b>co</b>mpare. M<b>G</b>A compares the <b>g</b>roups. F<b>I</b>MIX finds the <b>i</b>nvisible ones. I<b>P</b>MA sets the <b>p</b>riorities.`],
    order: ['The way to a fair comparison between countries', `
When you compare countries, a difference can come from three places: from the <b>questions</b>, from <b>luck</b>, or from <b>real life</b>. Only the third one is interesting. The steps take away the first two, one after the other.

- <b>1. Same questions.</b> Translate with care and ask the same things in each country. This takes away differences that you made yourself.
- <b>2. Good measures in each country.</b> Check loadings, reliability, AVE and HTMT in each group <b>alone</b>. A question can work well in one country and badly in another.
- <b>3. MICOM.</b> Is the construct built in the same way? This takes away differences in meaning.
- <b>4. MGA.</b> Is the difference bigger than luck?
- <b>5. Explain.</b> Now you can talk about culture, prices or laws.

> <b>Example of what goes wrong:</b> a group finds that trust matters less in Spain and writes two pages about Spanish culture. Then the teacher asks: "Did you check MICOM?" They did not. It turns out that one word in the Spanish survey had another meaning.

You also need enough people <b>in each group</b>, not only in total. With 200 people in Denmark and 40 in Spain, the Spanish paths are full of noise. Use the inverse square root method (unit 7) for each group.

And the people should be alike in other things. If you asked students in one country and families in the other one, you compare ages and not countries.`],
  },
  of: {
    '12-ipma': 'ipma axes', '12-map': 'ipma axes', '12-ipmaaxes': 'axes ipma', '12-perf': 'perf axes', '12-mga': 'mga micom', '12-micom': 'micom micomread', '12-micomread': 'micomread partial', '12-micom2': 'partial micomread',
    '12-hoc': 'hoc', '12-fimix': 'fimix hidden', '12-hidden': 'hidden fimix', '12-tool': 'tool ipma fimix', '12-mgaread': 'mgaread mga', '12-order': 'order micom',
  },
};
