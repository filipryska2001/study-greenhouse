// Unit 10: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    path: ['How to read a path coefficient', `
A <b>path coefficient</b> is the number on an arrow. It says how strongly the construct at the start of the arrow is linked to the one at the end.

PLS-SEM works with <b>standardized</b> data. Every construct has the mean 0, and one step is one standard deviation. So you read a path like this: when X goes up by one standard deviation, Y goes up by [path] standard deviations, and the other predictors of Y stay the same.

> <b>Example:</b> trust → loyalty is 0.30, and price → loyalty is −0.20. Trust has the stronger link, because 0.30 is further away from zero than 0.20. The minus says: the higher the price feels, the lower the loyalty.

What does one standard deviation mean in real life? It is a "normal difference" between people. If trust has a standard deviation of 1.2 points on the 7-point scale, one step is 1.2 points.

Because all paths use the same steps, you can <b>compare</b> them inside one model. This is the big advantage.

How strong is strong? There is no fixed rule. Around 0.10 is weak, 0.30 is clear, and 0.50 or more is strong in marketing. Compare with earlier studies.

<b>Watch out:</b> three typical mistakes. A path is not a percent. It is not a chance. And it is not a cause by itself, because the direction of the arrow comes from your theory.`],
    sig: ['Is an arrow significant? Three ways to see it', `
Your path is a number from one sample. The question is: could the true path be zero? H0 says yes. Bootstrapping gives you three ways to check it, and they normally agree.

- <b>t-value:</b> path ÷ standard error. At the 5% level it must be above 1.96 (leave out the minus).
- <b>p-value:</b> must be below 0.05.
- <b>95% interval:</b> zero must not be inside.

> <b>Example:</b> the path is −0.18, t = 2.40, p = 0.016, interval [−0.33; −0.03]. All three say: significant. The interval is fully below zero, so the effect is negative.

A negative path can be a success for your hypothesis. If you wrote "a higher price leads to less satisfaction", then a significant minus <b>supports</b> it. A significant path with the <b>wrong</b> sign does not support your hypothesis.

What does "not significant" mean for the path? You cannot say if it is different from zero. You do not take the arrow out of the model. You report it, because "not supported" is a result too.

The interval gives you something extra. [0.02; 0.41] is significant, but the true path could be tiny or quite strong. You do not know much. [0.24; 0.35] tells you a lot more.

<b>Watch out:</b> 1.96 is for two-sided tests at 5%. If a hypothesis has a direction and the authors say that they test one-sided, the limit is 1.65.`],
    total: ['Direct, indirect and total effect', `
Water can flow from a lake to the sea through one river or through two. To know how much arrives, you count all the ways. It is the same in a path model.

- <b>Direct effect:</b> the arrow from X straight to Y.
- <b>Indirect effect:</b> the way through another construct. You <b>multiply</b> the paths along this way.
- <b>Total effect:</b> you <b>add</b> all the ways.

So the rule is: along one way multiply, between ways add.

> <b>Example:</b> service → trust is 0.50 and trust → loyalty is 0.40. The direct arrow service → loyalty is 0.20. Indirect: 0.50 × 0.40 = 0.20. Total: 0.20 + 0.20 = 0.40. So half of the effect goes through trust.

Why multiply? Service goes up by 1, so trust goes up by 0.50. Loyalty gets 0.40 of this change: 0.40 of 0.50 is 0.20. Each step passes on only a part, so an indirect effect is smaller than each of its two paths (as long as the paths are below 1).

If there are two mediators, there are two indirect ways. You calculate each one and add both.

For a manager the <b>total effect</b> is often the most useful number. It says what happens to loyalty in the end when the service gets better, no matter which way it goes. This is also the "importance" in an IPMA (unit 12).

<b>Watch out:</b> with a minus on one way, the total is smaller than the other way alone. Indirect 0.20 and direct −0.15 give only 0.05.`],
    r2: ['R² in PLS-SEM: what is strong, what is weak', `
Every construct with an arrow pointing at it has an <b>R²</b>. It says how much of the differences between people in this construct the model explains.

The rough guide for PLS-SEM is <b>0.75 substantial, 0.50 moderate, 0.25 weak</b>. These are marks on a ruler, not walls. A value of 0.48 is moderate, although it is below 0.50.

But the topic matters more than the marks:

