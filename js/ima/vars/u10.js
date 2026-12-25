// Other versions of the questions in unit 10. How to write them: see parse() in ../variations.js
export default String.raw`
%R² = R² shows how much of an outcome the model explains for the people you already have. That is not what is asked here.
%f² = f² shows how much one predictor adds to R². That is not what is asked here.
%The VIF = The VIF shows how much the predictors overlap. That is not what is asked here.
%BIC = BIC compares several models for the same outcome. That is not what is asked here.
%GoF = GoF is an old index that cannot tell good models from bad ones. You should not use it.
%PLSpredict = PLSpredict tests how well the model works for new people. That is not what is asked here.

@10-overfit ! Are people so easy to explain?
Q What does <b>overfit</b> mean?
! "Over" means too much. The model fits these people too closely. What did it learn that it should not learn?
+ The model has also learned the luck in this one sample | So it looks great here and gets worse with new people.
- The model has many more people in it than it needs | Many people make overfit less likely.
- The model is a bit too small | Overfit happens more with big models.
- The people have answered too many questions | It is about the model and not about tired people.
Q A model has R² = 0.93 in your sample. For new people it predicts badly. What happened?
! It works for the people it knows, but not for others. What do you call this?
+ Overfit | The model has learned the luck of your sample.
- A good result | A good model also works for new people.
- Heteroskedasticity | This means that the errors spread in an uneven way.
- Mediation | This is an effect that goes through a construct in the middle.
Q In which case do you expect <b>overfit</b> the most?
! When is it easiest to learn the luck of a sample? Compare the people with the predictors.
+ 30 people and 12 predictors | A big model and few people: it can learn every bit of luck.
- 2,000 people and 3 predictors | Many people and a small model are safe.
- 500 people and 2 predictors | Many people and a small model are safe.
- 1,000 people and 1 predictor | Many people and a small model are safe.
Q A student learns the answers of an old exam by heart. The new exam goes badly. What is this like?
! The student knows the old answers but did not understand the topic. What does a model do that is like this?
+ Overfit | Perfect on the old data, bad on the new.
- Bootstrapping | This draws many samples from your data.
- Multicollinearity | This is an overlap between predictors.
- Reliability | This is about questions that agree with each other.
Q "Satisfaction" explains "joy" with R² = 0.95. What is another possible reason besides overfit?
! Look at the two words. How different are they?
+ The two constructs are nearly the same thing | Then one explains the other with no effort.
- The sample is from two countries that are alike | This does not make R² so high.
- The path is negative | The sign does not make R² so high.
- There are missing answers | This does not make R² so high.
Q R² = 0.12 for the price of a share. What should you think?
! Nobody can predict share prices well. What does this mean for a "good" R² here?
+ This can be good for this topic | Share prices are very hard to explain.
- The model is worthless, it must be 0.75 | It depends on the topic.
- This is overfit | For overfit, R² would be suspiciously high.
- 12% of the shares go up | R² is the explained part of the differences.
Q How can you <b>check</b> if a model with a very high R² is really good?
! Think of the student who learned the old exam by heart. How do you find out?
+ Test it on people it has not seen | PLSpredict does this.
- Add more predictors | Then R² gets even higher and the risk gets bigger.
- Look at R² one more time | R² only knows the people you already have.
- Delete the people with a big error | Then R² gets higher for a bad reason.
Q Which R² for the <b>feelings of customers</b> would make you suspicious?
+ 0.92 | People are hard to predict. This is too good to be true.
- 0.55 | This is moderate and quite normal.
- 0.35 | This is normal for feelings.
- 0.25 | This is weak, but not suspicious.
Q Why does a very big model with few people often get a high R²?
! Every extra arrow gives the model one more way to fit. What does it fit when there are only a few people?
+ It has many ways to follow the luck in the data | More arrows can copy more noise.
- Few people always agree | Few people can be very different.
- The program adds points for big models | R² does not get points as a gift.
- A big model is always right | It can be very wrong for new people.
Q Your R² is 0.91. Which sentence belongs in an <b>honest</b> report?
+ "This is very high, so we also tested the model on new data." | You see the risk and you check it.
- "Our model is nearly perfect." | A very high R² can come from overfit.
- "91% of the customers are satisfied with what the firm does." | R² is not a share of people.
- "No more tests are needed." | A very high R² needs more tests and not fewer.

@10-r2vsq2 ! Which people does R² look at?
Q Which number tells you how well the model explains the people you <b>already have</b>?
! Three of these have another job: new people, luck, or a choice between models.
+ R² | It uses the same people for building and checking.
- Q²predict | It is about people the model has not seen.
- BIC |
- The p-value | It tells you if an effect could be just luck.
Q Which tool tells you how well the model works for <b>new</b> people?
! R² only sees the people that the model already knows. Which tool hides some people first?
+ PLSpredict | It hides a part of the data and predicts it.
- R² |
- The VIF |
- GoF |
Q R² is 0.60. A friend says: "So we can predict new customers well." What do you answer?
+ We do not know this yet | R² only looks at the people we have.
- Yes, R² is about new people | It is about the people in your sample.
- No, R² must be 1 for this | It never has to be 1. You need another check.
- No, 0.60 is weak | 0.60 is between moderate and substantial. But this is not the point.
Q Why is it <b>easier</b> to explain the people in your data than new people?
! Who was there when the model was built?
+ The model was built with their answers | It has seen them before.
- There are always more of them than new people | The number is not the reason. The model has just not seen the new ones.
- They took more care when they answered | Nothing says this. New people can take the same care.
- New people have no answers | They have answers. The model has not seen them yet.
Q Which pair is right?
+ R²: explain. PLSpredict: predict | One looks at the people you have, one at new people.
- R²: predict. PLSpredict: explain | You turned it around.
- R²: overlap. PLSpredict: size | You see overlap in the VIF.
- R²: new people. PLSpredict: no people | R² uses the people that you have.
Q What is <b>1 − R²</b>?
! R² is a share between 0 and 1. A share of what?
+ The part that the model does not explain | With R² = 0.60 this is 0.40.
- The part of the model that works only for new people | R² tells you nothing about new people.
- The p-value | The p-value has nothing to do with this.
- The number of predictors minus one | R² does not count predictors.
Q Model A: R² 0.70, bad for new people. Model B: R² 0.55, good for new people. The firm wants to <b>predict next year</b>. Which one?
! Read the goal of the firm. Which people does it want to know about?
+ Model B | For next year you need a model that works for people it has not seen.
- Model A, its R² is higher | A high R² does not help if new people are predicted badly.
- Both are the same | They are very different for new people.
- None, R² must be above 0.75 | This is no fixed rule.
Q You add a useless predictor. What happens to <b>R²</b>?
! The program chooses the paths that fit your people best. It may also give the new arrow a path of about 0.
+ It stays the same or goes up a little | This is why R² alone is not enough.
- It goes down, because the predictor is useless | R² never goes down when you add a predictor.
- It turns negative | This can happen to Q²predict, not to R².
- It becomes 1 | For this the model must explain everything.
Q Which question can you answer with <b>R²</b>?
! R² is about one outcome and about the people you have.
+ How much of loyalty does our model explain? | This is exactly what R² tells you.
- Does the model work in a new sample? | For this you use PLSpredict.
- Does trust overlap with joy? | For this you use the VIF.
- Which predictor adds the most? | For this you use f².
Q Which question can you <b>not</b> answer with R²?
+ Will the model work for next year's customers? | R² does not look at new people.
- Is more than half of the outcome explained? | R² tells you this. You had to find what it <b>cannot</b> answer.
- How much is left that is not explained? | It is 1 − R². You had to find what R² <b>cannot</b> answer.
- Does the model explain anything at all about the outcome? | R² tells you this. You had to find what it <b>cannot</b> answer.

@10-q2 ! What is the simplest guess you can make for a new person?
Q Q²predict is <b>−0.04</b>. What does this mean?
+ The model is worse than just guessing the mean | So it has no power to predict here.
- The path is negative | This is about prediction and not about a path.
- The model is very good at predicting new people | Below 0 is bad.
- The program made a mistake | Q²predict can be negative.
Q What is the simplest guess that Q²predict compares the model with?
! You know the answers of 200 people. A new person comes, and you know nothing about this person. What do you guess?
+ The mean of the people you know | For a new person you just say "average".
- The highest answer | This would be a bad guess for most people.
- Zero | 0 is the limit, not the guess.
- The answer of the first person | One person is not a good guess for all.
Q Q²predict is 0.18. What do you do <b>next</b>?
! It is above 0, so the first step is passed. What is the second step in PLSpredict?
+ Compare the errors of PLS-SEM with those of the linear model | This is the second step.
- Stop, the power is high | Above 0 is only the first step.
- Delete the model | Above 0 is a good start.
- Check if 0.18 is above the limit of 0.708 for a good question | 0.708 is the limit for loadings.
Q Which Q²predict tells you to <b>stop</b> and think again?
! Which value says that a simple guess was better?
+ −0.10 | The model is worse than guessing the mean.
- 0.05 | It is above 0. Go on with step 2.
- 0.20 | It is above 0. Go on with step 2.
- 0.40 | It is above 0. Go on with step 2.
Q A weather app is worse than "tomorrow is like the average day". What would its Q²predict be?
! The app loses against the simple guess. On which side of 0 is that?
+ Below 0 | It is worse than the simplest guess.
- Above 0 | Then it would beat the simplest guess.
- Exactly 1 | Then it would be perfect.
- You cannot say | You can. Worse than the average guess means below 0.
Q For what do you look at Q²predict?
! PLSpredict predicts answers. Where do you find the answers of the outcome in the drawing?
+ The questions (indicators) of your main outcome | You want to know if you can predict them.
- The people who did not answer | There is nothing to compare.
- The arrows that go into the moderator | You look at the outcome.
- The size of the sample | Q²predict does not tell you this.
Q A Q²predict of 0 means that the model is …
+ just as good as guessing the mean | So it does not help you.
- perfect in every single case | A perfect model would get 1.
- not significant | Q²predict is not a p-value.
- too big | It says nothing about the size of the model.
Q Which two steps do you take with PLSpredict, in the right order?
! First a very easy test: beat the simple guess. Then a harder one.
+ Q²predict above 0? Then: lower error than the linear model? | First beat the mean, then beat the simple model.
- Lower error than the linear model? Then: Q²predict above 0? | First check if it beats the simplest guess.
- R² above 0.75? Then: VIF below 3? | These are other checks.
- Alpha above 0.70? Then: AVE above 0.50? | These are checks of the questions.
Q Q²predict 0.25 and Q² from <b>blindfolding</b>: which one do the newer books use?
! One of the two is the older check. Which tool did you learn for new people?
+ Q²predict | It comes from PLSpredict and is about new people.
- Q² from blindfolding | You still see it in older articles.
- Both must be the same | They are two different numbers.
- None, both are wrong | The newer books use one of them.
Q "Q²predict is 0.30, so the model explains 30% of the outcome." What is wrong?
! Which number tells you how much is explained? Is it this one?
+ This would be R² | Q²predict compares predictions with guessing the mean.
- It should be 3% | The number is not the problem. The meaning is.
- It should be 70% | The number is not the problem. The meaning is.
- Nothing | Q²predict is not the explained share in your sample.

@10-folds ! A fold is one part of the data.
Q PLSpredict with 10 folds and <b>200</b> people. How many people are in one fold?
+ 20 | 200 ÷ 10 = 20.
- 200 | This is the full sample.
- 10 | This is the number of folds.
- 180 | This is the number of people who build the model each time.
Q PLSpredict with 10 folds and <b>200</b> people. With how many people is the model built each time?
! One part waits outside. How many people are left?
+ 180 | 9 of the 10 parts: 9 × 20.
- 20 | This part is predicted. It does not build the model.
- 200 | One part always waits outside.
- 100 | Not half, but 9 of 10 parts.
Q Why does one part <b>wait outside</b> while the model is built?
! A test is only fair if the model does not know the answers.
+ So that the model has never seen these people | Only then is it a fair test.
- So that the computer is faster | It gets slower, because the model runs many times.
- Because these people gave bad answers | The parts are made by chance.
- So that the sample gets smaller | In the end, all people are used.
Q How often is each person <b>predicted</b> in one full round of 10 folds?
! Each person sits in one part only. How often does this part wait outside?
+ One time | Each person is in just one part.
- 10 times | There are 10 parts, but each person is in only one of them.
- 9 times | 9 times the person helps to build the model.
- Never | Everybody is predicted once.
Q How often does each person help to <b>build</b> the model in one full round of 10 folds?
! There are 10 rounds. In how many of them does this person wait outside?
+ 9 times | Only once the person waits outside.
- 1 time | One time the person is predicted.
- 10 times | Once the person must wait outside.
- 0 times | Then the model would have no data.
Q What is <b>k</b> in "k folds"?
! In "10 folds" the 10 is k. What did you cut into 10?
+ The number of parts | Normally 10.
- The number of people | This is n.
- The number of questions | The folds are parts of the people.
- The error | The error is RMSE or MAE.
Q Does PLSpredict need <b>new</b> people from outside?
! Think of 200 people and 10 parts. Where do the "new" people come from?
+ No, it hides a part of your data and plays "new people" | A clever trick: each part is new for the model one time.
- Yes, 10 of them | The 10 is the number of parts.
- Yes, you need a second survey with completely new people | One survey is enough.
- No, it predicts people it already knows | The hidden part is not known to the model.
Q What is the difference between PLSpredict and <b>bootstrapping</b>?
! Which question does each of them answer? Only one of them is about new people.
+ PLSpredict tests predictions, bootstrapping tests if an effect is just luck | Both use only your own data, but for another question.
- There is no difference | They answer different questions.
- PLSpredict needs new people from outside, bootstrapping uses the old ones | Both use only your data.
- Bootstrapping is only for formative constructs | It works for all paths.
Q You want to know if a cake recipe works for other cooks. Which plan is like PLSpredict?
! The one who tests the recipe should not be one of those who wrote it.
+ Nine cooks write the recipe, the tenth tries it, and then they swap | Everybody tries it once without having helped.
- All ten write the recipe together and then say that it is good | They judge their own work. This is like R².
- One cook writes ten recipes | Nobody else tests them.
- You buy ten cakes | This does not test the recipe.
Q After all 10 parts are predicted, what do you compare?
! You have a guess for each person, and you also know what this person really said.
+ The predicted answers with the real answers | The gaps are the errors.
- The 10 parts of the data with each other | You want to know how good the predictions are.
- The names of the people | They play no role.
- The number of arrows | It stays the same.

@10-bic ! Lowest wins. Watch out for the minus signs.
Q Two models for the same outcome: BIC <b>−40</b> and BIC <b>−65</b>. Which one do you choose?
+ The one with −65 | −65 is lower than −40.
- The one with −40 | With a minus, the number further from zero is lower.
- Both are the same | −65 is lower.
- The one with more arrows | BIC already takes the arrows into account.
Q Two models for the same outcome: BIC <b>12</b> and BIC <b>−3</b>. Which one do you choose?
+ The one with −3 | It is the lowest.
- The one with 12 | It is higher. For BIC the lowest wins.
- None, BIC must be 0 | BIC does not have to be 0.
- None, because a BIC can never be negative | It can. A minus is normal for BIC.
Q What does BIC like?
! BIC takes something away for each arrow. What does it want to see for this price?
+ Models that explain a lot with few arrows | Good and simple.
- Models with as many arrows and predictors as possible | Each extra arrow makes BIC worse if it does not help.
- Models with a high VIF | A high VIF is a problem.
- Models for different outcomes | BIC compares models for the <b>same</b> outcome.
Q Which models may you compare with BIC?
! You compare how well two models do the same job. What must be the same?
+ Models that explain the same outcome | Otherwise you compare apples and pears.
- A model for loyalty and a model for price | They have different outcomes.
- Any two models in the world | They must explain the same outcome.
- Only models with the same number of arrows | It also works when the number of arrows is different.
Q BIC of one single model is <b>−120</b>. What does it tell you?
! BIC is a number for a comparison. How many models do you have here?
+ Nothing alone, you need a second model to compare | BIC is only for comparing.
- The model is good | You need another model to say this.
- The model is bad, because a good model has a BIC above 0 | A minus is normal for BIC.
- The model explains 120% | BIC is not a share.
Q Model A: R² 0.52, BIC −88. Model B, with four more arrows: R² 0.53, BIC −71. Which one do you choose?
+ Model A | It has the lower BIC. The four extra arrows bring almost nothing.
- Model B, its R² is higher | Only a little, and it needs four more arrows.
- Model B, −71 is lower than −88 | −88 is lower, because it is further below zero.
- You cannot say | BIC is made for this.
Q What do the letters <b>BIC</b> stand for?
! The first word comes from the name of a person. The last word means "rule".
+ Bayesian information criterion | It is one number to compare models.
- Bootstrapped information criterion | Close, but the BIC does not need any bootstrapping.
- Basic index of constructs | This does not exist.
- Basic inner coefficient | This does not exist.
Q Sort from best to worst: BIC −10, −95, −50.
+ −95, −50, −10 | The lowest is the best.
- −10, −50, −95 | You turned it around. −95 is the lowest.
- −50, −95, −10 | −95 is lower than −50.
- −95, −10, −50 | −50 is lower than −10.
Q A theory says that an arrow should be there, and another theory says that it should not. How can BIC help?
+ Run both models and take the one with the lower BIC | You let the two theories compete.
- Take the model with the arrow, because more arrows explain more | They do. But BIC also asks if the arrow is worth it.
- Take the average of both models | You must choose one.
- Delete the outcome | You need the same outcome in both.
Q Your friend chooses the model with BIC <b>−15</b> and not the one with −60, "because 15 is lower than 60". What went wrong?
! Think of the temperature. Which one is colder: −15 or −60?
+ Your friend forgot the minus signs | −60 is lower than −15.
- Nothing | −60 is the lower number.
- BIC must be compared with 0.05 | This is the limit for p.
- The highest BIC wins | The lowest wins.

@10-vifstruct ! What happens when two predictors tell the same story?
Q You expected a plus, but the path from "joy" to loyalty is <b>−0.25</b>. "Joy" and "satisfaction" are both predictors. What do you check first?
+ The VIF | With strong overlap a path can get the wrong sign.
- The BIC | BIC compares several models for the same outcome. That is not what is asked here.
- The number of folds | This belongs to PLSpredict.
- The R² of loyalty | It shows how much is explained in total, not why one sign is wrong.
Q Which check comes <b>first</b> in the structural model?
! Something can make all the paths wrong. You want to know this before you read them.
+ Overlap of the predictors (VIF) | With strong overlap you cannot trust the paths.
- f² | You need paths that you can trust first.
- PLSpredict | This comes near the end.
- Comparing the model with other models (BIC) | This comes last.
Q The VIF of two predictors is <b>6.5</b>. What about their paths?
+ You cannot trust the single paths | 5 or more is a real problem.
- They are very exact | They are shaky, because the model cannot tell the two apart.
- They are both 0 | They can be any number.
- They are fine, the limit is 10 | In this course the limit is 5.
Q All VIFs are between 1.2 and 2.1. What do you do?
! Look at the limits: below 3 is good.
+ Go on and read the paths | Below 3 is fine.
- Drop two predictors | There is no problem with overlap.
- Add more predictors to raise the VIF | A high VIF is not a goal.
- Start the survey again | Everything is fine here.
Q Two predictors overlap strongly. Which number can still look <b>good</b>?
! You cannot see who does the work, but the work is done. Which number is about the work of all together?
+ R² | The model as a whole can still explain a lot. Only the single paths are shaky.
- The VIF of the two | It is high, so this one looks bad.
- Nothing | One number for the whole model can still look fine.
- The path of each one, it stays exact | The paths get shaky.
Q "Trust" and "satisfaction" both point at loyalty. VIF = 5.9. What is a possible solution?
! The two may be nearly the same thing for people. What could you do with them?
+ Join them into one construct, if this makes sense | Then nothing is double.
- Add "joy" as a third construct, so that the VIF gets lower | This gives you even more overlap.
- Delete loyalty | It is the outcome. You want to explain it.
- Turn the arrows around | This does not remove the overlap.
Q In which case do you need <b>no</b> VIF check in the structural model?
! Overlap needs at least two. In which case are there not two?
+ Only one construct points at the outcome | One predictor cannot overlap with others.
- Three constructs point at the outcome | They may overlap. Check it.
- Two constructs point at the outcome | They may overlap. Check it.
- Ten constructs point at the outcome | They may overlap. Check it.
Q You also know the VIF from unit 9. What does it compare <b>here</b>?
! In unit 9 it was about the boxes of one circle. Here you are in the inner model.
+ Constructs that point at the same outcome | In unit 9 it was the questions of one construct.
- People from two countries | VIF never compares people.
- The questions that build one formative construct | This was unit 9. Here you look at the arrows between constructs.
- Two models for the same outcome | For this you use BIC.
Q Price and quality overlap (VIF 7). Price gets +0.30 and quality −0.10. What do you write?
+ That the two paths cannot be trusted because of the overlap | First solve the overlap, then read the paths.
- That quality makes people less loyal | The minus can come from the overlap.
- That price is three times as important for loyalty as quality is | The numbers are shaky.
- That the sample was too big | This has nothing to do with it.
Q Why can overlap turn a plus into a <b>minus</b>?
+ The model cannot see which of the two does the work | It may give one too much and take it back from the other.
- The program takes the VIF away from the path at the end | The VIF is only a warning. It changes nothing.
- The people changed their minds | The answers stay the same.
- The program shows random signs | It calculates. But with overlap the result is shaky.

@10-gof ! It is an old index. Can it tell a good model from a bad one?
Q An old article reports <b>GoF = 0.45</b> as proof that its model is good. What do you think?
+ This proves nothing | Bad models can get a high GoF too.
- 0.45 is above 0.36, so it is proven | No limit makes the GoF useful.
- It should be above 1 | No limit makes the GoF useful.
- It is the best number for PLS-SEM | The authors of the PLS-SEM book advise against it.
Q What do you report in place of the GoF?
! One number cannot say it all. Which checks of the structural model do you know?
+ R², f² and PLSpredict | They tell you how much is explained, what adds, and if it works for new people.
- Only the number of people | You need it, but it does not tell you how good the model is.
- Nothing | The reader wants to know how good the model is.
- The mean of all loadings | This does not tell you how good the arrows are.
Q What was the <b>idea</b> of the GoF?
! GoF is short for "goodness of fit". What did people hope to get for the full model?
+ One grade for the whole model | A nice idea, but it does not work.
- One p-value for each path | For this you use bootstrapping.
- One number for the overlap | This is the VIF.
- One score for each person | PLS gives you these scores anyway.
Q Why did studies say <b>no</b> to the GoF?
! What should an index do when a model is bad?
+ It gives good grades to bad models too | So it does not help you to choose.
- It is too hard to calculate for most people | This was not the problem.
- It is only for big samples | This was not the problem.
- It was always negative | This was not the problem.
Q <b>SRMR</b> below 0.08 is called good. Where does this rule come from?
! Which kind of SEM wants to copy the table of covariances? Fit is important there.
+ From CB-SEM | For PLS-SEM its use is debated.
- From PLSpredict | PLSpredict uses RMSE and MAE.
- From factor rotation | There you look at loadings.
- From the t-test | There you look at t and p.
Q Which one should you <b>not</b> use for a PLS-SEM model?
! Three of these are in this unit's list of checks. One is the old index.
+ GoF | It cannot spot bad models.
- R² | You use it for each outcome. You had to find the one that you should <b>not</b> use.
- f² | You use it for each predictor. You had to find the one that you should <b>not</b> use.
- PLSpredict | You use it for new people. You had to find the one that you should <b>not</b> use.
Q A smoke alarm also rings when there is no fire, and is silent when there is one. Which index is like this?
! The alarm does not help you to tell danger from no danger. Which index has this problem?
+ GoF | It cannot tell good from bad.
- R² | It really shows how much is explained.
- The VIF | It really shows overlap.
- BIC | It really helps you to compare models.
Q Your teacher asks: "How good is your model?" Which answer is best?
! A good answer says how much you explain and if it works for others.
+ "R² is 0.52, and it predicts new people better than the linear model." | You explain two different and useful things.
- "GoF is 0.40, and this is above the limit of 0.36 that the old books give." | This index cannot spot bad models.
- "All arrows are drawn." | This says nothing about how good it is.
- "The VIF is 2." | This is good, but it only tells you that there is little overlap.
Q "We leave out the GoF." How do you explain this in <b>one</b> sentence?
! The reader wants a reason from research, not from your work.
+ "Studies showed that it cannot tell good models from bad ones." | This is the real reason.
- "It did not look good in our study, so we did not show it." | Never leave out a number because you do not like it.
- "Our R² is higher than the GoF, so we show only the R²." | The size is not the reason, and you may not compare the two.
- "The GoF is only for small samples." | The size of the sample is not the problem.
Q What about <b>Q² from blindfolding</b>, another old check?
! This one is about prediction. Which newer tool has the same job?
+ The newer books use PLSpredict in its place | You still see it in older articles.
- It is the newest check, so use it and not PLSpredict | It is the older one of the two.
- It is the same number as the old GoF | It is another number. Above 0 was good.
- It tests the overlap | This is the VIF.

@10-mae ! RMSE squares every error. MAE only takes the average size.
Q A bar chart of your prediction errors looks the same on both sides, and no error is extreme. Which error do you compare with the linear model?
! Nothing special happens here. So take the error that people use normally.
+ RMSE | This is the normal choice when the errors look even.
- MAE | You need MAE when a few very big errors stand on one side. This is not so here.
- Q²predict | This is step 1: is the model better than the mean? The size of the errors comes in step 2.
- BIC | BIC compares different models for the same outcome. It is not an error of a prediction.
Q What does <b>RMSE</b> do with a very big error?
! The S in RMSE stands for "squared". 5 squared is 25.
+ It counts extra, because it is squared | An error of 5 counts like 25, an error of 1 only like 1.
- It is left out, because it is not normal | RMSE uses all errors, also the big ones.
- It counts like in MAE, with its plain size | This is the difference between the two: MAE takes the plain size, RMSE squares it.
- It turns the whole RMSE into a minus number | A square is never below zero, so RMSE is never negative.
Q Four predictions are wrong by 1, 1, 1 and 5 points. How big is the <b>MAE</b>?
! MAE is the plain average of the sizes. Add them and divide by 4.
+ 2.00 | (1 + 1 + 1 + 5) ÷ 4 = 2.
- 2.65 | This is the RMSE: √((1 + 1 + 1 + 25) ÷ 4). MAE does not square.
- 8.00 | This is the sum. Divide it by the 4 predictions.
- 1.00 | This is the most common error. MAE also counts the 5.
Q Four predictions are wrong by 1, 1, 1 and 5 points. Which number is higher?
! Which of the two makes the 5 count more?
+ The RMSE | It squares the errors, so the 5 counts more: 2.65 against 2.00.
- The MAE | MAE takes the plain sizes, and this gives 2.00. RMSE is 2.65.
- Both are the same | This happens only when all errors have the same size.
- You need the linear model to know this | Both numbers come from these four errors alone.
Q For the same predictions, RMSE is 2.65 and MAE is 2.00. Why is RMSE higher?
! Both use the same errors. What does RMSE do with each one before it takes the average?
+ A few big errors count more in it | RMSE squares the errors, so the big ones pull it up.
- It was calculated with more people than MAE | Both use the same people and the same errors.
- It belongs to the linear model and not to PLS-SEM | You can calculate both errors for both models.
- It is given in percent, and MAE is given in points | Both are given in the points of the scale.
Q When are RMSE and MAE exactly the same?
! RMSE gets higher than MAE when some errors are bigger than others.
+ When all errors have the same size | With errors of 2, 2 and 2, both are 2. No error is bigger, so no error counts extra.
- When the sample is very big | The number of people does not make them equal. The sizes of the errors decide.
- When the errors look even on both sides | With −3, −1, 1 and 3, MAE is 2.00 and RMSE is 2.24.
- When PLS-SEM beats the linear model in every question | Then the errors of PLS-SEM are lower, but its RMSE and MAE can still differ.
Q Your errors: most bars of the chart are close to 0, and there is one long tail to the right. Which number fits best for the comparison with the linear model?
! The long tail means: a few very big errors on one side. Which error does not let them count extra?
+ MAE | It is the plain average size, so the tail does not count extra.
- RMSE | It squares the errors in the tail, so a few people decide the result.
- R² | It says how well the model explains the people you already have. It is not an error.
- f² | It says how much one predictor adds. It is not an error.
Q For one loyalty question Q²predict is above 0. The <b>MAE</b> is 0.62 for PLS-SEM and 0.70 for the linear model. What does this mean?
! MAE is an error. Do you want an error to be high or low?
+ PLS-SEM predicts this question better | Its error is lower, and for errors lower is better.
- The linear model predicts this question better | 0.70 is the bigger error, so the linear model is worse here.
- PLS-SEM explains 62% of this question | MAE is not a share. Here the predictions are wrong by 0.62 points on average.
- Both are bad, because a good MAE is close to 1 | A perfect model has an MAE of 0. There is no goal of 1.
Q Four errors are −2, 1, 1 and 0. How big is the <b>MAE</b>?
! The A in MAE stands for "absolute": leave out the minus signs before you add.
+ 1.00 | Without the sign: (2 + 1 + 1 + 0) ÷ 4 = 1.
- 0.00 | You kept the minus, so −2 and 1 and 1 cancel out. MAE counts only the size.
- 1.22 | This is the RMSE: √((4 + 1 + 1 + 0) ÷ 4). MAE does not square.
- 4.00 | This is the sum of the sizes. Divide it by the 4 errors.
Q The errors have a long tail on one side. So you use MAE in place of RMSE. What stays the same?
! Only the way to measure the error changes. What do you do with the error in step 2?
+ You compare with the linear model, and lower is better | Only the way to measure the error changes, not the check.
- The result, because both errors always give the same number | They are the same only when all errors have the same size.
- The big errors count extra, because they are squared | This is RMSE. MAE does not square, and this is why you choose it.
- The first step falls away, so Q²predict can be below 0 | You always need Q²predict above 0 before you compare the errors.
`;
