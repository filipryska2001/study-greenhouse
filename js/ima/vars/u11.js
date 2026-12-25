// Other versions of the questions in unit 11. How to write them: see parse() in ../variations.js
export default String.raw`

@11-full ! Check two things: is the indirect effect significant? Is the direct effect significant?
Q Indirect effect 0.28 (p < 0.001), direct effect 0.03 (p = 0.61). Which type is this?
+ Indirect-only mediation | Only the way through the mediator is significant. This is also called full mediation.
- Complementary mediation | For this, both effects must be significant. Here the direct one is not (p = 0.61).
- Direct-only, so no mediation | You mixed up the two effects. The indirect one is significant (p < 0.001), the direct one is not (p = 0.61).
- No effect at all | The indirect effect is significant (p < 0.001), so there is an effect.
Q Indirect effect 0.02 (p = 0.70), direct effect 0.35 (p < 0.001). Which type is this?
+ Direct-only, so no mediation | Only the direct arrow is significant.
- Indirect-only mediation | You mixed up the two effects. The direct one is significant (p < 0.001), the indirect one is not (p = 0.70).
- Complementary mediation | For this, both effects must be significant. Here the indirect one is not (p = 0.70).
- Competitive mediation | For this, both effects must be significant and have opposite signs. Here the indirect one is not significant (p = 0.70).
Q Indirect effect 0.20 (p = 0.01), direct effect 0.25 (p = 0.002). Which type is this?
! Look at the two p-values first. If both are small, look at the signs too.
+ Complementary mediation | Both are significant, and both are plus.
- Competitive mediation | For this, one effect must be plus and one minus. Here both are plus (0.20 and 0.25).
- Indirect-only mediation | For this, the direct effect must <b>not</b> be significant. Here it is (p = 0.002).
- Direct-only, so no mediation | For this, the indirect effect must <b>not</b> be significant. Here it is (p = 0.01).
Q Indirect effect 0.01 (p = 0.80), direct effect 0.04 (p = 0.55). Which type is this?
! Look at the two p-values. Is one of the effects more than luck?
+ No effect at all | None of the two is significant (p = 0.80 and p = 0.55). So you found no effect.
- Complementary mediation | For this, both effects must be significant. Here none of them is.
- Indirect-only mediation | For this, the indirect effect must be significant. Here p = 0.80.
- Direct-only, so no mediation | For this, the direct effect must be significant. Here p = 0.55.
Q What does <b>full</b> mediation mean?
! Think of the ways from X to Y. How many of them are open?
+ The whole effect goes through the mediator | The direct arrow is not significant.
- The model explains 100% | This would be R² = 1.
- All people have the same mediator | It is about the ways of the effect and not about people.
- There are three mediators | One mediator is enough.
Q What does <b>partial</b> mediation mean?
! "Partial" means "in part". Where does the rest of the effect go?
+ A part of the effect goes through the mediator, a part goes direct | Both ways are significant.
- Only a part of the people answered | It is not about the people.
- The mediator has only one question, so it is measured only in part | It is not about the questions.
- The effect is not significant | Both effects are significant here.
Q Ads make people trust a firm, and trust makes them buy. The direct arrow "ads → buying" is not significant. What do you tell the boss?
! The direct arrow shows nothing. So how do the ads reach the buying?
+ Ads only help because they build trust | The full effect goes through trust.
- Ads do not work | They work, but through trust.
- Trust is not important | Without trust there is no effect here.
- Ads work better for some people | This would be moderation.
Q Which question do you ask <b>first</b> when you look for the type of mediation?
! Which effect makes mediation what it is: the one through the middle, or the direct arrow?
+ Is the indirect effect significant? | If not, you found no mediation.
- Is the direct effect significant? | This is the second question.
- Is R² above 0.75? | This does not tell you the type.
- Is the mediator the first question in the survey? | The place in the survey does not matter.
Q The indirect effect is <b>not</b> significant. What do you already know?
! Mediation means that the effect goes through the middle. What if this way is closed?
+ You found no mediation | It does not matter what the direct effect says. A small indirect effect may still exist, but this data does not show it.
- You found full mediation | For this the indirect effect must be significant.
- The direct effect is significant | You must check this. It can be yes or no.
- You found a moderation | This is another test.
Q The effect of ads on buying was <b>indirect-only through trust</b>. After a scandal, ads no longer make people trust the firm. What happens to the effect of ads on buying?
! The effect takes two steps: ads → trust, and trust → buying. Which step still works?
+ It will probably disappear | The only way is closed: path a (ads → trust) is now about zero.
- It will stay the same | The effect needed the step from ads to trust to get to the buying.
- It will double | The way is now closed.
- It will become direct | Nothing says that a new way will open.

@11-comp ! Are both effects significant? Do they have the same sign?
Q Indirect effect <b>−0.15</b>, direct effect <b>+0.30</b>. Both are significant. Which type is this?
+ Competitive mediation | The two effects pull against each other.
- Complementary mediation | For this, both effects must have the same sign. Here one is minus (−0.15) and one is plus (+0.30).
- Indirect-only mediation | For this, the direct effect must <b>not</b> be significant. Here both effects are significant.
- No effect at all | Both effects are significant. Only the total looks small.
Q Indirect effect <b>−0.12</b>, direct effect <b>−0.20</b>. Both are significant. Which type is this?
+ Complementary mediation | Both are minus, so they have the same sign.
- Competitive mediation | For this one must be plus and one minus. Here both are minus.
- Direct-only, so no mediation | For this, the indirect effect must <b>not</b> be significant. Here both effects are significant.
- No effect at all | Both effects are significant. A minus is an effect too.
Q The indirect effect is +0.25 and the direct effect is −0.24. Both are significant. How big is the <b>total</b> effect?
! The total effect is the direct and the indirect effect together. Watch the minus sign.
+ 0.01 | 0.25 − 0.24. It looks like nothing, but there are two strong effects behind it.
- 0.49 | You forgot the minus.
- −0.49 | Only one of the two is negative.
- −0.06 | You multiplied. For the total you add.
Q A high price makes people think that the quality is good (+), but it also hurts the wallet (−). Which type of mediation could this be?
+ Competitive | Plus through quality, minus directly.
- Complementary | For this, both effects must go in the same direction.
- Full | For this, the direct effect must not be significant.
- None | Both ways seem to do something.
Q The total effect is nearly 0. A friend says: "So X does nothing." Why can this be wrong?
! Think of +0.25 and −0.24. What do you get when you add them?
+ Two strong effects can cancel each other out | One is plus and one is minus: competitive mediation.
- The total effect is never 0 | It can be 0.
- A total effect near 0 is always significant | You see this in its p-value, not in its size. And a small total effect is mostly not significant.
- Every X has a strong effect on every Y | X can also do nothing. You must look at both ways.
Q Which pair of effects (both significant) is <b>competitive</b>?
+ 0.31 and −0.19 | Opposite signs.
- 0.31 and 0.19 | Same sign: complementary.
- −0.31 and −0.19 | Same sign: complementary.
- 0.31 and 0.31 | Same sign: complementary.
Q Which pair of effects (both significant) is <b>complementary</b>?
+ −0.22 and −0.10 | Same sign. It does not matter that both are minus.
- 0.22 and −0.10 | Opposite signs: competitive.
- −0.22 and 0.10 | Opposite signs: competitive.
- −0.05 and 0.40 | Opposite signs: competitive.
Q A new app saves time (this makes users happy) but also sends many messages (this makes them angry). Happy users stay. What should the firm look at?
! One way is good and the other way is bad. What do you see when you only look at the sum?
+ At the two effects one by one | The total can look like nothing, while both are strong.
- Only at the total effect | It can hide two strong effects.
- Only at the plus | The minus is important too: fewer messages could help.
- At none of them | The two effects tell the firm what to do.
Q Indirect <b>0.18</b> (p = 0.01) and direct <b>−0.05</b> (p = 0.44). Is this competitive?
+ No, the direct effect is not significant | So it is indirect-only.
- Yes, the two signs are different | The sign counts only if both are significant.
- Yes, one is minus | The sign counts only if both are significant.
- No, both must be minus | For competitive, one is plus and one is minus.
Q Which of these is a kind of <b>partial</b> mediation?
! Partial means: a part goes through the middle, and a part goes direct. In which type are both effects significant?
+ Competitive mediation | Both ways are significant, with opposite signs.
- Indirect-only mediation | This is full mediation.
- Direct-only | This is no mediation.
- No effect | This is no mediation.

@11-sobel ! Think of the shape that you get when you multiply two paths.
Q Why should you <b>not</b> use the Sobel test for an indirect effect?
! Every test expects a certain shape. Which shape does this one expect, and for which number?
+ It expects a × b to follow a normal curve, and mostly it does not | So it often misses a real effect, even when the data itself is normal.
- It works only when path a and path b are both positive | The signs are not the problem.
- It needs at least 10,000 people in every study | This is not the reason.
- It finds too many effects, so you report things that are not really there | It is the other way round. It misses effects.
Q You bootstrap an indirect effect. The 95% interval goes from <b>0.08 to 0.31</b>. What do you say?
! Use the same rule as for a path: where is zero?
+ The indirect effect is significant | 0 is not inside.
- The indirect effect is not significant | For this, 0 must be inside.
- The effect is exactly 0.08 | The interval shows which values are likely.
- You need the Sobel test now | The interval is enough.
Q You bootstrap an indirect effect. The 95% interval goes from <b>−0.03 to 0.22</b>. What do you say?
! Use the same rule as for a path: is zero inside or outside?
+ The indirect effect is not significant | 0 is inside. So it could be just luck.
- The indirect effect is significant | 0 is inside the interval.
- The effect is negative | You cannot even be sure of the sign.
- There is full mediation | For this the indirect effect must be significant.
Q How is an <b>indirect effect</b> made?
! You walk over two arrows, one after the other. What do you do with their numbers?
+ Path a times path b | X → M times M → Y.
- Path a plus path b | You multiply, because Y gets only a part of what arrives at M.
- Path a minus path b | You multiply the two.
- Path a divided by path b | You multiply the two.
Q Path a and path b are both significant. Do you still need to test a × b?
! The p-values of a and b are not the p-value of the way through the middle. Which tool gives you that one?
+ Yes, with bootstrapping | You want to know if the way as a whole could be just luck.
- No, never | Always test the indirect effect itself.
- Yes, with the VIF | The VIF shows overlap.
- Yes, with Cronbach's alpha | Alpha is a check of the questions.
Q A test is called "weak". What does this mean for the Sobel test?
! Think of a weak pair of glasses. What happens to small things?
+ It often misses an effect that is really there | Its power is low.
- It often says that there is an effect when there is none | This would be a false alarm. "Weak" means that it misses real effects.
- It only finds constructs that are strong | It is about effects and not about constructs.
- It is old, and nobody uses it any more | "Weak" is about finding effects and not about age.
Q An old thesis used the Sobel test and found "no mediation". What could you do?
! The old tool can miss an effect. Which tool do you have today?
+ Test the indirect effect again with bootstrapping | Maybe the old test missed it.
- Believe it, because the Sobel test was made for mediation | It was made for it, but it often misses real effects.
- Delete the mediator | First test it in a good way.
- Add the two paths | You must multiply, and then test.
Q What does the bootstrap do with a <b>mediation</b> model?
! In every sample there is a new path a and a new path b. What can the computer do with them?
+ It calculates a × b for each of the 10,000 samples | So you see how much the indirect effect jumps.
- It asks for a new mediator | You choose the mediator from theory.
- It removes the direct arrow from every sample | The arrow stays in the model.
- It makes a × b normal | It does not need a normal curve.
Q What must you do <b>before</b> you test the indirect effect?
! The numbers cannot tell you which construct stands in the middle. What can?
+ Explain with theory why this mediator is in the middle | And check that your questions measure well.
- Delete the direct arrow between X and Y from the model | You need it to find the type.
- Turn the arrows around | They come from your theory.
- Nothing, just start | A mediator without theory is only a number.
Q Which test for an indirect effect does <b>not</b> need a normal curve?
! One of these draws thousands of samples and just looks at what comes out.
+ Bootstrapping | It works with any shape.
- The Sobel test | It acts as if a × b follows a normal curve.
- None, all tests need a normal curve | There is one that works without it.
- Bartlett's test | It belongs to factor analysis.

@11-multi ! The two mediators may overlap.
Q Quality → trust → loyalty: 0.12. Quality → joy → loyalty: 0.18. How big is the <b>total indirect</b> effect?
! You know each way through the middle. What does "total" mean?
+ 0.30 | Add all the ways: 0.12 + 0.18.
- 0.0216 | You multiplied the two. Each number is already a finished way, so add them.
- 0.06 | You took the difference. Add them.
- 0.18 | This is only the way through joy.
Q What is a <b>specific</b> indirect effect?
! "Specific" is the opposite of "all together".
+ The way through one mediator | For example only through trust.
- All ways through mediators together | This is the total indirect effect.
- The arrow from X to Y | This is the direct effect.
- The effect for one person | Effects are for the full sample.
Q You test trust alone and get 0.25. With joy in the model, trust gets only 0.10. Why?
! The answers of the people are the same. What does the second model know that the first one did not?
+ Trust took credit for the work of joy before | The two overlap.
- Trust is not a mediator any more in this model | It can still be one, just a smaller one.
- The program made a mistake | This is normal when mediators overlap.
- People trust less now | The answers did not change.
Q You have two mediators. Why is <b>one model</b> with both better than two models?
! Two people did a job together, but you ask only one of them. What will you hear?
+ You see what each one does next to the other | In two models, each can take credit for the other.
- One model is faster to draw | This is not the reason.
- Two models are not allowed | You may, but the result can be wrong.
- One model does not need any bootstrapping | You always need it for the test.
Q The way through trust is significant, the way through joy is not. Both are in one model. What do you say?
! Look at each way on its own. Which one is more than luck?
+ Trust carries the effect, joy does not | You look at each specific indirect effect.
- There is no mediation in this model at all | Trust is a mediator here.
- Both carry the effect | The way through joy is not significant.
- You must delete trust | It is the one that works.
Q "Service works because people feel safe, and also because they save time." How many mediators do you see?
! Look for the word "because" and count the reasons.
+ 2 | Feeling safe and saving time.
- 1 | There are two reasons.
- 0 | Both are ways of how service works.
- 3 | Service is X. It is not in the middle.
Q Specific indirect effects: trust 0.20, joy −0.20. The total indirect effect is 0. What is the best thing to report?
! What does the reader think when you only write "0"?
+ Both specific effects | The total hides that the two cancel out.
- Only the total: no effect | There are two effects. They just cancel out.
- Only trust, it is positive | The minus is important too.
- Nothing | The reader should know both.
Q What can go wrong when you add trust and joy together into <b>one</b> mediator?
! You mix two colours into one. What can you no longer say?
+ You cannot see which one carries the effect | They are two different ideas.
- The model has too many arrows after this step | It has fewer arrows.
- The people must answer again | You already have the answers.
- The effect becomes a moderator | Joining two things does not do this.
Q Which picture shows <b>two mediators</b>?
! A mediator stands between X and Y. Follow the arrows from X to Y in each picture.
+ X → M1 → Y and X → M2 → Y | Two ways from X to Y through the middle.
- X → Y and Z → Y | These are two predictors with no middle.
- M1 → X and M2 → X | These are two causes of X.
- X → Y, and Z points at this arrow | Z is a moderator.
Q You have 3 mediators next to each other. How many <b>specific</b> indirect effects are there?
! "Specific" means one way at a time. Count the ways.
+ 3 | One for each mediator.
- 1 | This is the number of total indirect effects.
- 6 | This is the number of arrows on these ways. Two arrows make one way.
- 0 | Each mediator makes one way.

@11-modmean ! What does the third thing do to the arrow?
Q The interaction "ads × age" has a significant path of <b>−0.15</b>. The effect of ads on buying is positive. What does it mean?
+ Ads work less well for older people | The effect gets weaker when age goes up.
- Older people buy 15% less | The number is about the <b>effect</b> of the ads.
- Ads make people older | Ads cannot change the age.
- Ads work better for older people than for young ones | The minus says that the effect gets weaker with age.
Q The effect of satisfaction is 0.40, the interaction is <b>+0.10</b>. How big is the effect for a customer one standard deviation <b>above</b> the average of the moderator?
! One standard deviation above average means: add the interaction one time.
+ 0.50 | 0.40 + 0.10.
- 0.30 | This is for one standard deviation <b>below</b>.
- 0.40 | This is for the average.
- 0.04 | You multiplied. Here you add.
Q What does a <b>moderator</b> do?
+ It makes an effect stronger or weaker | Like a volume button.
- It carries the effect from X to Y | This is a mediator.
- It is the final outcome | The outcome is Y.
- It removes the people who do not fit to the model | This is data cleaning.
Q What is an <b>interaction term</b>?
! A term is a part of a formula. Both things work together in it. How do you get one number from two?
+ X times the moderator | Its path shows how much the effect changes.
- X plus the moderator | You multiply the two.
- The arrow from X to Y | This is the simple effect.
- The arrow from the moderator to Y | This is the direct effect of the moderator.
Q The interaction path is 0.09 with <b>p = 0.38</b>. What do you say?
! Look at p first, as for every other path.
+ You found no moderation | The path is not significant. A small effect may still exist, but this data does not show it.
- The effect gets 9% stronger | It could be just luck.
- The moderator is a mediator | You did not test this.
- The effect gets weaker | It could be just luck.
Q "Free returns help more when people buy <b>clothes</b> than when they buy books." What is the kind of product?
+ A moderator | It changes how strong the effect is.
- A mediator | Free returns do not change what kind of product it is.
- The outcome | The outcome is what free returns help with.
- An indicator | An indicator is a survey question.
Q The interaction "price × income" is positive for the effect of price, and the effect of price itself is <b>−0.40</b>. What does this mean for rich people?
! The effect of price is minus. The interaction is plus. Is the minus bigger or smaller for rich people?
+ A high price hurts them less | −0.40 plus something moves towards 0.
- A high price hurts them more | For this the interaction would have to be negative.
- They like high prices most of all | You only know that the minus gets smaller.
- They have no income | High income is the moderator here.
Q Which picture shows a moderator?
! A mediator stands between two circles. Where does a moderator point to?
+ An arrow that points at another arrow | It changes the effect and not a construct.
- Three circles in a row | This is a chain with a mediator.
- A box that points at a circle | This is a formative question.
- Two arrows that start at the same circle | This construct has two outcomes.
Q Switching costs are a moderator with <b>+0.10</b>. The effect of satisfaction is 0.40. When is the effect <b>0.30</b>?
! One step up of the moderator adds 0.10. When do you lose 0.10?
+ When switching costs are one standard deviation below average | 0.40 − 0.10.
- When switching costs are average | Then it is 0.40.
- When switching costs are one standard deviation above average | Then it is 0.50.
- When satisfaction is 0 | The effect does not depend on the level of satisfaction here.
Q A hotel finds: breakfast matters much for families and little for business guests. What does the hotel learn from this <b>moderation</b>?
! For whom does breakfast matter? Where would you spend the money?
+ To put the money for breakfast into family hotels | The effect is not the same for all guests.
- That breakfast does not matter | It matters much for families.
- That families are the better customers | The result is about breakfast. It does not say who the better customer is.
- That breakfast carries the effect for all of the guests | This would be a mediator. Here the type of guest changes how strong the effect is.

@11-simpleeff ! The data is standardized. So the average of the moderator is 0.
Q Why is the path from X to Y true for an <b>average</b> moderator?
! Put the value of an average person into: simple effect + interaction × moderator.
+ The average is 0, and 0 times the interaction adds nothing | The data is standardized.
- Most people are average | This is not the reason. Look at the formula.
- The program deletes all the people who are far away from the average | Nobody is deleted.
- The moderator has no effect | It does. But at 0 its part disappears.
Q H1: satisfaction raises loyalty. H2: switching costs change this effect. Where do you test <b>H1</b>?
! H1 is about all customers. In which model does the path count for all of them?
+ In a model without switching costs | With the moderator in the model, the path is only the simple effect.
- In the same model that has the interaction in it | There the path counts only for customers with average switching costs.
- In the measurement model, before you look at the arrows | It checks the questions. It does not test effects between constructs.
- Nowhere, testing H2 is enough | H2 is another hypothesis. It is about how the effect changes.
Q Effect of ads 0.30, interaction with age −0.20. What is the effect of ads for a person of <b>average</b> age?
+ 0.30 | At the average the interaction adds nothing.
- 0.10 | This is for one standard deviation above average.
- 0.50 | This is for one standard deviation below average.
- −0.20 | This is the interaction and not the effect of ads.
Q Effect of ads 0.30, interaction with age −0.20. For which people is the effect <b>0.10</b>?
! How do you get from 0.30 to 0.10? One step up in age adds the interaction one time.
+ One standard deviation older than average | 0.30 − 0.20.
- Average age | Then it is 0.30.
- One standard deviation younger than average | Then it is 0.50.
- All people | With a moderator the effect is not the same for all.
Q "The effect of price is −0.35 for everybody." Your model has a significant moderator. What is wrong?
+ The effect is −0.35 only for an average moderator | For others it is stronger or weaker.
- The effect must be +0.35 for everybody | The sign is not the problem.
- Price has no effect | It has one. It just changes.
- Nothing | With a moderator the effect is not the same for everybody.
Q In standardized data, what does the moderator value <b>0</b> mean?
! To standardize, you take away the mean and divide by the standard deviation. What do you get for the mean itself?
+ An average person | The mean is 0.
- A person with no value | 0 is just the average.
- The lowest person | People below average have a minus.
- A missing answer | A missing answer is an empty cell.
Q In standardized data, what does the moderator value <b>−1</b> mean?
+ One standard deviation below average | The mean is 0 and the standard deviation is 1.
- One year younger | The unit is standard deviations and not years.
- A mistake in the data | A minus is normal here.
- Exactly the average of all people | The average is 0.
Q Simple effect 0.25, interaction 0.05. How do you <b>report</b> the 0.25?
+ "For customers with average switching costs, the effect is 0.25." | You say for whom it is true.
- "For all customers the effect is 0.25." | It is not the same for everybody.
- "The effect goes through switching costs with 0.25." | This would be a mediator.
- "Switching costs are 0.25." | 0.25 is the effect of satisfaction.
Q You take the moderator <b>out</b> of the model. What does the path from X to Y tell you then?
! The model no longer asks how high the moderator is. So for whom is the path now?
+ The effect over all people together | Now the model has only one effect for everybody.
- The effect for the highest moderator | The moderator is not in the model any more.
- Nothing | It is a normal path now.
- The interaction | It is not in the model any more.
Q Simple effect 0.40, interaction 0.10. How much is the effect at <b>two</b> standard deviations above average?
! Two steps up: how many times do you add the interaction?
+ 0.60 | 0.40 + 2 × 0.10.
- 0.50 | This is for one standard deviation above.
- 0.80 | You multiplied 0.40 by 2. Take 2 times the interaction.
- 0.42 | Two steps of 0.10 are 0.20.

@11-twostage ! It uses only the scores of the constructs.
Q What happens in <b>stage 1</b> of the two-stage approach?
! In stage 2 you multiply two numbers per person. Where must these numbers come from?
+ You run the model without the interaction and save the scores | One score per person and construct.
- You multiply the scores | This is stage 2.
- You collect new data | You use the data that you have.
- You draw the slope plot and look if the two lines are parallel | You do this at the end.
Q What happens in <b>stage 2</b> of the two-stage approach?
! In stage 1 you saved one score per person and construct. What can you build from them now?
+ You multiply the two scores and put the result in the model | This is the interaction term.
- You run the model without the interaction one more time | This is stage 1.
- You delete the moderator | You need it.
- You check the VIF of the people | People have no VIF.
Q Your moderator is a <b>formative</b> construct. Which approach works?
+ The two-stage approach | It needs only the scores.
- The product indicator approach | It does not work with formative constructs.
- None, a moderator must be reflective | One of the approaches works.
- The Kaiser approach | The Kaiser rule is for factor analysis.
Q Which two scores do you <b>multiply</b> for the moderator "switching costs" on "satisfaction → loyalty"?
! Which two things work together on loyalty? Loyalty itself is the outcome.
+ Satisfaction and switching costs | X times the moderator.
- Satisfaction and loyalty | Loyalty is the outcome. It does not go into the interaction.
- Loyalty and switching costs | Loyalty is the outcome. It does not go into the interaction.
- All three | Only X and the moderator.
Q Anna has satisfaction 1.5 and switching costs 2. What is her value on the <b>interaction term</b>?
! "Interaction" means that you multiply. What do you multiply?
+ 3 | 1.5 × 2.
- 3.5 | You added. You must multiply.
- 0.75 | You divided. You must multiply.
- −0.5 | You took the difference. You must multiply.
Q What is a <b>score</b> in the two-stage approach?
! Anna answered three questions on trust. How do you get only one number for her?
+ One number per person for a construct | It is made from the answers of this person.
- The grade of the model | A score belongs to a person and a construct.
- The number of questions of a construct | A score is made from the answers.
- The p-value of a path | This is not a score.
Q Why is it called <b>two-stage</b>?
! "Stage" means step. What must you have before you can multiply?
+ First you get the scores, then you use them for the interaction | Two steps one after the other.
- You need two surveys with the same people, one after the other | One is enough.
- You need two moderators | One is enough.
- The model must have two outcomes | One is enough.
Q The product indicator approach multiplies all questions of X with all questions of the moderator. 3 and 4 questions give how many products?
! Each of the 3 questions meets each of the 4 questions. How many pairs are there?
+ 12 | 3 × 4. This gets big fast. The two-stage approach needs only one.
- 7 | You added. Each question is multiplied with each other one.
- 1 | This is the two-stage approach.
- 24 | You counted every pair two times.
Q You have built the interaction term. What is the <b>next</b> look?
! It is an arrow like the others. What do you ask first about every arrow?
+ Is its path significant? | If not, you found no moderation.
- Is its AVE above 0.50? | You check AVE for reflective constructs.
- Is the direct arrow of the moderator significant? | It does not have to be. The moderation is in the path of the interaction.
- Is it above 0.708? | This is the limit for loadings.
Q Which advantage does the two-stage approach <b>not</b> have?
! Three of the sentences are true. Which one sounds too good?
+ It makes every moderation significant | No approach can do this. It only finds real effects more often.
- It works with formative constructs | It has this advantage. You had to find the one it does <b>not</b> have.
- It needs only the scores | It has this advantage. You had to find the one it does <b>not</b> have.
- It gives you one interaction term | It has this advantage. You had to find the one it does <b>not</b> have.

@11-slopes ! Slope = how steep a line is.
Q Look at the slope plot. What does it tell you?
! Slope = how steep a line is. Compare the two lines, and then read their names.
~ slopes .25,.33 .28,.85
+ Satisfaction matters more when switching costs are high | This line is steep. The other one is nearly flat.
- Satisfaction matters more when switching costs are low | You turned it around. The line for low switching costs is nearly flat.
- Satisfaction matters the same for all customers | Then the lines would be parallel.
- High switching costs make customers more satisfied | The plot does not show this. Both lines go from low to high satisfaction.
Q What do the two lines say about customers with <b>high</b> switching costs?
! Two things can be different: how high a line lies, and how steep it is. The effect of satisfaction is only in one of them.
~ slopes .1,.55 .65,.8
+ They are more loyal, but satisfaction matters less for them | Their line lies higher (more loyalty), but it is less steep (a weaker effect).
- They are more loyal, and satisfaction matters more for them | A higher line means more loyalty. The effect is how <b>steep</b> it is, and their line is less steep.
- They are more satisfied than the other customers | The plot does not show this. Both lines go from low to high satisfaction.
- They are less loyal than the other customers in this plot | Their line lies above the other one.
Q Look at the two lines. What is special about the effect of satisfaction here?
! Go from left to right on each line. What happens to loyalty?
~ slopes .2,.8 .7,.35
+ It is plus for one group and minus for the other | The moderator even changes the sign of the effect. The p-value and f² tell you if this is more than luck and how strong it is.
- It is the same for both groups, only the level is different | Then the lines would be parallel.
- It is zero, because the two lines cross in the middle | The lines may cross. Each group has its own clear effect.
- It is stronger for one group, but plus for both of them | One of the two lines goes down. That is a minus.
Q What do the two lines in a slope plot normally stand for?
! You draw one line for each of two groups of people. What makes the groups different?
+ A low and a high value of the moderator | So you can compare the two effects.
- Men and women, in every slope plot | It depends on the moderator.
- The direct effect and the indirect effect of X | This is mediation.
- Two different outcomes | There is one outcome.
Q What do switching costs do in this plot?
! Two things can be different: how steep a line is, and how high it lies. What is different here?
~ slopes .1,.4 .5,.8
+ They change the level of loyalty, but not the effect of satisfaction | The lines are parallel, but one lies higher. This is why you also draw the direct arrow of the moderator.
- They make the effect of satisfaction stronger, so there is a moderation | Both lines are equally steep, so the effect is the same.
- They do nothing at all | One line lies higher, so loyalty is higher for this group.
- They carry the effect of satisfaction | This would be a mediator. A slope plot does not show it.
Q Slopes of three plots. Which one shows the <b>strongest</b> moderation?
! Look at the gap between the two numbers in each pair.
+ 0.10 and 0.70 | The two effects are most different.
- 0.40 and 0.40 | Same slope: no moderation.
- 0.35 and 0.45 | A small difference.
- 0.60 and 0.70 | A small difference.
Q Both lines go up, with the slopes 0.50 and 0.50. Does X have an effect?
! There are two questions: is there an effect, and is it different? Parallel answers only one of them.
+ Yes, the same for both groups | There is an effect, but no moderation.
- No, parallel means no effect | Parallel means no <b>moderation</b>. A flat line means no effect.
- Yes, but only in one group | Both lines go up.
- No, both must be 1 | 0.50 is a strong effect.
Q What does this plot say about <b>satisfaction</b>?
! Go from left to right on each line. Does loyalty change?
~ slopes .3,.3 .7,.7
+ It has no effect in either group | Loyalty stays the same when satisfaction goes up.
- It has a strong effect in both groups | Then both lines would be steep.
- It matters only when switching costs are high | This line lies higher, but it does not go up. So there is no effect either.
- It is 0 for all of the customers | Satisfaction goes from low to high here. Only its effect is 0.
Q Why is a slope plot useful in a report?
! What is easier to understand for a reader: a picture, or "the interaction is 0.12"?
+ The reader sees at once how the effect changes | It is easier than a number for the interaction.
- It replaces the p-value of the interaction | You still need it.
- It shows the sample size | You do not see it there.
- It makes the effect stronger | A picture does not change the effect.
Q This is your slope plot, and the interaction has <b>p = 0.47</b>. What do you say?
! What decides if something is more than luck: your eyes or p?
~ slopes .15,.5 .3,.8
+ You found no moderation, the difference can be luck | Always check the p-value too. A small moderation may still exist, but this data does not show it.
- There is moderation, because I can see it in the plot | A small difference can be luck.
- The plot is wrong | It shows the numbers. They are just not significant.
- There is mediation | A slope plot does not show this.

@11-direct ! The moderator may also change the outcome by itself.
Q Your model has "satisfaction → loyalty" and the interaction, but <b>no arrow</b> from switching costs to loyalty. What is the problem?
+ The interaction may get credit for what switching costs do alone | So the result can be wrong.
- The model has a loop | A loop goes back to the start. There is none here.
- Loyalty is no outcome any more, so the model cannot be calculated | It still is.
- No problem | The moderator can also change loyalty by itself.
Q Which three arrows must point at the outcome Y in a moderation model?
+ X, the moderator and the interaction | All three can explain something.
- X, the mediator and the interaction | This model has a moderator. A mediator stands in the middle.
- Only the interaction | X and the moderator also need their arrows.
- X and Y | Y cannot point at itself.
Q How many arrows point at loyalty here: satisfaction, switching costs, satisfaction × switching costs?
! Count the things that stand in front of loyalty. The interaction counts too.
+ 3 | X, the moderator and the interaction.
- 1 | Then two would be missing.
- 2 | You forgot one, maybe the moderator itself.
- 0 | Then loyalty would not be explained.
Q High income makes ads work better, and rich people also buy more <b>anyway</b>. Which arrow shows the "anyway"?
+ Income → buying | This is the direct arrow of the moderator.
- Ads × income → buying | This shows that ads work better.
- Ads → buying | This is the effect of the ads.
- Buying → income | This arrow goes the wrong way.
Q The direct arrow from the moderator is <b>not</b> significant. Do you take it out?
! Without this arrow, the interaction can take credit for it. Does a high p change that?
+ No, it stays in the model | It keeps the interaction clean.
- Yes, always | Then its small part could go into the interaction.
- Yes, and the interaction too | You want to test the interaction.
- No, but turn it around | Then you may get a loop.
Q What does the direct arrow of the moderator tell you?
! There are two arrows: one points at another arrow, one points at the outcome. Which one is the direct one?
+ How the moderator changes the outcome by itself | For an average value of X.
- How the moderator changes the effect of X | This is the interaction.
- How X changes the moderator | This would be a mediator.
- How many people have a high moderator | An arrow does not count people.
Q A friend draws the moderator pointing <b>only</b> at the arrow X → Y. What do you add?
! In the model that you calculate, which things need an arrow to the outcome?
+ An arrow from the moderator to Y | The picture shows the idea, but the model needs both.
- An arrow from Y to X | This makes a loop.
- An arrow from X to the moderator | This would make it a mediator.
- Nothing | The direct arrow is missing.
Q "Culture makes brand names more important." You test this. What does the model <b>also</b> need?
! Imagine a product without any brand name. Can culture still change what people buy?
+ An arrow from culture to the outcome | Culture can also change buying by itself.
- An arrow from the brand name to culture | A brand name does not change culture.
- A second brand name | One is enough.
- Only people from one culture | Then you could not see any difference.
Q Without the direct arrow the interaction is 0.20. With it, the interaction is <b>0.04</b>. Which one do you believe?
! In the first model something is missing. What does the interaction take credit for?
+ 0.04 | Now the own effect of the moderator is no longer mixed in.
- 0.20, it is bigger | It had the own effect of the moderator in it.
- The average of both, 0.12 | One model is right and one is not complete.
- None | The complete model gives you a good answer.
Q Which rule fits a moderation model?
! The interaction is made of two things. Can you judge it if one of them is missing?
+ If X × M is in the model, X and M must be there too | Otherwise the product takes over their work.
- If X × M is in the model, X and M must go out | It is the other way round.
- X × M replaces Y | Y is the outcome.
- X × M is only drawn, never calculated | You calculate it in stage 2.

@11-which
* A new shop design makes people stay longer, and people who stay longer buy more. Time in the shop is … | 0 | Time stands in the middle and carries the effect. | A moderator would only make the effect stronger or weaker. Here the design changes the time, and the time changes the buying.
* Free delivery works better for people who live far from a shop. Distance is … | 1 | Distance makes the effect of free delivery stronger or weaker. | A mediator stands in the middle: free delivery would have to change where people live. It does not.
* A good boss makes workers feel safe, and workers who feel safe stay longer. Feeling safe is … | 0 | It stands in the middle and carries the effect. | A moderator would only change how strong the effect is. Here the boss changes the feeling, and the feeling changes the staying.
* A sale helps more in winter than in summer. The season is … | 1 | The season makes the effect of the sale stronger or weaker. | A mediator stands in the middle: the sale would have to change the season. It cannot.
* Sport gives people better sleep, and good sleep makes them happy. Sleep is … | 0 | Sleep stands in the middle and carries the effect. | A moderator would only change how strong the effect is. Here sport changes sleep, and sleep changes happiness.
* A brand on social media wins more fans among people who are often online. Time online is … | 1 | It makes the effect of the brand's posts stronger or weaker. | A mediator stands in the middle. Here time online only tells you for whom the posts work better.
* Clear prices make people feel treated fairly, and this feeling makes them come back. The feeling is … | 0 | The feeling stands in the middle and carries the effect. | A moderator would only change how strong the effect is. Here the prices make the feeling, and the feeling makes them come back.
* A long guarantee matters more for expensive products. The price level is … | 1 | It makes the effect of the guarantee stronger or weaker. | A mediator stands in the middle: the guarantee would have to change the price level. This is not what the sentence says.
* Language courses help more when a firm sells to many countries. The number of countries is … | 1 | It makes the effect of the courses stronger or weaker. | A mediator stands in the middle. Here the number of countries only tells you when the courses help more.
* An easy app saves time, and people who save time give better reviews. Saved time is … | 0 | Saved time stands in the middle and carries the effect. | A moderator would only change how strong the effect is. Here the app saves time, and this makes the reviews better.
`;