- What a customer thinks right after buying can be explained quite well. 0.50 is normal.
- What a customer really <b>does</b> in the next year is hard to explain. 0.20 can already be interesting.
- Share prices are nearly impossible to explain. 0.10 is a lot.

> <b>Example:</b> satisfaction has R² = 0.58 and loyalty has R² = 0.38. You write: "The model explains 58% of satisfaction, which is moderate. For loyalty it is 38%, between weak and moderate. Loyalty also depends on things outside our model, like habits or friends."

R² goes up when you add more arrows, also useless ones (unit 5). So do not chase a high R² with many predictors. A simple model with nearly the same R² is better. <b>Adjusted R²</b> takes this into account.

<b>Watch out:</b> R² tells you how well the model explains the people <b>in your sample</b>. It does not say if it works for new people. That is the job of PLSpredict.`],
    overfit: ['Overfit: when a model is too good', `
A student learns the answers of last year's exam by heart and gets 100% on it. Then the real exam has other questions, and the student fails. The student did not learn the topic. This is <b>overfit</b>: a model learns the luck of one sample and not the general rule.

How do you see it? Not by looking at R² alone. A very high R² for feelings or opinions is a warning, because people are never so easy to explain.

The usual reasons for a strange high R²:

- <b>Too many predictors for too few people.</b> With 10 predictors and 30 people, the model can follow every small jump.
- <b>Two constructs are nearly the same.</b> If "satisfaction" explains "happiness with the shop", you explain a thing with itself. Check HTMT.
- <b>Common method bias.</b> All answers come from the same survey at the same time, so they look more alike than they are.

> <b>Example:</b> R² = 0.93 for loyalty. You check HTMT between loyalty and "wish to buy again" and find 0.96. The two were the same idea. So the high R² was not a success.

What helps? Use fewer arrows, ask more people, and test the model on people it has never seen. This is what PLSpredict does. An overfitted model has a high R² but bad predictions.

<b>Remember:</b> the goal is not to explain this sample perfectly. The goal is to learn something that is also true for others.`],
    f2: ['The effect size f²: how it is calculated', `
R² belongs to all the predictors together, like the score of a whole team. <b>f²</b> asks how much <b>one player</b> brings. You take the player out, let the team play again, and look at how much worse it gets.

<b>f² = (R² with − R² without) ÷ (1 − R² with)</b>

- <b>On top:</b> how much R² falls when the predictor is gone.
- <b>At the bottom:</b> what even the full model cannot explain.

> <b>Example:</b> with price R² is 0.50, without price it is 0.45. The top is 0.05. The bottom is 0.50. f² = 0.05 ÷ 0.50 = 0.10, a small effect.

Why divide by the unexplained part? Going from 0.80 to 0.85 is harder than going from 0.10 to 0.15, because there is little left to explain. In the first case f² = 0.05 ÷ 0.15 = 0.33, nearly a large effect. In the second case f² = 0.05 ÷ 0.85 = 0.06, a small effect. R² rises by 0.05 both times, but f² shows the difference.

Why can a predictor with a big path have a small f²? Because of overlap. If you take it out, the others take over a part of its job, and R² hardly falls.

In the program you do not have to take anything out. SmartPLS shows f² for every arrow.

<b>Watch out:</b> at the bottom you use the R² of the <b>full</b> model (with the predictor). And it is 1 minus this R², not the R² itself.`],
    f2lv: ['What small, medium and large mean for f²', `
The marks for f² come from the statistician Jacob Cohen: <b>0.02 small, 0.15 medium, 0.35 large</b>. Below 0.02 you say that there is no effect worth talking about.

What do these numbers mean? f² compares what the predictor adds with what is still unexplained. An f² of 0.15 means: the part it adds is 15% as big as the part that is left open. An f² of 0.35 means 35%.

> <b>Example:</b> trust has f² = 0.21, price 0.06 and design 0.01. You write: "Trust has a medium effect on loyalty and price a small one. Design has practically no effect."

In real studies most f² values are small. Large ones are rare. So "small" is not a bad word. If a small effect costs little money, it can still be a good idea for a firm.

Look at the zeros after the point. 0.02 and 0.2 are easy to mix up, but one is small and the other one is medium. Many mistakes in tests come from this.

There are different guides for different numbers, so learn them together:

- <b>R²:</b> 0.25, 0.50, 0.75
- <b>f²:</b> 0.02, 0.15, 0.35
- <b>f² for moderation:</b> 0.005, 0.01, 0.025 (unit 11)

