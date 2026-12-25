// Unit 5: the longer explanations after an answer. How to write them: see ../deep.js
import * as FIGS from '../figs.js';

const plots = FIGS.residuals ? `<div class="imafigs">${FIGS.residuals('even', 'Good: the same spread everywhere.')}${FIGS.residuals('fan', 'A fan: uneven spread.')}${FIGS.residuals('curve', 'A U shape: another problem. The link is not a straight line.')}</div>` : '';

export default {
  texts: {
    line: ['How a regression line predicts', `
A regression turns your data into a small recipe. For one person you put in the X values, and you get the Y that the line expects.

The recipe has two kinds of numbers. The <b>constant</b> (b0) is the starting point: the Y when every X is zero. Each <b>coefficient</b> (b1, b2 and so on) says how much Y you add for one more point of its X.

> <b>Example:</b> spending = 200 + 50 × satisfaction + 10 × visits. A customer with satisfaction 6 and 4 visits: 200 + 300 + 40 = 540 euro. The constant gives the first 200, satisfaction adds 300, and the visits add 40.

Always multiply first and add after. Each coefficient belongs to its own X, so write them next to each other before you calculate.

What is the prediction worth? It is the <b>average</b> for people like this customer. One single customer can be far away from it. How far, you see in the residuals.

Is the constant always useful? Often not. On a scale from 1 to 7 nobody can have trust 0. Then the constant is only the point where the line starts, and you do not explain it in your report.

<b>Watch out:</b> stay inside your data. If trust in your data goes from 2 to 7, the line is good for this range. If you put in values far outside, you are guessing. This is called extrapolation.`],
    coef: ['What a coefficient tells you', `
A coefficient (b) answers one question: if this X goes up by <b>1</b>, how much does Y change, while all other predictors stay the same?

The last part is important. Say price and quality are both in the model. The coefficient of quality compares two customers who see the <b>same price</b> but a quality that differs by one point. So regression takes the predictors apart. A simple correlation cannot do this.

How to read it:

- <b>The sign.</b> Plus: Y goes up when X goes up. Minus: Y goes down when X goes up.
- <b>The size.</b> It is counted in units of Y for one unit of X. For example 0.4 points of loyalty for one point of trust.
- <b>The p-value next to it.</b> Its H0 says "the true coefficient is zero". If p is below 0.05, you reject this.

> <b>Example:</b> loyalty = 2 − 0.3 × price level + 0.5 × service. One more point of service goes with 0.5 more loyalty. One more point of price level goes with 0.3 <b>less</b> loyalty.

<b>Watch out:</b> three numbers are easy to mix up. The coefficient says how much Y <b>changes</b>. R² says how much is <b>explained</b>. The constant says where the line <b>starts</b>.

And be careful with the word "effect". The coefficient shows that X and Y move together. If X really causes Y is another question.`],
    resid: ['Residuals and least squares', `
A line can never go through all the dots, because people are more than one or two numbers. The <b>residual</b> is what is left over for one person: <b>real value − value from the line</b>.

- Residual above 0: the person is higher than the line says.
- Residual below 0: the person is lower than the line says.
- Residual 0: the dot lies exactly on the line.

> <b>Example:</b> the line expects 4.0 for Anna and Ben. Anna really has 5.5, so her residual is +1.5. Ben has 3.2, so his residual is −0.8.

How does the computer choose the line? It tries to make the residuals small. It cannot just add them, because plus and minus would cancel out. So it <b>squares</b> each residual first. Then it takes the line with the smallest sum. This is <b>ordinary least squares (OLS)</b>. Because of the square, a big miss counts much more: a residual of 3 counts 9, a residual of 1 counts only 1. So one very unusual person can pull the line.

What are residuals good for?

- They show where the model is weak. Look at the people with the biggest ones. Maybe they have something in common that is missing in your model.
- You use them to check the rules of regression, like equal spread.

<b>Watch out:</b> the order is always real minus predicted. If you turn it around, the size is right but the sign is wrong.`],
    r2: ['R², the explained share', `
Customers have different loyalty. Some give 3, some give 7. Why? <b>R²</b> says how much of these differences your model can explain, from 0 (nothing) to 1 (everything).

Think of guessing. If you know nothing about a customer, your best guess is the average of all. Now you may use the model with trust and quality. Your guesses get better, so your mistakes get smaller. R² is the share of the squared mistakes that disappears. R² = 0.40 means that 40% of them are gone.

> <b>Example:</b> R² = 0.30 for satisfaction. Your predictors explain 30% of the differences between the customers. The other 70% come from things that you did not measure: mood, weather, a bad day, or a question that was not clear.

What is a good R²? It depends on the topic. People are hard to predict, so in marketing 0.20 to 0.50 is often fine. For machines you would expect much more. Compare with other studies on the same topic.

Three things R² does <b>not</b> say:

- It does not say if X causes Y.
- It does not say if each predictor is useful. One can do all the work.
- It does not say how well the model works for new people.

<b>Watch out:</b> a share of the differences is not a share of the people. R² = 0.40 does not mean that the model is right for 40% of the customers.`],
    adj: ['Adjusted R²: a penalty for extra predictors', `
Normal R² has a weakness. Every time you add a predictor, R² goes up or stays the same. Even the shoe size of the customers would lift it a little, because in every sample there is some link by luck. So a model could look better only because it is bigger.

<b>Adjusted R²</b> takes something away for every predictor. If a new predictor helps enough, adjusted R² still goes up. If it only brings luck, adjusted R² goes down.

The formula in words: take the part that is <b>not</b> explained, make it a bit bigger with a penalty, and take 1 minus the result. The penalty is (n − 1) ÷ (n − k − 1). n is the number of people and k is the number of predictors.

- Many people and few predictors: the penalty is close to 1, so almost nothing changes.
- Few people and many predictors: the penalty is big.

> <b>Example:</b> R² = 0.40 with 4 predictors. With 500 people the adjusted R² is 0.395. With only 25 people it is 0.28. In the small sample a lot of the 0.40 may be luck.

When do you use which one? To say how much your model explains, you can report R² (many people report both). To <b>compare</b> models with a different number of predictors, use adjusted R².

<b>Watch out:</b> adjusted R² is always a bit lower than R². If your result is higher, you made a mistake in the calculation.`],
    beta: ['Standardized coefficients (beta)', `
Which matters more for loyalty: 0.002 per euro or 0.4 per point of trust? You cannot say. The numbers use different units. One euro is a tiny step, and one point on a 7-point scale is a big step.

The solution is to give everything the same unit. The computer changes every variable so that its mean is 0 and one step is <b>one standard deviation</b>. Then it runs the regression again. The new coefficients are called <b>beta</b>.

A beta of 0.30 means: if X goes up by one standard deviation, Y goes up by 0.30 standard deviations. Now one step means "one normal difference between people" for every predictor, so you can compare them.

> <b>Example:</b> beta of trust = 0.35, beta of price = −0.42, beta of design = 0.10. Price is the strongest, because 0.42 is the biggest number when you leave out the minus. The minus only tells you the direction.

When do you use which one?

- <b>b</b> (normal): to predict, or to say what one euro or one point does.
- <b>Beta</b>: to compare the predictors with each other.

In PLS-SEM all the path coefficients are already standardized. So you can compare the arrows directly.

<b>Watch out:</b> check the p-value too. A beta that looks big but is not significant can be luck. Also, the beta of regression has nothing to do with the beta of the Type II error in unit 4.`],
    multi: ['Multicollinearity: predictors that say the same thing', `
Two workers carry a table together. You see that the table moves, but who does the work? If they always work together, you cannot tell. This is <b>multicollinearity</b>: two or more predictors move together so much that the model cannot say which one has the effect.

What happens then?

- The coefficients get shaky. With a few other people in the sample, they can look very different.
- The standard errors get big. So a predictor may be not significant, although it matters.
- A coefficient can even get the wrong sign.

What does <b>not</b> happen: R² stays fine, and the predictions stay fine. The two workers together still move the table. Only the single numbers are not safe. So a typical warning sign is a high R² where hardly any predictor is significant.

> <b>Example:</b> you use "age" and "years as a customer" to explain loyalty. Older people have often been customers for longer. The model may give all the credit to one of them, and in the next sample to the other one.

You find it with the <b>VIF</b> of each predictor. The correlations between the predictors help you see <b>which ones</b> overlap.

<b>Watch out:</b> overlap between predictors is the problem. A strong link between a predictor and the <b>outcome</b> is not a problem. This is what you hope for.`],
    vif: ['The VIF and its formula', `
How do you measure how much one predictor overlaps with the others? You run a small extra regression. The predictor you check becomes the outcome, and all the other predictors explain it. The R² of this extra regression says how much of the predictor the others already know.

Then: <b>VIF = 1 ÷ (1 − R²)</b>. The part 1 − R² is called the <b>tolerance</b>. It is the share that only this predictor brings.

> <b>Example:</b> the others explain "design" with R² = 0.60. The tolerance is 0.40, so 40% of design is new information. VIF = 1 ÷ 0.40 = 2.5. This is below 3, so it is fine.

How the VIF grows: R² = 0 gives 1, 0.50 gives 2, 0.80 gives 5 and 0.90 gives 10. It rises slowly at first and then very fast.

The name says what it does: variance inflation factor. It shows how much the uncertainty of the coefficient is blown up. With a VIF of 4, the standard error is twice as big as without any overlap (the square root of 4 is 2). So t is only half as big.

The limits in this course: below 3 is fine, from 3 you should be careful, and 5 or more is a real problem. Other books say 10. This does not mean that they are wrong. It is a rule of thumb, and this course is stricter.

<b>Watch out:</b> this R² is not the R² of your main model. It never looks at the outcome Y.`],
    viffix: ['What to do about a high VIF', `
A high VIF means that you asked nearly the same thing twice. You have a few ways to fix it.

- <b>Drop one of the two.</b> Keep the one that fits your theory better or that is measured better. You lose little, because the other one says nearly the same.
- <b>Join them into one measure.</b> If "friendly staff" and "helpful staff" move together, take the average and call it "staff". With many questions you can use a factor analysis (unit 6).
- <b>In PLS-SEM:</b> make one bigger construct out of them (a higher-order construct, unit 12).
- <b>Collect more people.</b> The overlap stays, but the numbers get less shaky. This is often too expensive.

> <b>Example:</b> "years of riding" has a VIF of 8 and "age" has a VIF of 7.5. You drop "age", because your theory is about experience. You run the model again, and the VIF of "years of riding" falls to 1.4. This is normal: its partner is gone.

So change <b>one thing at a time</b> and look at the VIF again. If you drop both at once, you throw away the information completely.

When can you leave it as it is? If you only want to predict and do not care which predictor does the work, the overlap does little harm. But in this course you want to understand the drivers, so you must fix it.

<b>Watch out:</b> do not drop a predictor only because a number says so. Ask first what it means and if your hypotheses need it.`],
    hetero: ['Uneven spread of the errors (heteroskedasticity)', `
Regression assumes that the dots lie around the line with about the same spread everywhere. This is called <b>homoskedasticity</b> (homo = same). If the spread changes, for example gets bigger to the right, it is called <b>heteroskedasticity</b> (hetero = different).

> <b>Example:</b> you explain spending on holidays with income. People with little money all spend about the same, because they have no choice. People with a lot of money are very different: some travel far, some stay at home. So the dots open up like a fan.

What goes wrong? The line itself is still OK on average. But the computer uses one single number for the noise, and this number is too small in one place and too big in another. So the <b>standard errors</b> are wrong, and with them the t-values and the p-values. You may call something significant that is not.

How do you see it? Make a plot with the predicted values on the bottom and the residuals on the side. A band with the same height is good. A fan or a funnel is bad. There are also tests, for example the Breusch-Pagan test.

${plots}

What do you do?

- Use <b>robust standard errors</b>. The coefficients stay the same, but the p-values are right again. In most programs it is one click.
- Or use the logarithm of Y, which often helps with money.

<b>Watch out:</b> do not mix it up with multicollinearity. Uneven spread is about the <b>errors</b>. Multicollinearity is about the <b>predictors</b>.`],
    dummy: ['Dummy variables', `
Regression needs numbers, but "country" is a name. You could write 1 = Denmark, 2 = Spain, 3 = Poland. But then the computer thinks that Poland is three times Denmark, which makes no sense.

A <b>dummy variable</b> solves this. It is a yes or no question: 1 = yes, 0 = no. For three countries you need two dummies, for example "is it Spain?" and "is it Poland?". If both are 0, it must be Denmark. So Denmark needs no dummy of its own. It is the <b>reference group</b>.

> <b>Example:</b> loyalty = 4.8 + 0.3 × Spain − 0.5 × Poland. For Denmark both dummies are 0, so the model says 4.8. Spain has 4.8 + 0.3 = 5.1. Poland has 4.8 − 0.5 = 4.3.

So the coefficient of a dummy is always the <b>difference to the reference group</b>. If the dummy of Poland is significant, Poland differs from Denmark. It does not tell you if Poland differs from Spain. For that you change the reference group and run it again.

Why not make a dummy for every group? If you know all the others, the last one is already clear. It would be a perfect overlap, like a VIF without end. This is called the <b>dummy variable trap</b>, and the model cannot be calculated.

<b>Watch out:</b> choose a reference group that makes sense, for example your home market or the biggest group.`],
    causal: ['Why a link is not yet a cause', `
In summer people eat more ice cream, and more people drown. Does ice cream make people drown? No. Warm weather is behind both. A regression only sees that two things move together. It does not know why.

To say "X causes Y" you need three things:

- <b>X and Y move together.</b> A regression shows this.
- <b>X comes before Y.</b> In one survey you ask everything at the same time. So maybe loyal customers trust the firm more because they are loyal. Then the arrow goes the other way. This is called reverse causality.
- <b>No third thing explains both.</b> You can put possible third things in the model as <b>control variables</b>. But you can only control what you measured.

> <b>Example:</b> Solsikke Bikes sees that people with the app buy more. Does the app make them buy? Maybe people who love bikes both buy more and download the app. To find out, the firm can do an <b>experiment</b>: a coin decides who gets a free offer for the app. Then the two groups are alike in everything else, and a difference must come from the app.

An experiment is the best way to show a cause. Data from several points in time also helps, because you see what came first.

<b>What to write:</b> with one survey, say "trust is positively linked to loyalty". Use theory to explain why the direction makes sense, and name it as a limit of your study.`],
    regtable: ['How to read a regression table', `
A regression table looks full, but every column answers its own question. Go through it in a fixed order.

- <b>R² (above or under the table):</b> how much does the whole model explain?
- <b>F-test:</b> is the model as a whole better than no model? You want p below 0.05.
- <b>VIF:</b> is there too much overlap between the predictors? If a VIF is 5 or more, fix this first. The other numbers in that row are not safe.
- <b>p-value:</b> which predictors are significant?
- <b>Beta:</b> which significant predictor is the strongest? Leave out the sign when you compare.
- <b>b:</b> how much does Y change for one more unit of X?

> <b>Example:</b> a row says: service, b = 0.45, beta = 0.31, p = 0.002, VIF = 1.8. In words: the overlap is no problem, the link is significant, one more point of service goes with 0.45 more points of loyalty, and it is a quite strong predictor.

A high VIF often goes together with a high p-value. The predictor may be important, but the model cannot see it because of the overlap. So do not write "service does not matter" when its VIF is 6.

<b>Watch out:</b> a predictor can have a big b and a small beta, or the other way round, because b depends on the unit. For the question "which one is the strongest?" you always use the beta.`],
    spss: ['The three tables of a regression in SPSS', `
SPSS shows a regression in three tables. Each one answers another question.

- <b>Model Summary:</b> how much does the model explain? R Square is R². Next to it stands the adjusted R², for comparing models.
- <b>ANOVA:</b> is the model as a whole better than no model? Here you find the F-test. Its H0 says that all coefficients are really 0. You want Sig. below 0.05.
- <b>Coefficients:</b> what does each single predictor do? One row for each predictor, and one for the constant.

The columns of the last table: <b>B</b> is the normal coefficient, <b>Std. Error</b> says how much B jumps around by luck, <b>Beta</b> is the standardized coefficient, <b>t</b> is B divided by its Std. Error, and <b>Sig.</b> is the p-value.

> <b>Example:</b> B is 0.50 and the Std. Error is 0.10. Then t = 0.50 ÷ 0.10 = 5. The coefficient is 5 times as big as the noise, so Sig. is very small.

Why is the table called ANOVA, when you do not compare groups? It uses the same idea. It compares the differences that the model explains with the differences that are left over.

The constant also has a Sig. You can normally skip it. It only tests if the line starts at 0, and this is rarely your question.

<b>Watch out:</b> the whole model can be significant although some predictors are not. One strong predictor is enough for this. And SPSS often writes .000. This does not mean zero. Write p < 0.001.`],
  },
  of: {
    '5-predict': 'line coef', '5-coef': 'coef line', '5-resid': 'resid r2', '5-residcalc': 'resid line', '5-r2': 'r2 adj', '5-adjr2': 'adj r2', '5-whyadj': 'adj r2',
    '5-beta': 'beta coef', '5-vifwhat': 'multi vif', '5-vif': 'vif multi', '5-viffix': 'viffix multi', '5-hetero': 'hetero resid', '5-dummy': 'dummy coef', '5-causal': 'causal coef', '5-table': 'regtable beta vif', '5-output': 'spss regtable vif',
  },
};
