// Unit 7: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    sem: ['What SEM adds to regression', `
A regression has one outcome and one or more predictors. But many ideas in marketing are chains: good quality makes people satisfied, satisfied people trust the firm, and people who trust it stay loyal. Here satisfaction is an outcome <b>and</b> a predictor.

You could run three regressions one after the other. <b>Structural equation modeling (SEM)</b> puts everything into one model. This has three advantages:

- <b>You see the whole chain.</b> You can say how much of the effect of quality goes through satisfaction (unit 11).
- <b>You can work with constructs.</b> Trust is not one question. It is a hidden idea that you measure with several questions.
- <b>It takes measurement error into account.</b> Nobody answers a survey perfectly. A regression with one question acts as if every answer was exact. SEM uses several questions and gives more weight to the better ones.

> <b>Example:</b> Solsikke Bikes draws four circles: quality, service, satisfaction and loyalty. Three arrows are three hypotheses. One run of the program gives a number for each arrow and an R² for satisfaction and for loyalty.

The number on an arrow is the <b>path coefficient</b>. You read it like a beta in regression. Close to 0 is weak, 0.50 is strong. A minus means that one goes down when the other goes up, for example price and satisfaction.

What SEM cannot do: it does not prove that the arrows go in the right direction. You draw them from theory. The program only tells you how strong the links are <b>if</b> your drawing is right.`],
    goal: ['What PLS-SEM tries to do', `
Every method has a goal, and the goal explains everything else about it. <b>PLS-SEM</b> wants to explain as much as possible of the outcomes. In other words: it makes the unexplained part (the residuals) as small as possible, so the R² gets as high as possible.

PLS stands for <b>partial least squares</b>. "Least squares" you know from OLS regression in unit 5. "Partial" means that the program does not solve the whole model at once. It solves it in small parts, one regression after the other, again and again.

What does it do with the constructs? It makes a <b>score</b> for each person. The score is a weighted sum of the answers. Questions that are more useful get more weight. After that, trust is just a column of numbers, and the program can run normal regressions between the columns.

> <b>Example:</b> three trust questions get the weights 0.45, 0.38 and 0.31. The trust score of Anna is made from her three answers with these weights. The same is done for satisfaction. Then the arrow is a regression from one column to the other.

Because it is built on simple regressions, PLS-SEM runs easily with big models and with data that is not normal.

The other kind, <b>CB-SEM</b>, has another goal: to copy the whole table of correlations between the questions as well as possible. That is good for testing if a theory fits.`],
    endo: ['Exogenous and endogenous constructs', `
The words sound hard, but the idea is easy. Look at each circle and ask: does an arrow from another construct <b>point at</b> it?

- <b>No:</b> it is <b>exogenous</b>. "Exo" means outside. Its reasons lie outside your model. You do not try to explain it.
- <b>Yes:</b> it is <b>endogenous</b>. "Endo" means inside. The model explains it, at least in part.

One arrow is enough to make a construct endogenous. It does not matter how many arrows go out from it. So a construct in the middle of a chain is endogenous too, although it also explains others.

> <b>Example:</b> advertising points at brand image, and brand image points at buying. Advertising is exogenous. Brand image and buying are both endogenous.

Why do you need these words?

- Only endogenous constructs have an <b>R²</b>. It makes no sense to ask how much of advertising is explained if nothing explains it.
- You check the <b>VIF</b> for all constructs that point at the same endogenous construct.
- In PLSpredict (unit 10) you look at the main endogenous construct.

You will also read "independent" and "dependent" variables. This is nearly the same, but a construct in the middle would be both. That is why SEM uses its own words.

<b>Memory trick:</b> <b>en</b>dogenous has arrows <b>en</b>tering.`],
    inner: ['The two parts of a path model', `
A path model is really two models in one drawing.

<b>The measurement model (outer model)</b> is about the links between a circle and its boxes. It answers: do my questions measure this idea well? Every construct has its own small measurement model.

<b>The structural model (inner model)</b> is about the arrows between the circles. It answers: does quality lead to satisfaction? These arrows are your hypotheses.

