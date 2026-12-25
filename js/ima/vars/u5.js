// Other versions of the questions in unit 5. How to write them: see parse() in ../variations.js
export default String.raw`
%Multicollinearity = Multicollinearity means that two or more predictors tell nearly the same story. You see it in the VIF. That is not what is described here.
%Heteroskedasticity = Heteroskedasticity means that the spread of the errors is not the same everywhere, like a fan. That is not what is described here.
%The VIF = The VIF shows how much one predictor overlaps with the others. It does not answer this question.
%R² = R² is the share of the differences in Y that the model explains. It does not answer this question.
%The constant = The constant (b0) is the value of Y when all predictors are 0. It does not answer this question.
%The p-value = The p-value tells you if an effect could be just luck. It does not answer this question.

@5-resid ! The real value minus the value from the line.
Q The line says that a guest will spend 80 euro. The guest spends 95 euro. What is the residual?
+ 15 | 95 − 80 = 15. The guest spent 15 euro more than the line said.
- −15 | You turned it around. It is the real value minus the value from the line.
- 175 | You added the two. A residual is a distance, so you take one minus the other.
- 80 | This is the value from the line. The residual is how far the real value is from it.
Q A customer has a residual of <b>−1.2</b>. What does the minus tell you?
+ The real value is lower than the line says | Real minus line is below zero, so the dot lies under the line.
- The real value is higher than the line says | Then the residual would be above zero.
- The line goes down | The direction of the line is in the coefficient. A residual belongs to one person.
- The customer made a mistake | Nobody made a mistake. No line hits all the dots.
Q A dot lies exactly <b>on</b> the line. What is its residual?
+ 0 | The real value and the value from the line are the same.
- 1 | Then the dot would be 1 above the line.
- The same as Y | The residual is Y minus the value from the line. Here these two are equal.
- There is none | Every dot has a residual. Here it is just zero.
Q What does <b>OLS</b> (ordinary least squares) do?
! Look at the name: "least" and "squares". Which squares does the line make small?
+ It picks the line with the smallest squared residuals together | "Least squares" means exactly this.
- It picks the line that hits the most dots | Often the best line hits no dot at all.
- It picks the line with the highest constant that is possible | The constant is not what it looks at.
- It deletes the dots that are far away | OLS uses all the dots. It deletes nobody.
Q You see a plot with a line and dots. Where do you see the residuals?
! A residual belongs to one person, so to one dot. Where do you see how wrong the line is for it?
+ In the gaps up or down between the dots and the line | Each gap is one residual.
- In the place where the line starts | This is the constant.
- In how steep the line is from the left to the right | This is the coefficient.
- In the number of dots | This is the number of people.
Q The model says loyalty 4.2 and the real loyalty is 5. What does the residual of 0.8 stand for?
! The model gives 4.2, but the person has 5. What is the missing part?
+ What the model does not get right for this person | Something that is not in the model made this person more loyal.
- How much trust this person has | Trust is a predictor. The residual is about the outcome.
- How good the whole model is for all the people | For this you look at R². A residual belongs to one person.
- How many predictors are missing | It is a distance and not a count.
Q When are the residuals of a model <b>small</b>?
! A residual is a distance. When are these distances short?
+ When the line is close to the dots | Then the model predicts people well.
- When the sample is small | A small sample can have big residuals.
- When there is no constant | The constant does not decide this.
- When all dots are far away from the line | Then the residuals are big.
Q Why does OLS <b>square</b> the residuals?
! One person is +3, another one is −3. What do you get when you just add them?
+ So that plus and minus do not cancel out | A dot 2 above and a dot 2 below would give 0 together.
- So that the line goes up | The line can go up or down. Squaring does not change that.
- So that the numbers get smaller | Squaring 3 gives 9. Most numbers get bigger.
- So that there are fewer people | The number of people stays the same.
Q The real sales are 200 and the line says 230. What is the residual?
+ −30 | 200 − 230 = −30. The shop sold less than the line says.
- 30 | You turned it around. Take the real value first: 200 − 230.
- 430 | You added the two numbers. A residual is a distance.
- 230 | This is the value from the line.
Q Two people have the same trust, but one is more loyal. The line gives both the same value. What is different?
! The line only knows their trust. Which number belongs to one single person?
+ Their residuals | The line is the same for both, but the real values are not.
- Their constant | The constant is the same for the full model.
- Their coefficient | The coefficient is the same for the full model.
- Their R² | R² is one number for the full model.

@5-whyadj ! What happens to R² when you add a useless predictor?
Q You add "shoe size" to a model of loyalty. What happens to the normal <b>R²</b>?
! Can a model explain less when it gets one more thing to use?
+ It stays the same or goes up a little | R² never goes down when you add a predictor, also when it is useless.
- It goes down, because shoe size is useless | This can happen to adjusted R². The normal R² never goes down.
- It becomes negative | A normal R² lies between 0 and 1.
- It becomes 1 | R² would only be 1 if the model explained everything.
Q You add "shoe size" to a model of loyalty. What happens to the <b>adjusted</b> R²?
! This number takes away something for every predictor. Does shoe size bring enough to pay for it?
+ It probably goes down | It takes away points for each predictor, and shoe size brings nothing back.
- It surely goes up | This is a problem of the normal R². It goes up a bit with any predictor.
- It becomes the same as R² | It is always a bit lower, as long as there are predictors.
- It is not possible to calculate | You can calculate it for every model.
Q Model A: 2 predictors, adjusted R² 0.41. Model B: 9 predictors, adjusted R² 0.38. Which one is better?
! The numbers are already adjusted, so you may simply compare them.
+ Model A | Its adjusted R² is higher, and it needs only 2 predictors.
- Model B, it has more predictors | More predictors are not better if they do not explain more.
- Both are the same | 0.41 is higher than 0.38.
- You cannot compare them | This is exactly what adjusted R² is made for.
Q What does adjusted R² take into account that R² does not?
! A model with ten predictors should not win only because it has ten.
+ The number of predictors | Each extra predictor costs some points.
- The signs of the predictors | A plus or a minus does not change R² or adjusted R².
- The unit of Y | R² has no unit, and adjusted R² has none either.
- The p-values | It uses R², the number of people and the number of predictors.
Q R² is 0.50 and adjusted R² is 0.49. What does this small gap tell you?
! Adjusted R² takes something away for predictors that do not help. Is much taken away here?
+ You do not have too many useless predictors | The penalty is small.
- The model is wrong | A small gap is normal and good.
- The sample is far too small for this model | With a very small sample the gap would be bigger.
- The predictors overlap | You see overlap in the VIF.
Q R² is 0.60 and adjusted R² is 0.31. What does this big gap tell you?
! Much is taken away here. When does this happen?
+ There are too many predictors for so few people | A lot of the 0.60 comes from adding things, not from real links.
- The model is very good and explains nearly all of Y | 0.60 looks good, but the penalty takes half of it away.
- Y is nominal | The gap does not tell you about the scale of Y.
- The residuals are all zero | Then R² would be 1.
Q A friend puts 25 predictors in a model with 40 people and is happy about R² = 0.80. What do you say?
+ Look at adjusted R², this is too many predictors | With 25 predictors, R² gets high by itself.
- Great, add 10 more | Then R² gets even higher for no good reason.
- 0.80 means that 80% of the people are right | R² is about the differences in Y and not about people.
- R² must be above 1 to be good | R² can never be above 1.
Q Two models have the <b>same</b> number of predictors and the same people. Which number can you use to compare them?
! R² is unfair only when one model has more predictors than the other one.
+ R² or adjusted R², both give the same order | The penalty is the same for both models.
- Only the constant | The constant does not tell you how good a model is.
- Only the VIF | The VIF looks at overlap between predictors.
- None, you cannot compare two different models | You can. It is even easier when they have the same number of predictors.
Q Why is it <b>not fair</b> to compare a model with 2 and one with 10 predictors by R²?
+ R² never goes down when you add predictors | So the big model gets a head start.
- R² goes down a little with each predictor that you add | It is the other way round. It never goes down.
- R² is only for one predictor | It works for any number of predictors.
- R² depends on the unit | R² has no unit.
Q When does adjusted R² go <b>up</b> after you add a predictor?
! Every new predictor costs something. When does it bring more than it costs?
+ When the new predictor really helps | It must explain more than the penalty takes away.
- Always | This is nearly true for the normal R², but not for the adjusted one.
- Never | A useful predictor can raise it.
- As soon as the normal R² goes up a bit | The normal R² goes up with nearly every predictor. The gain must be bigger than the penalty.

@5-beta ! You need a number without a unit. Leave out the sign.
Q Betas: price −0.45, trust 0.30, age 0.12. Which predictor is the strongest?
+ Price | Leave out the sign: 0.45 is the biggest. The minus only shows the direction.
- Trust | 0.30 is smaller than 0.45. The minus of price only shows the direction.
- Age | 0.12 is the smallest, so age is the weakest.
- You cannot say, one is negative | You can. Just compare the numbers without the sign.
Q Income is in euro (b = 0.001) and trust in points (b = 0.4). Why can you <b>not</b> say that trust is stronger?
! One more euro and one more point: are these steps equally big?
+ The units are different | One euro is a very small step, one point of trust is a big one. Use the betas.
- 0.001 is bigger than 0.4 | It is smaller. But this does not help, because the units are different.
- Income cannot be a predictor | It can. It is a number like trust.
- Both are not significant | You are not told the p-values.
Q You change income from euro to 1,000 euro. What happens to its <b>beta</b>?
! A beta does not know if you count in euro or in 1,000 euro.
+ Nothing | Beta has no unit. That is why you can compare betas.
- It gets 1,000 times bigger | This happens to the normal coefficient b.
- It gets 1,000 times smaller | The unit does not change a beta at all.
- It changes its sign | The direction stays the same.
Q What is a <b>standardized</b> coefficient good for?
! In a beta, all predictors have the same unit. What does this allow?
+ To compare predictors with each other | It counts in standard deviations, so euro and years become comparable.
- To find the value of Y when X is 0 | This is the constant.
- To see if a predictor overlaps | For this you use the VIF.
- To count the people | This is n.
Q Betas: service 0.38 (p = 0.001), design 0.52 (p = 0.21). Which one do you name first in the report?
! First ask which effect is surely more than luck. Then look at the size.
+ Service, it is the one that is significant | First check if a predictor is significant. Design could be just luck.
- Design, 0.52 is the biggest | It is bigger, but p = 0.21 says that it can easily be luck.
- Both, because they are equally strong here | They have different betas, and only one is significant.
- None, both are below 1 | Betas are normally below 1. That is fine.
Q Beta of quality = 0.50. What does it mean?
! In a beta there are no euro and no points. Both sides are counted in the same standard steps.
+ One standard deviation more quality goes with 0.50 standard deviations more Y | Betas count in standard deviations.
- Quality explains 50% of the differences in Y, so one half of all that we want to know | The explained share is R².
- One point more quality gives 50 euro | A beta has no unit.
- Quality is significant at 50% | For this you look at the p-value.
Q A table shows b and beta. You want to <b>predict</b> loyalty for a customer with trust = 5 points. Which column do you use?
! One column works in the units of your survey. The other one works in standard deviations. What do you have here?
+ b, it works with the real points | Loyalty = constant + b × 5. The betas are only for comparing.
- Beta, it is always better | Beta works with standard deviations and not with points.
- The sum of both | They are two ways to show the same link. You never add them.
- The VIF column | The VIF shows overlap. You cannot predict with it.
Q This "beta" and the "beta" from the topic Type II error: what do they have in common?
! One is a risk of missing an effect. The other one is the size of an effect.
+ Only the name | One is a coefficient, the other is the risk to miss a real effect.
- They are the same number | They are two different things.
- Both must be 0.80 | 0.80 is the usual goal for power, which is 1 minus the other beta.
- Both show overlap | Overlap is shown by the VIF.
Q Which predictor is the <b>weakest</b>? Betas: −0.08, 0.15, −0.33, 0.27.
! Leave out the signs. Which number is then the closest to 0?
+ The one with −0.08 | It is the closest to 0.
- The one with −0.33 | Without the sign it is 0.33, the biggest one. So it is the strongest.
- The one with 0.15 | It is weak, but there is one closer to 0.
- The one with 0.27 | It is the second strongest.
Q Why do you ignore the <b>sign</b> when you look for the strongest predictor?
! Think of −0.45 and +0.45. What is different, and what is the same?
+ The sign shows the direction, the size shows the strength | −0.6 is just as strong as +0.6.
- A minus is always a mistake that the program has made | A minus is normal, for example for price.
- A minus means "no effect" | "No effect" would be close to 0.
- The program adds the sign by chance | The sign has a clear meaning: Y goes down when X goes up.

@5-vifwhat ! VIF looks at the predictors only.
Q "Age" and "years in the job" are both in your model. What do you expect?
+ High VIFs for both | They tell nearly the same story, because older people have often worked longer.
- A VIF of 0 for both | A VIF is never below 1.
- A low R² | R² can still be high. The problem is in the single coefficients.
- No residuals | Every model has residuals.
Q Trust has a VIF of 1.1. What does this mean?
+ It hardly overlaps with the other predictors | 1 is the lowest value: no overlap at all.
- It has almost no effect on the outcome Y | VIF says nothing about Y.
- It overlaps very much | Then the VIF would be 5 or more.
- It explains 11% of the differences in the outcome Y | The explained share is R².
Q What is <b>multicollinearity</b>?
! "Multi" means many, "co" means together. What do these predictors do together?
+ Two or more predictors say nearly the same | Then the model cannot tell which one does the work.
- Two or more outcomes in one model | It is about predictors and not about outcomes.
- The spread of the errors is not the same everywhere | This is heteroskedasticity.
- Two or more people give the same answer | It is about predictors and not about people.
Q Which one is a <b>real problem</b> in this course?
! Think of the limit in this course. From which number on is it a problem?
+ VIF = 7.2 | 5 or more is a real problem.
- VIF = 1.4 | Below 3 is fine.
- VIF = 2.8 | Below 3 is fine.
- VIF = 3.6 | From 3, but below 5: be careful. It is not a real problem yet.
Q What happens to a coefficient when its predictor has a very high VIF?
! Two predictors say the same thing. How can the program know which one of them has the effect?
+ It gets shaky and can even get the wrong sign | The model cannot tell which of the predictors does the work.
- It becomes exactly 0 and leaves the model | It can be any number. That is the problem.
- It gets more exact | It gets less exact, because the predictors are mixed up.
- It becomes the constant | The constant is another part of the model.
Q The VIF of price comes from a small regression. Which variables predict price in it?
! VIF asks how much a predictor repeats something. What could it repeat?
+ The other predictors | The better they explain price, the higher its VIF.
- The outcome Y | VIF does not look at Y at all.
- The people who did not answer | They have no data.
- The residuals | They are what is left over. VIF looks at the other predictors.
Q A predictor overlaps with <b>nothing</b>. What is its VIF?
! VIF = 1 ÷ (1 − R²). What do you get when R² is 0?
+ 1 | R² = 0, and 1 ÷ (1 − 0) = 1. This is the lowest possible value.
- 0 | The formula is 1 ÷ (1 − R²). It never gives less than 1.
- 10 | This would be a very strong overlap.
- 0.05 | This is the usual limit for p.
Q All VIFs are below 2. What can you say?
+ The predictors do not get in each other's way | Below 3 is fine.
- The model explains Y well | You see this in R².
- All the predictors in the model are significant | You see this in the p-values.
- The residuals are normal | You check this with a plot of the residuals.
Q Which question does the VIF answer?
+ How much does this predictor repeat the others? | A high number means: a lot.
- How much of Y do all the predictors explain? | This is R².
- How strong is this predictor? | This is the beta.
- Could this result be luck? | This is the p-value.
Q "Price in euro" and "price in kroner" are both predictors. What goes wrong?
! How well can you calculate one price from the other?
+ They are the same thing, so the VIF is extremely high | One can be calculated from the other. Drop one of them.
- Nothing, more numbers in a model are always better | The model cannot tell the two apart.
- Y gets two units | Y does not change.
- The sample gets half as big | The number of people stays the same.

@5-viffix ! They say the same thing twice.
Q "Hours of sun" and "temperature" have VIFs of 8. What is a good solution?
+ Keep only one of them | They tell nearly the same story. One is enough.
- Add "hours of rain" too | This overlaps with both, so the problem gets bigger.
- Write both in another unit | A new unit does not change the overlap.
- Delete the warmest days | You would lose good data. The overlap stays.
Q "Friendly staff", "kind staff" and "nice staff" are three predictors with high VIFs. What is the best idea?
+ Make one measure "staff" out of the three | They measure the same thing, so take for example their mean.
- Add more questions about staff | This brings even more overlap.
- Take all three out, staff does not matter | Staff may matter a lot. You only need it one time.
- Leave all three, three is better than one | The model cannot tell which one does the work.
Q You must drop one of two overlapping predictors. How do you choose?
! Both say the same thing, so the numbers cannot choose for you. What can?
+ Keep the one that fits your theory best | The numbers cannot tell them apart, so the meaning must decide.
- Keep the one that stands first in the table | The place in the table says nothing.
- Keep the one with the higher VIF | A high VIF means more overlap. This is no reason to keep it.
- Keep the one with the lower mean | The mean has nothing to do with the overlap.
Q What happens when you drop one of two predictors that overlap?
! VIF shows how much a predictor repeats the others. What is left to repeat now?
+ The VIF of the other one goes down | Nothing repeats it any more.
- The VIF of the other one goes up | There is less overlap now, not more.
- Y changes | The outcome stays as it is.
- The number of people goes down | You drop a column and not people.
Q A VIF is 3.8. What do you do?
! The limits here: below 3 is good, 5 or more is a problem. Where is 3.8?
+ Be careful and look at the coefficients closely | It is between 3 and 5: not a real problem yet, but a warning.
- Nothing, everything below 10 is fine here | Some books use 10. This course uses 3 and 5.
- Delete the full model | One VIF of 3.8 is not that bad.
- Double the number of predictors | More predictors normally bring more overlap.
Q Why is "just ignore it" bad when the VIF is 12?
! Two predictors share one effect. How well does the program know which one gets how much?
+ You cannot trust the single coefficients | One of them may even have the wrong sign.
- R² becomes 0 | R² can still be high. That is why people overlook the problem.
- The program stops and shows no result | The program gives you numbers. They are just not safe.
- The people must answer again | The answers are fine. The predictors are too much alike.
Q Which step makes a high VIF <b>worse</b>?
! The problem is overlap. Which step brings more overlap?
+ Adding another predictor of the same kind | Now three say the same thing.
- Dropping one of the two predictors that overlap | This makes it better.
- Joining the two into one | This makes it better.
- Checking the theory | This does not change the VIF, but it helps you to choose.
Q You join "quality of food" and "quality of drinks" into "quality of menu". What did you do?
! Count the predictors before and after.
+ You turned two overlapping predictors into one | Now the model has one clear predictor.
- You made the VIF higher | There is less overlap now.
- You added a new outcome | It is still a predictor.
- You removed half of the guests from the data | You did not touch the people.
Q Two predictors overlap (VIF 6), but you only want to <b>predict</b> Y and not explain it. What is still true?
! The prediction uses all predictors together. What about each number on its own?
+ You should not explain Y with the single coefficients | The model as a whole can predict well, but you cannot say which one does the work.
- The VIF is now 1 | Your goal does not change the VIF.
- Both of the coefficients are now exact and easy to explain | They are still shaky.
- R² is now useless | R² still tells you how much the model explains.
Q After you drop "years in the job", the VIF of "age" goes from 7 to 1.3. What do you do next?
! The model has changed. Do the old numbers still belong to it?
+ Run the model again and read the new coefficients | Now you can trust the coefficient of age much more.
- Put "years in the job" back in and run the old model again | Then the problem is back.
- Drop age as well | Its VIF is fine now.
- Report the old coefficients | They come from the model with the problem.

@5-hetero ! Look at the spread of the errors. Is it the same everywhere?
Q Small firms: the model is wrong by about 5. Big firms: it is wrong by about 500. What is this?
+ Heteroskedasticity | The errors spread much more for big firms. The spread is uneven.
- Multicollinearity |
- Perfect fit | Then all errors would be 0.
- A cross-loading | This is a word from factor analysis: a question that belongs to two factors.
Q What does heteroskedasticity make <b>wrong</b>?
! The coefficient itself is still fine. What tells you how sure you can be about it?
+ The standard errors and the p-values | So you may believe in an effect that is not there, or miss one.
- The R² of the model, it gets too high | R² is still the explained share.
- The coefficients, they all get too big | On average the coefficients are still right. Only their uncertainty is wrong.
- The VIF of the predictors | VIF looks at the predictors and not at the errors.
Q What is the usual <b>fix</b> for heteroskedasticity?
! The coefficients can stay. You need another way to calculate how sure they are.
+ Robust standard errors | They are calculated in a way that also works with uneven spread.
- A second survey | The spread would be uneven again.
- A higher VIF | A high VIF is another problem, not a fix.
- More dummy variables | They bring groups into the model. They do not repair the spread of the errors.
Q How does a residual plot look when everything is <b>fine</b>?
+ An even cloud with the same spread everywhere | No fan, no curve.
- A fan that opens wider and wider to the right | This is heteroskedasticity.
- A fan that closes to the right | This is heteroskedasticity too, just the other way.
- A curve like a U | Then the link is not a straight line.
Q The residual plot shows a clear <b>U shape</b>. What is wrong?
! Do not look at the spread here. Look at the form. Which form does a normal regression expect?
+ The link is not a straight line | A straight line does not fit a curve.
- The predictors overlap too much | You see this in the VIF and not in this plot.
- The spread of the errors gets bigger to the right | This would be a fan. A U bends.
- The sample is too small for this kind of plot | You can make this plot with any sample. The form is the problem.
Q You ask the <b>same</b> 20 people every day for a month and treat it as 600 people. Which rule do you break?
! Does the answer of a person on Tuesday have to do with the answer of the same person on Monday?
+ The residuals must be independent | The error of one person today is like the error of this person tomorrow.
- The predictors may not overlap | This is another rule. The problem is that the same people come again and again.
- The spread of the errors must be even | This is another rule. The problem is that the same people come again and again.
- Y must be a number | You are not told that it is not.
Q "Skedasticity" has to do with …
! "Homo" means the same, "hetero" means different. What is the same or different in the picture?
+ spread | Hetero = different. So the word means: different spread.
- size of the sample | The word is about how far the errors are spread.
- skewness | It sounds alike, but skewness is about data that is pulled to one side.
- the slope | The slope is the coefficient. The word is about the spread of the errors.
Q A model predicts what families spend on holidays. For rich families it is often far off, for poor ones not. Why is this heteroskedasticity?
+ The errors get bigger with income | Uneven spread along the line.
- The families are all very different from each other | People always differ. What counts is that the <b>errors</b> spread in an uneven way.
- Income and holidays are the same | They are two different things.
- Holidays are a nominal variable | Spending is a number in euro.
Q Your plot shows a fan. Your friend says: "Then delete the model." What is better?
! The line itself is still useful. Only the p-values are wrong. What repairs just that?
+ Keep the model and use robust standard errors | The line can still be good. Only the p-values need repair.
- Yes, the coefficients are all wrong | On average the coefficients are still right. Only the p-values need repair.
- Delete the people with the biggest errors until the fan is gone | You would throw away good data to get a nice picture.
- Drop the predictor with the highest VIF | VIF is about overlap. This does not make the spread even.
Q Which plot do you need to see uneven spread?
! Uneven spread is about the mistakes of the model. Which plot shows these mistakes?
+ A plot of the residuals | There you see if the errors get bigger on one side.
- A scree plot | This helps you to choose the number of factors in factor analysis.
- A bar chart of the ages | It does not show you the errors of the model.
- A plot of X against another X | It shows how two predictors go together, not the errors of the model.

@5-causal ! They move together. But what came first, and could a third thing explain both?
Q A regression shows: people who get more e-mails buy more (p < 0.001). Can the firm say "e-mails cause buying"?
+ Not from this alone | Maybe the firm sends more e-mails to people who buy a lot. Then buying came first.
- Yes, p is very small | A small p only says that luck is not a good explanation.
- Yes, more is always better | This is not a rule. And it does not show a cause.
- No, there is no link | There is a link. It is just not clear what causes what.
Q What could you do to show that service <b>causes</b> loyalty?
! A survey only shows a link. Which kind of study can show a cause?
+ An experiment: better service for a random half | Chance makes the two halves alike. So a difference comes from the service.
- A regression with many more people in it | More people make the link more exact. They do not show a cause.
- A regression with a higher R² | A high R² shows a strong link and not a cause.
- The same survey with clearer questions for everybody | Better questions help you to measure. They do not show a cause.
Q In a regression, trust explains loyalty well. Your friend turns it around: loyalty explains trust, just as well. What does this show?
! The model fits just as well both ways. So what can it not tell you?
+ The regression cannot tell the direction | It only sees that the two go together.
- One of the two models has a mistake in it | Both can be calculated without a mistake.
- Trust and loyalty are the same | They go together, but they are two things.
- There is no link | Both models show a link.
Q Which sentence fits a normal regression from <b>one</b> survey?
! Look for the sentence that says no more than "they go together".
+ Price and buying are linked | This is all that you can say safely.
- Price makes people buy | This is a cause. One survey at one time cannot show it.
- Buying makes the price go up | This is a cause too, only the other way.
- Price is the only reason to buy | There can be many other reasons.
Q Ice cream sales predict drowning very well in a regression. What is the lesson?
+ A good prediction is not a cause | Hot weather is behind both.
- Ice cream makes people drown | It has nothing to do with drowning. The weather is behind both.
- Regression is always wrong | The link is right. Only the word "causes" would be wrong.
- The p-value must be big | It can be very small, because the link is strong.
Q You add "service" to the model, and the effect of trust on loyalty <b>disappears</b>. What does this tell you?
+ Good service may be behind both | Service was the third thing. Trust alone does not explain so much.
- Trust was a typing mistake | The data is fine. The model just had one thing too few.
- Service has no effect | It seems to do a lot of the work.
- Loyalty is now a predictor | Loyalty is still the outcome.
Q Which part of the rules for a cause does a regression check?
! There are three rules: together, first, no third thing. The program only sees numbers from one moment.
+ That X and Y move together | The time order and the third thing are not checked.
- That X comes first | A regression does not know what came first.
- That no third thing is behind it | It only knows what you put in the model.
- All three | It checks only one of them.
Q You put the most likely third things (age, income) into the model, and trust still matters. What is the most careful sentence?
! You ruled out two third things. Are there no others?
+ Trust is linked to loyalty, also for people of the same age and income | This is stronger than before, but other third things may still be missing.
- It is now proven for people of every age that trust causes loyalty | There can always be a third thing that you did not think of.
- Age and income cause trust | You did not test this.
- Trust has no effect | It still matters in the model.
Q Training in May, sales in June, and a regression shows a link. Which rule for a cause is <b>better</b> now than in one single survey?
! Look at the months.
+ X comes before Y | You measured the training first and the sales after it.
- No third thing | Good workers may ask for training and also sell more. That is still possible.
- X and Y have the same unit | This is not a rule for a cause.
- All rules are fully met | A third thing can still be behind both.
Q The boss reads "significant effect" and says: "So it is the cause!" What do you explain?
! The word sounds like "cause". What does a regression really see?
+ In statistics, "effect" means a link in the model | The word does not promise a cause.
- Significant always means cause | It means that luck is not a good explanation.
- There is no effect at all | The model does show one.
- It is only a cause if R² is also above 0.5 | R² does not decide if something is a cause.
`;