f² is about the size. If the effect is <b>real</b>, you see in the p-value. You need both to make a judgement.`],
    r2q2: ['Explaining is not the same as predicting', `
<b>Explaining</b> looks back: why did these people answer like this? <b>Predicting</b> looks forward: what will a new person answer?

R² only does the first. The model is built with your 200 people, and then R² checks how well it fits the same 200 people. This is like grading yourself with the questions you practised with. It can look better than it is.

For the second you need people that the model has <b>not</b> seen. You could collect a new sample, but this is expensive. So <b>PLSpredict</b> hides a part of your data, builds the model without it, and then tries to predict the hidden part.

> <b>Example:</b> model A has R² = 0.62 with 12 arrows, model B has 0.55 with 4 arrows. For new people model B makes smaller mistakes. So for a firm that wants to know what future customers will do, B is better, although its R² is lower.

Which one do you need? If you want to understand <b>why</b> something happens, R² and the paths are the main thing. If you want to give advice for the <b>future</b> or for other customers, you must show that the model predicts. Because PLS-SEM is made for prediction, good reports show both.

<b>Two words to know:</b> R² is about the people <b>in the sample</b> (in-sample). PLSpredict is about people <b>out of the sample</b> (out-of-sample).`],
    q2: ['Q²predict: better than the simplest guess?', `
Somebody asks you: how satisfied will the next customer be? You know nothing about this person. The simplest guess is the <b>average</b> of all the customers so far. You can always do this, without any model.

So a model is only worth something if it beats this simple guess. This is what <b>Q²predict</b> checks:

- <b>Above 0:</b> the mistakes of the model are smaller than the mistakes of the average. Good, go on.
- <b>0 or below:</b> the model is not better than the average. Then you stop here, even when its error is lower than the error of the linear model. The model has no power to predict this question.

> <b>Example:</b> a weather app says for every day "12 degrees", because this is the average of the year. If your own forecast is more wrong than this app, nobody needs your forecast.

You look at the Q²predict of <b>each question</b> of your main outcome, not only of one.

Is a higher number better? Yes, but there are no names like small or large for the judgement. The strength of the prediction comes from the second step: compare the mistakes with the linear model (LM).

So "Q²predict is above 0" is like passing the entrance test. It is not the final grade.

<b>Watch out:</b> there is an older number that is just called Q² (from blindfolding). It mixes explaining and predicting. Newer books use Q²predict from PLSpredict.`],
    predict: ['How to judge a PLSpredict table', `
The table has one row for each question of the outcome. You read it in two steps.

<b>Step 1: Q²predict.</b> Is it above 0? If not, the model does not even beat the average. Then you stop: it has no power to predict, and step 2 cannot change this.

<b>Step 2: compare the mistakes.</b> For every row look at two numbers: the error of PLS-SEM and the error of the <b>linear model (LM)</b>. LM is a simple regression that uses all the questions directly, without any theory. If your model with circles and arrows makes <b>smaller</b> mistakes, your theory helps.

Count the rows where PLS-SEM is lower:

- all rows: high power to predict
- half or more: medium
- at least one, but fewer than half: low
- none: no power to predict

> <b>Example:</b> three questions. The errors are 1.21, 1.35 and 1.18 for PLS-SEM, and 1.25, 1.33 and 1.22 for LM. PLS-SEM is lower in two of three rows. More than half: medium.

Which error do you use? Normally <b>RMSE</b>. It squares the mistakes, so big ones count more. If the mistakes are very uneven, with a long tail on one side, use <b>MAE</b>, the plain average of the mistakes.

An RMSE of 1.20 on a 7-point scale means: the prediction is typically about 1.2 points away from the real answer.

<b>Watch out:</b> here <b>low is good</b>, because it is a mistake. And compare inside one row. The error of question 1 has nothing to do with the LM error of question 2.`],
    mae: ['RMSE or MAE: which error do you use?', `
Both numbers tell how far the predictions are from the real answers. They do it in two ways.

- <b>MAE</b> (mean absolute error): leave out the minus signs and take the plain average.
- <b>RMSE</b> (root mean squared error): square every error, take the average, and then the square root.