> <b>Example:</b> "The bike runs well", "The bike does not break" and "The bike is made well" are three boxes linked to the circle quality. This is the measurement model of quality. The arrow from quality to satisfaction belongs to the structural model.

Think of a scale in the kitchen. The measurement model asks if the scale works. The structural model uses the numbers from the scale to bake a cake. A good recipe does not help when the scale is wrong.

Different numbers belong to the two parts. You do not have to know these names yet. You learn them in units 8 to 10. Look only at which part they belong to:

- <b>Measurement:</b> loadings, weights, reliability, AVE, HTMT.
- <b>Structure:</b> path coefficients, R², f², PLSpredict.

If you know which part a number belongs to, half of the exam questions get easier. "The AVE is too low" is always about the questions. "The f² is small" is always about an arrow.

<b>Memory trick:</b> the <b>outer</b> model has the boxes at the outer edge of the drawing. The <b>inner</b> model is what stays in the middle.`],
    reflective: ['Reflective measurement', `
In a <b>reflective</b> measure the construct is the cause, and the answers are its effect. The hidden idea is reflected in the answers, like your face in a mirror. If you smile, every mirror in the room shows a smile.

So the arrows go from the circle <b>out</b> to the boxes. Three things follow from this:

- <b>The questions move together.</b> If trust goes up, all the trust answers go up. High correlations are what you want.
- <b>The questions can replace each other.</b> They are like several mirrors for the same face. If you drop one good question, the meaning of the construct stays the same.
- <b>Every question has its own error.</b> One person reads a word in another way. With several questions, these small errors balance out.

> <b>Example:</b> trust is measured with "They keep their promises", "I can rely on them" and "They are honest with me". A person who trusts the firm says yes to all three.

Most feelings and opinions are measured in this way: satisfaction, trust, loyalty, joy.

Because the answers should agree, you check exactly this: loadings, reliability (alpha, ρA, ρc) and AVE. And you check with HTMT that the construct is different from the others (unit 8).

<b>Watch out:</b> reflective does not mean that you ask the same sentence three times. The questions should show the same idea from slightly different sides.`],
    formative: ['Formative measurement', `
In a <b>formative</b> measure it is the other way round: the parts build the construct. The boxes are like ingredients of a soup. So the arrows go from the boxes <b>in</b> to the circle.

Three things follow from this:

- <b>The parts do not have to move together.</b> A shop can have fast delivery and rude staff. This is not a mistake in the data.
- <b>The parts cannot replace each other.</b> If you take the carrots out, it is another soup. So before you drop a part, ask what part of the meaning you lose.
- <b>The parts should not overlap too much.</b> If two parts say the same, you cannot see which one matters. High correlations are a problem here.

> <b>Example:</b> "How good is our service?" is built from delivery, returns, staff and opening hours. A better hotline makes the service better, but it does not make the delivery faster.

Formative measures are useful for managers, because each part is something they can work on. The program gives each part a <b>weight</b>, so you see which one adds the most.

The checks are different: redundancy analysis, VIF and the weights (unit 9). Never use alpha or AVE, because these ask if the answers agree.

<b>Watch out:</b> you must think of all the important parts <b>before</b> the survey. If you forget one, no statistics can bring it back.`],
    test: ['How to tell reflective from formative', `
The type is not something the computer tells you. You decide it from the <b>meaning</b> of the questions. These four questions help:

- <b>What comes first?</b> Does the idea make people answer like this (reflective), or do the parts together make the idea (formative)?
- <b>If one goes up, must the others go up too?</b> Yes: reflective. No: formative.
- <b>Can you swap the questions?</b> If you could replace one with a similar sentence and nothing changes, it is reflective.
- <b>What if you drop one?</b> If the meaning stays, it is reflective. If a piece is missing, it is formative.

> <b>Example:</b> the health of a person. Reflective: "I feel fit", "I feel healthy", "I have a lot of energy". All three come from the same feeling. Formative: sleep, food, sport and no smoking. These build health, and a person can sleep well and still smoke.

The example shows an important point: the <b>same idea</b> can be measured in both ways. So never say "health is formative". Say "health is <b>measured</b> in a formative way here". It depends on the questions you ask.

Why does it matter so much? If you choose the wrong type, you use the wrong checks. You could throw out a formative part because it "does not agree with the others", although it was never supposed to agree. Your results would then be about another idea than you think.`],
    cbsem: ['PLS-SEM and CB-SEM side by side', `
Both methods draw circles, boxes and arrows. They differ in what they want.

<b>CB-SEM</b> asks: could this theory have produced my data? It takes your model, works out which correlations the questions should have, and compares them with the real ones. If the two tables are close, the model <b>fits</b>. So it is made for <b>testing</b> a theory that is already well known.

<b>PLS-SEM</b> asks: how well can I explain and predict the outcome? It looks for the strongest drivers. So it is made for <b>prediction</b> and for theories that are still growing.

Known programs: <b>SmartPLS</b> for PLS-SEM, <b>AMOS</b> and <b>LISREL</b> for CB-SEM.

> <b>Example:</b> a professor wants to test if a famous model of trust is also true in Denmark: CB-SEM. A firm wants to know which of eight things it should improve to get more loyal customers: PLS-SEM.

Some technical points follow from this:

- <b>Formative constructs:</b> easy in PLS-SEM, hard in CB-SEM.
- <b>Loops</b> and <b>linked error terms:</b> only possible in CB-SEM.
- <b>Scores for each person:</b> PLS-SEM gives you clear ones. You need them for IPMA (unit 12) and NCA (unit 13).
- <b>Normal data:</b> PLS-SEM does not need it.

Neither one is better in general. The PLS-SEM book says that the two complete each other. In the oral exam, always answer with <b>your goal</b> and <b>your model</b>, not with "it is easier".`],
    reasons: ['Good and bad reasons for PLS-SEM', `
In every PLS-SEM article there is a sentence that says why the authors chose this method. Reviewers and examiners read it carefully, because many people give a weak reason.

<b>Good reasons:</b>

- You want to predict an outcome or find its key drivers.
- Your model has formative constructs.
- Your model is big, with many constructs and questions.
- You need the scores of the constructs for a next step, like IPMA or NCA.

<b>Weak reasons when they stand alone:</b>

- "We have only a few answers."
- "Our data is not normal."
- "It is easy to use."

Why is the small sample a weak reason? PLS-SEM still gives you numbers with few people, where CB-SEM may stop. But getting numbers is not the same as getting <b>good</b> numbers. A small sample has a lot of noise. You miss real effects (Type II errors), and the numbers would be different with other people.

> <b>Example:</b> 45 answers from your friends stay 45 answers from your friends. No method can make them speak for all customers. When a small sample is OK: the population itself is small, for example the 80 bike shops in a region, and you asked 60 of them.

"Not normal" is a fine extra point, but the other method can often handle it too. So start with the goal, then the model, and only then the data.`],
    ten: ['The 10-times rule', `
How many people do you need? The oldest answer in PLS-SEM is the <b>10-times rule</b>: find the construct with the most arrows pointing at it, and multiply this number by 10.

Where does it come from? PLS-SEM solves the model in small regressions. The biggest regression is the one with the most predictors. If you have enough people for this one, you have enough for all the smaller ones. The rule says 10 people for each predictor.

So you do not add up all the arrows of the model. Only the construct with the <b>most</b> counts.

> <b>Example:</b> 5 arrows point at loyalty and 3 point at satisfaction. The rule asks for 5 × 10 = 50 people.

Which arrows count? All that point <b>at</b> a construct. In a reflective construct the arrows to the questions go out, so they do not count. In a formative construct they go in, so a construct with 7 formative questions needs 70.

Why is it only a rough guide? It never asks <b>how strong</b> the effects are. A strong effect can be seen with few people. A weak one needs many. The rule gives the same number for both. So it often says that a sample is big enough when it is not.