> <b>Example:</b> four predictions are wrong by 1, 1, 1 and 5 points. MAE = (1 + 1 + 1 + 5) ÷ 4 = 2.00. RMSE = √((1 + 1 + 1 + 25) ÷ 4) = √7 = 2.65. The 5 is only one of four errors, but in RMSE it makes 25 of the 28.

So RMSE is never lower than MAE. The two are the same only when all errors have the same size. If RMSE is much higher, there are some very big errors.

How do you choose? Look at a bar chart of the errors.

- The two sides look about even, no extreme errors: use <b>RMSE</b>. This is the normal case.
- Most errors are small, and a few are very big on one side (a long tail): use <b>MAE</b>. If not, a few unusual people decide the result.

After this everything stays the same: compare the error of PLS-SEM with the error of the linear model, question by question. Lower is better.

<b>Watch out:</b> choose with the bar chart, not with the result. Do not take the error that makes your model look better. And use the same error for PLS-SEM and for the linear model.`],
    folds: ['Folds: how PLSpredict tests on new people', `
To test a model fairly, you need people it has never seen. PLSpredict makes them out of your own data. It cuts the people into <b>10 equal groups</b>, the <b>folds</b>.

- Fold 1 is hidden. The model is built with folds 2 to 10.
- The model predicts the answers of the people in fold 1. The computer writes down the mistakes.
- Then fold 2 is hidden, and the model is built with the other nine.
- This goes on until every fold was hidden once.

In the end there is one prediction for every person, and it always comes from a model that did not know this person.

> <b>Example:</b> 300 people make 10 folds with 30 people. Each time the model learns from 270 people and predicts 30.

Compare it with learning vocabulary. You put 10 cards away, learn the other 90, and guess the 10. Then you put 10 other cards away.

The computer cuts the groups at random. So the result depends a bit on luck. That is why it repeats the whole thing, normally <b>10 times</b>, and takes the average.

Why 10 folds and not 2? With 2 folds the model would learn from only half of your people and would be weaker than your real model. With 10 it learns from 90%.

This idea is called <b>cross-validation</b>. It is used everywhere in machine learning too.

<b>Watch out:</b> folds are groups of <b>people</b>, not of questions.`],
    bic: ['Comparing models with the BIC', `
Often there is more than one good theory. Maybe price has a direct arrow to loyalty, maybe not. You draw both models. Which one is better?

R² does not help, because the model with more arrows almost always wins. The <b>BIC</b> (Bayesian information criterion) looks at two things at the same time: how much the model explains, and how many arrows it needs. Every extra arrow costs points. So an arrow must earn its place.

The rule is simple: the <b>lowest</b> BIC wins.

> <b>Example:</b> model A has −120 with 3 arrows, model B has −117 with 6 arrows, model C has −95 with 2 arrows. A wins. B explains a little more, but not enough for three extra arrows. C is simple but explains too little.

The numbers are often negative. Think of a thermometer: −120 is colder, so lower, than −95.

Two rules for a fair comparison:

- The models must explain the <b>same outcome</b> with the <b>same people</b>.
- Every model must have a reason from theory. Do not draw 50 models and take the winner. This is fishing.

One BIC alone tells you nothing. "Our BIC is −120" is neither good nor bad. It is only for comparing.

<b>Watch out:</b> do not mix it up with R², where higher is better. BIC is more like a golf score: the lowest number wins.`],
    vif: ['Overlap between predictors in the structural model', `
Look at one endogenous construct, for example loyalty, and all the arrows that point at it. This is a small regression, and the constructs at the start of the arrows are its predictors. If two of them are very much alike, the program cannot decide which one gets the credit.

This is why the VIF comes <b>first</b> in the structural model. When it is too high, the paths are not safe:

- A path can be too small, too big or have the wrong sign.
- The standard error gets big, so an important path may be not significant.

> <b>Example:</b> trust and satisfaction both point at loyalty, with VIFs of 5.8. The paths are 0.70 and −0.12. Does satisfaction make people <b>less</b> loyal? Hardly. The minus comes from the overlap. When only one of them is in the model, it has a clear plus.

What can you do?

- Take out one of the two, if your theory allows it.
- Join them into one bigger construct (a higher-order construct).
- Check HTMT. Maybe the two are really the same idea.

The limits are the same as before: below 3 fine, from 3 be careful, 5 or more a real problem.