In your report, use a better method, like the inverse square root method or a power analysis with the free program G*Power. You can mention the 10-times rule, but do not build your plan on it.`],
    inverse: ['The inverse square root method', `
This method asks a better question: what is the <b>smallest path</b> that I still want to find? A small path is hard to see, so it needs many people.

The formula is <b>n > (2.486 ÷ smallest path)²</b>. Where does it come from? The noise (standard error) of a path is about 1 ÷ √n. You want the path to be at least 2.486 times as big as the noise. If you solve this for n, you get the formula. The name comes from the 1 ÷ √n: one divided by a square root.

And 2.486? It has two parts: about 1.645 for the 5% level (one-sided) and about 0.841 for the 80% power. Other levels have other numbers: 2.123 for 10% and 3.168 for 1%.

For a two-sided test you would take 1.96 + 0.84 = 2.80. For a path of 0.20 this gives about 196 people and not 155. The book uses 2.486, so use 2.486 in the exam.

You can also go back from the people to the path: <b>smallest path = 2.486 ÷ √n</b>. With 250 people this is 2.486 ÷ 15.81 = 0.157.

> <b>Example:</b> the smallest path is 0.28. 2.486 ÷ 0.28 = 8.88. Squared: 78.8. You need 79 people. Always round up, because 78 would be just too few.

How do you choose the smallest path? Look at earlier studies on your topic. If they found paths of 0.20 to 0.40, plan with 0.20. If you have no idea, 0.15 to 0.20 is a careful choice.

Plan this <b>before</b> the survey. Then add some extra people, because a part of the answers will not be usable.

<b>Watch out:</b> the method is a bit too careful. It often gives slightly more people than you need. This is no problem.`],
    smaller: ['Why small effects need so many more people', `
Noise gets smaller when you ask more people, but slowly. It falls with the <b>square root</b> of n. With 4 times as many people, the noise is only half as big. With 9 times as many, it is a third.

Now turn this around. You want to find an effect that is only half as big. Then the noise must also be half as big. For this you need 4 times as many people.

> <b>Example:</b> think of a photo in the dark. To see something half as bright, it is not enough to wait twice as long. You must wait much longer, because the picture is full of noise.

Some numbers for a 5% level and 80% power:

- path 0.40: 39 people
- path 0.30: 69 people
- path 0.20: 155 people
- path 0.10: 619 people
- path 0.05: 2,473 people

What does this mean for you? A student project with 150 people can find paths of about 0.20 or more. Smaller ones will often be "not significant", also when they are real. So do not write that there is no effect. Write that your sample was made to find paths of 0.20 or more.

And ask if a tiny path would matter at all. If not, you do not need 2,000 people. The question "what is the smallest effect that is still interesting?" comes from your theory and from the firm, not from statistics.`],
    order: ['Why the measurement comes before the arrows', `
Imagine a study that says: tall people earn more. Then you learn that the ruler was broken. Do you still believe the result? No. You do not even look at it. It is the same with a path model.

The arrows are calculated from the <b>scores</b> of the constructs, and the scores come from the questions. If the trust questions do not measure trust, the arrow from trust to loyalty is not about trust. The number may look nice, with a small p-value, but nobody knows what it means.

So the order is as follows. You do not have to know all these names yet. You learn them in units 8 to 13. Look only at which step they belong to:

- <b>Step 1, measurement model:</b> for reflective constructs loadings, reliability, AVE and HTMT. For formative ones redundancy analysis, VIF and weights.
- <b>Step 2, structural model:</b> VIF of the predictors, paths, R², f², PLSpredict.
- <b>Step 3, extra questions:</b> mediation, moderation, groups, IPMA, NCA.

> <b>Example:</b> satisfaction has an AVE of 0.41. You look at the loadings, drop a question with 0.35, and the AVE goes up to 0.55. Now the scores are different, and so are the paths. If you had written about the paths first, you would have to write it all again.

It is also a protection for you. If you see the arrows first, you may like them, and then you are less strict with the questions.

In your report you show the results in the same order. Reviewers expect it.`],
    algo: ['What the PLS algorithm does', `
You press start, and a moment later all the numbers are there. This happens in between:

- <b>First scores.</b> The program makes a score for each person and each construct from the answers.
- <b>Look at the neighbours.</b> It looks which constructs are linked by arrows and makes the scores fit better to each other.
- <b>New weights.</b> It works out again how much each question counts, and makes new scores.
- <b>Repeat.</b> It does this again and again, until the weights almost stop changing.

This last point is called <b>convergence</b>: the numbers come together in one stable result. After that the program calculates the final loadings and paths.

> <b>Example:</b> a weight is 0.500 in round 1, then 0.431, 0.419, 0.417 and 0.417. It does not move any more, so the program stops after a few rounds.

There is a limit, so that the program does not run for ever: <b>3,000 rounds</b> in SmartPLS 4. Older books say 300. Most models need fewer than 20 rounds.

What if it reaches the limit? Then the numbers were still moving. Do not use them. Look for the reason: often a very small sample, or a question where all people gave the same answer.`],
    single: ['Constructs with only one question', `
With several questions you can compare: do people who say yes to the first one also say yes to the others? If they do, the measure is <b>reliable</b>. With only <b>one</b> question there is nothing to compare, so you can never know how much of the answer is noise.

The program does not warn you. It gives a loading of 1.00 and a reliability of 1.00. This looks perfect, but it only means that the question agrees with itself.

> <b>Example:</b> you ask only "Do you trust the firm?". One person thinks about the price, another one about data protection. Both click 4. With three questions you would have seen the difference.

When is one question fine?

- For <b>facts</b>: age, number of employees, sales, number of visits. They are clear and nobody has to interpret them.
- For the <b>one overall question</b> in a redundancy analysis (unit 9).

When is it risky? For feelings and opinions: trust, satisfaction, loyalty. Studies show that one question often predicts worse than several questions. The links to other constructs then look weaker than they are, because the noise hides them.

Why do people still do it? The survey gets shorter, and fewer people stop in the middle. This is a real advantage. A good middle way is three questions for each important construct.

<b>In the oral exam:</b> if you used a single question, say why, and name it as a limit.`],
    proc: ['The whole way through a PLS-SEM study', `
The seven steps are one long chain. Each one gives something to the next.

- <b>Draw the structural model.</b> Read the literature and draw circles and arrows. Each arrow needs a reason.
- <b>Choose how to measure.</b> For each circle take questions from earlier studies, and decide: reflective or formative?
- <b>Collect and check the data.</b> Look for missing answers, people who always click the same number, and strange values.
- <b>Run the algorithm.</b> It calculates scores, loadings, weights and paths. Check that it reached a stable result (convergence).
- <b>Check the measurement models.</b> Do the questions work?
- <b>Check the structural model.</b> Are the arrows significant, and how strong are they? You use bootstrapping for this.
- <b>Draw conclusions.</b> Answer your research question and give advice.

> <b>Example of what goes wrong:</b> a group sends out the survey first and thinks about the model later. Then they see that they need an overall question for a formative construct. It is too late. They cannot ask the people again.

The first two steps take a lot of thinking and no computer. They decide how good your study can be. The steps in the program take only minutes.

You can use the same list for your group report: theory (steps 1 and 2), method (steps 2 to 4), results (steps 5 and 6) and discussion (step 7).`],
  },
  of: {
    '7-why': 'sem inner', '7-goal': 'goal cbsem', '7-endo': 'endo sem', '7-inner': 'inner order', '7-reflective': 'reflective test', '7-refform': 'test reflective formative', '7-arrows': 'formative reflective', '7-dropform': 'formative test',
    '7-cbsem': 'cbsem goal', '7-badreason': 'reasons cbsem', '7-tenrule': 'ten inverse', '7-inverse': 'inverse smaller', '7-smaller': 'smaller inverse', '7-order': 'order algo inner', '7-single': 'single reflective', '7-proc': 'proc order',
  },
};