<b>Watch out:</b> you now know the VIF in three places. In a regression (unit 5), between the questions of a <b>formative</b> construct (unit 9), and here between the <b>constructs</b>. The formula is always the same. Only the things you compare change.`],
    gof: ['Why there is no single grade for a PLS-SEM model', `
Many people want one number that says "this model is good". In CB-SEM there are such numbers for the fit of the whole model. So in 2004 researchers made one for PLS too: the <b>GoF</b> (goodness of fit). It mixes the average of the AVE-type numbers with the average R².

Later tests showed the problem. Researchers built wrong models on purpose, and the GoF was sometimes <b>higher</b> for the wrong ones. A grade that cannot tell good from bad is useless. So the authors of the PLS-SEM book say: do not use it.

> <b>Example:</b> a car test gives one grade: the average of colour, speed and brakes. A fast red car with broken brakes gets a good grade. You would rather see each part alone.

What do you use? Several numbers, each for its own question:

- Do the questions measure well? AVE, reliability, HTMT.
- How much is explained? R² and f².
- Does it work for new people? PLSpredict.
- Is another model better? BIC.

You will also meet <b>SRMR</b>. It shows how far the correlations of the model are from the real ones. In CB-SEM below 0.08 is good. For PLS-SEM researchers still argue if it makes sense, because PLS does not try to copy the correlations.

If you see a GoF in an older article, you now know what it is. In your own report, leave it out.`],
    both: ['Real and important: use p and f² together', `
The p-value and f² answer two different questions, and you need both to give advice.

- <b>p-value:</b> is there an effect at all, or could it be luck?
- <b>f²:</b> how big is it?

Always start with p. If it is 0.05 or higher, you have not shown an effect, so it makes no sense to talk about its size. If it is below 0.05, look at f².

- Real and medium or large: an important driver. Work on it.
- Real and small: name it, and ask what it costs to change it.
- Real but below 0.02: only visible because you asked so many people. Do not build a strategy on it.
- Not shown: do not give advice based on it.

> <b>Example:</b> with 3,000 people the colour of the website has a path of 0.04 with p = 0.02 and f² = 0.002. The manager asks: "So should we change the colour?" Your answer: "The effect is probably real, but so small that customers will not notice. Spend the money on service, where f² is 0.24."

The bigger the sample, the more important f² gets. With 100 people only quite strong effects are significant. With 3,000 people nearly everything is.

<b>Watch out:</b> the word "significant" sounds like "important" in normal English. In a report, use it only for the p-value. For the size, write small, medium or large.`],
    order: ['The order of the structural checks', `
The order goes from "can I trust the numbers?" to "what do they say?" to "are they also true for others?".

- <b>1. VIF.</b> Can I trust the paths? With strong overlap you cannot.
- <b>2. Paths.</b> Which hypotheses are supported, and how strong are the links?
- <b>3. R².</b> How much do all the arrows explain together?
- <b>4. f².</b> How much does each arrow add?
- <b>5. PLSpredict.</b> Does it also work for new people?
- <b>6. Other models.</b> If you have some, compare them with the BIC.

> <b>Think of buying a used car.</b> First you check if the display works (VIF). Then you read the numbers (paths). Then you ask how good the car is in total (R²), and which parts make it good (f²). At last you drive it on a new road (PLSpredict).

Why does R² come before f²? Because f² is calculated from R². It is the fall of R² when you take a predictor out.

In your report you can follow the same order. One table can hold a lot: arrow, path, t-value, p-value, interval, f² and "supported: yes or no". Under it you write R² for each outcome. PLSpredict gets its own table.

<b>Watch out:</b> before all of this comes the measurement model. If a question in the exam asks "What do you check first in PLS-SEM?", the answer is the measurement model. If it asks "What do you check first in the <b>structural</b> model?", the answer is the VIF.`],
  },
  of: {
    '10-path': 'path sig', '10-sig': 'sig path', '10-total': 'total path', '10-r2lv': 'r2 overfit', '10-overfit': 'overfit r2q2', '10-f2': 'f2 f2lv', '10-f2lv': 'f2lv f2', '10-r2vsq2': 'r2q2 folds', '10-q2': 'q2 predict', '10-plspredict': 'predict q2', '10-mae': 'mae predict',
    '10-folds': 'folds r2q2', '10-bic': 'bic r2', '10-vifstruct': 'vif path', '10-gof': 'gof r2', '10-both': 'both f2lv', '10-order': 'order vif',
  },
};
