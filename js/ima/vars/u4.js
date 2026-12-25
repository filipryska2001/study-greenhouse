// Other versions of the questions in unit 4. How to write them: see parse() in ../variations.js
export default String.raw`
%A Type I error = A Type I error is a false alarm: you say there is an effect, but there is none. Check what is true here and what the study says.
%A Type II error = A Type II error is a miss: there is an effect, but you do not find it. Check what is true here and what the study says.
%A right decision = For a right decision, the result of the study must fit the truth. Compare the two here.
%Non-response bias = Non-response bias is about people who do not answer the survey. Here the question is if the conclusion fits the truth.

@4-h0 ! Null means nothing: no difference, no effect.
Q You test if a new website brings more orders than the old one. What is the null hypothesis?
+ Both websites bring the same number of orders | The null hypothesis says "nothing going on".
- The new website brings more orders | This is what you hope to show. It is the alternative hypothesis (H1).
- The two websites bring different numbers of orders | This says that there is a difference. That is H1.
- The old website is too slow | This is a guess about the reason. H0 is about the thing you test: is there a difference?
Q You test if age is linked to spending. What does H0 say?
+ There is no link between age and spending | No link = nothing going on.
- Older people spend more | This is a link with a direction. That is H1.
- Age and spending are linked | This says that there is an effect. That is H1.
- Age cannot be asked in a survey | It can. H0 is about the link that you test.
Q Which sentence is an <b>alternative</b> hypothesis (H1)?
! Careful: here you look for the other one. It is the sentence that says "there is something".
+ Members and non-members differ in loyalty | It says that there is a difference. This is normally what you hope to show.
- Members and non-members have the same loyalty | "The same" is the null hypothesis.
- There is no effect of being a member | "No effect" is the null hypothesis.
- Being a member changes nothing | "Changes nothing" is the null hypothesis.
Q A test starts like a court: "innocent until shown guilty". What is "innocent" in a test?
+ H0, so "no effect" | You act as if H0 is true, until the data speaks clearly against it.
- H1, so "there is an effect" | H1 is like "guilty". You need strong data before you believe it.
- The p-value | The p-value is like the evidence that you look at.
- The sample | The sample gives you the evidence. It is not one of the two statements.
Q What does it mean to <b>reject H0</b>?
! What does H0 say? And what do you think of this sentence after the test?
+ You no longer believe that nothing is going on | Your data would be very strange if H0 were true.
- You have proven that H1 is true for all time | A test never proves anything for all time. It only makes H0 hard to believe.
- You throw away your data | The data stays. You only stop believing in H0.
- You stop the study without a result | Rejecting H0 <b>is</b> a result.
Q A hotel gives half of its guests a free drink and compares the ratings. What is H0?
+ The drink does not change the ratings | No effect = the null hypothesis.
- The drink makes the ratings better | This is an effect with a direction. That is H1.
- The drink changes the ratings | This is an effect. That is H1.
- The guests like free drinks | Maybe, but the test is about the ratings.
Q H1 is: "Germans and Poles spend different amounts on travel." What is the H0 for it?
+ Germans and Poles spend the same on travel | H0 is the "no difference" version of H1.
- Germans spend more on travel than Poles do | This is still a difference.
- Poles spend more than Germans | This is still a difference.
- Nobody spends money on travel | H0 is not about zero money. It is about zero difference.
Q Why do you start with H0 and not with the thing you hope for?
! The p-value needs a starting point. What do you pretend at first, and what do you then look at?
+ So that you ask how strange the data would be if nothing was going on | Then you do not believe in an effect too fast.
- Because H0 is always true, and H1 is only a wish that you cannot test | It is not always true. You often reject it.
- Because H1 cannot be written down | You write down both. But the test starts from H0.
- Because it makes the sample smaller | It does not change the sample.
Q The word <b>effect</b> in a test means …
! H0 says "no effect". So what would an effect be?
+ a difference or a link that is really there | For example, two groups differ, or two things move together.
- the size of the sample that you need for the test | This is n, the number of people.
- the limit of 0.05 | This is the significance level.
- a mistake in the data | A mistake is not an effect. You repair it before you test.
Q Four countries are compared on trust. What is H0?
+ All four have the same mean | Also with more groups, H0 says "no difference".
- All four have different means | This would be a difference. It belongs to H1.
- One country is higher than the rest | This is a difference. It belongs to H1.
- Two are the same and two are not | This is a difference. It belongs to H1.

@4-pmean ! p looks at a world where H0 is true. What does it count there?
Q What does p = 0.01 tell you?
+ If nothing is going on, a result like this is rare: 1% of samples | So you do not believe that nothing is going on.
- The chance that H0 is true is 1% | p starts from the idea that H0 <b>is</b> true. It cannot also be the chance for it.
- The effect is very small: it is as small as 1% of the full scale | p does not tell you the size of the effect.
- 1% of the people changed their mind | p is not a share of people.
Q What does p = 0.40 tell you?
! Is 0.40 small or big? How often would luck alone give a result like this?
+ If nothing is going on, a result like this is quite normal | It comes up in 40% of samples. So it can easily be luck.
- The chance that your hypothesis is right is 40% | p says nothing about how likely your own hypothesis is.
- 40% of the difference is real | p does not cut the difference into parts.
- H0 is proven | A big p never proves H0. Maybe the sample was too small.
Q Which sentence about the p-value is <b>right</b>?
! What do you pretend at the start: that there is an effect, or that there is none?
+ It starts from the idea that H0 is true | Then it asks how often you would get a result like yours or stronger.
- It starts from the idea that H1 is true | It is the other way round. You act as if nothing is going on.
- It is the chance that you made a typing mistake | p has nothing to do with typing.
- It tells you how important the effect is | For this you look at the size of the effect.
Q Your friend says: "p = 0.04, so H0 is true with a chance of 4%." What is the right correction?
+ p is about the data, if H0 is true | It says how often data like this comes up. It does not say how likely H0 is.
- It must be 96% | p does not give you the chance for H0, and not 1 minus it either.
- It must be 5% | 5% is the limit that you chose. p is still not the chance for H0.
- p is about the size of the effect | p does not tell you the size. It tells you how rare such data is, if H0 is true.
Q Study A has p = 0.001, study B has p = 0.04. What can you say?
! A smaller p means that the data fits less well with "nothing is going on". It says nothing about size.
+ The data of A speaks more strongly against H0 | Such a result would be even rarer if nothing was going on.
- The effect in study A is bigger than in study B | You cannot see this. A may just have many more people.
- H0 is more likely in A | It is the opposite: the data of A speaks more against H0.
- Study B has no result | 0.04 is below 0.05, so B is significant too.
Q You throw a coin and get 10 heads in a row. How does the p-value way of thinking go?
+ With a fair coin this would be very rare, so I doubt the coin | "Fair coin" is H0. The data would be strange, so you reject it.
- The coin is fair with a chance of 50%, so 10 heads mean nothing | 50% is the chance for one throw. The question is how rare 10 in a row is.
- The next throw must be tails | A coin does not remember. And this is not what p asks.
- 10 throws prove nothing at all | They do not prove it for all time. But 10 in a row is very rare with a fair coin.
Q What does a p-value <b>not</b> tell you?
! You can have a tiny p for a tiny gap when the sample is huge. So what can you not read from p?
+ How big the difference is | For the size you look at the two means.
- How rare your data is, if H0 is true | This is exactly what p tells you. You had to find what it does <b>not</b> tell.
- If the result is significant at the 5% level | You compare p with 0.05. So p does tell you this.
- Which of two results speaks more strongly against H0 | The smaller p speaks more strongly against H0. So p does tell you this.
Q p = 0.02 means: in 100 studies where <b>nothing</b> is going on, how many would show a result this strong or stronger?
+ About 2 | 0.02 = 2 of 100. That is rare, so you doubt that nothing is going on.
- About 98 | These would show a weaker result.
- About 20 | 20 of 100 would be p = 0.20.
- None | Luck can always give a strong result now and then. That is why p is never 0.
Q When is a p-value called <b>small</b> in this course?
! Think of the usual level in a test.
+ Below 0.05 | This is the normal significance level.
- Below 0.50 | 0.49 would mean that every second study shows this by luck. That is not rare.
- Below 1 | Every p-value is below 1.
- Above 0.95 | This is a very big p. The data fits well with "nothing going on".
Q A big p-value (0.60) can have two reasons. Which two?
! Think of the sentence "I did not see it". Why can that happen?
+ There is no effect, or the sample is too small to see it | That is why a big p does not prove H0.
- The effect is huge, or the sample is huge | Both would make p small and not big.
- H0 is proven, or H1 is proven | A test does not prove one of them.
- The scale is nominal, or the mean is missing for some people | Then you could not do this test at all.

@4-ci ! Look for zero. Is it inside the range?
Q The 95% confidence interval of a difference is [0.2; 0.9]. What do you say?
+ Significant, zero is not inside | "No difference" is not one of the likely values.
- Not significant, zero is inside | The range starts at 0.2. Zero is outside.
- Not significant, the range is above zero | Above zero is fine. It means that zero is not inside, so it is significant.
- You cannot say this without p | For a normal t-test you can. If zero is outside of the 95% interval, p is below 0.05.
Q The interval is [−0.6; −0.1]. Is the effect significant at 5%?
+ Yes, zero is not inside | Both ends are below zero. The effect is negative and real.
- No, both numbers are negative | A minus only shows the direction. Zero is not inside, so it is significant.
- No, zero is inside | From −0.6 to −0.1 you never pass zero.
- Yes, because zero is inside | It is significant, but the reason is that zero is <b>not</b> inside.
Q Which 95% interval says "this can still be nothing"?
+ [−0.05; 0.40] | It starts below zero and ends above it. So zero is inside.
- [0.05; 0.40] | It starts above zero. So "nothing" is not a likely value.
- [−0.40; −0.05] | Both ends are below zero. So "nothing" is not a likely value.
- [0.40; 0.95] | It is far above zero. So "nothing" is not a likely value.
Q What does a 95% confidence interval show?
! Your sample gives one number, but the true number may be a bit lower or higher.
+ A range of likely values for the true result | Your sample gives one number. The interval shows how far the truth can be from it.
- The answers of 95% of the people | It is not about single people. It is about the true result, for example the true difference.
- The chance that H0 is true | It does not give you a chance for H0.
- The lowest and the highest answer in the data | This is about the range of the data.
Q Two studies: A has the interval [0.10; 0.90], B has [0.45; 0.55]. Which one is more exact?
! Think of a weather report: "between 10 and 30 degrees" or "between 19 and 21 degrees". Which one tells you more?
+ B, its range is much smaller | In B you know the true value quite well. B probably had more people.
- A, its range is bigger | A big range means that you are less sure.
- Both, the middle is 0.50 | The middle is the same, but A leaves much more room.
- None, both have no zero | Both are significant. But one of them is more exact.
Q The interval for the effect of price is [−0.02; 0.30]. The boss says: "It is surely positive." What do you say?
+ Not surely, zero and small minus values are also possible | Zero is inside the range, so the effect is not significant.
- Right, 0.30 is positive | The upper end is positive, but the range starts below zero.
- Wrong, it is surely negative | Most of the range is above zero. You just cannot be sure.
- Right, the middle of the interval is well above zero | The middle is 0.14. But the range still holds zero.
Q p = 0.03 for a difference. What do you expect for the 95% interval?
! Is this result significant at 5%? What does that say about zero?
+ Zero is not inside | p below 0.05 and "no zero in the 95% interval" say the same thing.
- Zero is inside | Then p would be above 0.05.
- It goes from 0 to 0.03 | p is not an end of the interval.
- Its middle is exactly 0 | Then zero would be inside, and p would be above 0.05.
Q What makes a confidence interval <b>smaller</b>?
! The interval is small when you know the true value well. What helps you to know it well?
+ More people in the sample | Less noise means that you know the true value better.
- Fewer people in the sample | Then there is more noise, and the range gets bigger.
- A longer survey | More questions do not make this one result more exact.
- A bigger effect | The effect moves the range up or down. It does not make it smaller.
Q You write [0.12; 0.48]. What is the best sentence for a manager?
! Is zero inside? If not, what can you say, and between which numbers?
+ The effect is probably between 0.12 and 0.48, so it is there | Zero is not inside. And the manager sees how big it can be.
- The effect is exactly 0.48 | This is only the upper end of the range.
- There may be no effect | Zero is not inside, so "no effect" is not a likely value.
- Between 12% and 48% of all our customers like it | The numbers are about the effect and not about a share of customers.
Q For a <b>difference</b> between two groups, why do you look for zero in the interval?
! Two groups have the same mean. What do you get when you subtract one from the other?
+ Zero would mean "no difference" | If zero is a likely value, you cannot say that the groups differ.
- Zero would mean "no people" | The interval is about the difference and not about the number of people.
- Zero is always the lower end | The lower end can be any number.
- Zero would mean "very different" | Very different groups have a difference far away from zero.

@4-type1 ! Is it a false alarm or a missed effect?
Q A test says that a new drug helps. In truth it does nothing. Which error is this?
+ A Type I error | A false alarm: you see an effect that is not there.
- A Type II error |
- A right decision |
- Non-response bias |
Q The smoke alarm rings, but nothing burns. Which error is this like?
+ A Type I error | A false alarm.
- A Type II error | This would be a fire without an alarm.
- A right decision | It would be right if the alarm rang and something burned.
- A too small sample | A small sample can lead to errors. But here the question is which kind of error this is.
Q What is the normal <b>risk</b> of a Type I error, if you use the usual level?
! It is the same number as the usual level of a test.
+ 5% | This is alpha, the level that you choose.
- 80% | This is the usual goal for power, the chance to find a real effect.
- 95% | This is the usual size of a confidence interval.
- 0% | There is always a small risk of a false alarm.
Q How can you make a false alarm <b>less</b> likely?
! The level decides how easily the alarm rings.
+ Use a stricter level, like 1% | Then you need stronger data before you say "there is an effect".
- Use a softer level, like 10% | Then false alarms get more likely.
- Test the same thing again and again until it works | Then you will find a false alarm sooner or later.
- Ask fewer people | This does not make alpha smaller. And you miss more real effects.
Q A mail filter puts a good e-mail in the spam box. "Spam" is the alarm. Which error is this?
+ A Type I error | The alarm says "spam", but there is none.
- A Type II error | This would be spam that comes through.
- A right decision |
- Both errors at the same time | One decision can only be one kind of error.
Q In a study, H0 is <b>true</b>, but you reject it. What did you do?
+ A Type I error | You rejected something that was true. That is a false alarm.
- A Type II error |
- A right decision |
- Nothing, this cannot happen | It can. With a 5% level it happens in 5 of 100 studies where H0 is true.
Q A firm tests 20 ads that all do nothing, each at the 5% level. How many will give a significant result, only by luck?
! At the 5% level, luck gives an alarm in 5 of 100 tests. How many is that for 20 tests?
+ About 1 | 5% of 20 is 1. That is a false alarm.
- About 10 | This would be 50%. The level is 5%.
- All 20 | They do nothing. Only luck can make a result significant.
- Surely none | Luck can fool you. With 20 tests you expect about one false alarm.
Q Why is a Type I error a problem for a manager?
! The study says "it works", but it does not. What will the manager do now?
+ The firm pays for something that does not work | The study said "it works", but it was a false alarm.
- The firm misses something that works | This would be a Type II error.
- The firm asks too many people | The error is in the conclusion and not in the number of people.
- The firm has no hypothesis | There was one. The test gave a false alarm.
Q Which story is a Type I error?
+ "Training helps!" says the study. In truth it does not | An effect is seen that is not there.
- "Training does not help," says the study. In truth it does | The effect is missed. That is Type II.
- "Training helps!" says the study, and it does | This is a right decision.
- "Training does not help," says the study, and it does not | This is a right decision.
Q What is the name for the risk of a <b>false alarm</b>?
! It is also the name of the level that you choose, for example 5%.
+ Alpha | It is the level that you choose, normally 5%.
- Beta | Beta is the risk of missing a real effect.
- Power | Power is the chance to find a real effect. It is something good.
- n | This is the number of people.

@4-type2 ! What is true, and what does the study say?
Q A new lamp really uses less electricity. A study with 12 homes finds "no effect". What is this?
+ A Type II error | The effect is there, but the small study missed it.
- A Type I error |
- A right decision |
- Non-response bias |
Q A house burns, but the smoke alarm is quiet. Which error is this like?
+ A Type II error | Something is there, but you do not see it.
- A Type I error | This would be an alarm without a fire.
- A right decision |
- No error, there was no alarm | There should have been an alarm, because the house burns.
Q In a study, H0 is <b>false</b>, but you do not reject it. What did you do?
+ A Type II error | There is an effect, and you missed it.
- A Type I error |
- A right decision |
- You proved H0 | You can never prove H0. And here it is even false.
Q What is the name for the risk to <b>miss</b> a real effect?
! It is a Greek letter. The other one belongs to the false alarm.
+ Beta | Power is 1 − beta. So a small beta means a lot of power.
- Alpha | Alpha is the risk of a false alarm.
- The p-value | p is calculated from your data. It is not the name of this risk.
- The standard error | It shows how much a result jumps around by luck.
Q How can you make a Type II error <b>less</b> likely?
! You look for something small in a dark room. What gives you more light?
+ Ask more people | Less noise makes a real effect easier to see.
- Ask fewer people | More noise hides the effect even better.
- Use a stricter level, like 1% | Then you need stronger data, and you miss real effects more often.
- Report p with more decimals | This does not change what the data can show.
Q A doctor's test says "healthy", but the person is ill. "Ill" is the effect. Which error is this?
+ A Type II error | The illness is there, and the test missed it.
- A Type I error | This would be "ill" for a healthy person.
- A right decision |
- Both errors at the same time | One result can only be one kind of error.
Q Why is a Type II error a problem for a firm?
! The idea works, but the study says "no effect". What will the firm do now?
+ It drops a good idea | The idea works, but the study did not see it.
- It pays for a bad idea | This is what happens after a Type I error.
- It believes in an effect that is not there | This is a false alarm, a Type I error.
- It has too much power | Too little power is the problem. That is why the effect was missed.
Q Beta is 20%. How often do you <b>find</b> an effect that is really there?
! You miss it in 20 of 100 studies. What happens in the others?
+ In 80% of studies | Power = 1 − beta = 1 − 0.20 = 0.80.
- In 20% of studies | This is how often you miss it.
- In 5% of studies | 5% is the usual level alpha, the risk of a false alarm.
- In 100% of studies | Then beta would be 0. You always have some risk to miss it.
Q Which story is a Type II error?
+ "Music changes nothing," says the study. In truth it does | The effect is there and was missed.
- "Music makes people buy," says the study. In truth it does not | This is a false alarm. That is Type I.
- "Music makes people buy," says the study, and it does | This is a right decision.
- "Music changes nothing," says the study, and it does not | This is a right decision.
Q A very small study finds p = 0.30 for a new price. Which sentence is best?
! A small study can miss a real effect. Which sentence keeps this door open?
+ We found no effect, but the study may be too small to see it | A big p in a small study can be a Type II error.
- The price has no effect, and this small study has proven it | A big p never proves that there is no effect.
- The price has a strong effect | p = 0.30 does not show an effect.
- This is surely a false alarm | For a false alarm, the study must say that there <b>is</b> an effect.

@4-power ! Power is a good thing. You want a lot of it.
Q A study has 80% power. What does this mean?
! Think of 10 studies of the same real effect. In how many do you see it?
+ If the effect is real, you find it in 8 of 10 studies | Power is the chance to find an effect that is there.
- 80% of the people have answered | This is the response rate.
- The effect is real with a chance of 80% | Power starts from the idea that the effect <b>is</b> there. Then it says how often you find it.
- p must be below 0.80 before you can call an effect real | p must be below 0.05. Power is another number.
Q Power = 1 − beta. Beta is 0.10. How much power do you have?
! Put 0.10 into the formula and calculate.
+ 0.90 | 1 − 0.10 = 0.90. You find a real effect in 9 of 10 studies.
- 0.10 | This is beta, the risk to miss the effect.
- 1.10 | You added. Power is a chance, so it is never above 1.
- 0.05 | This is the usual level alpha.
Q Study A has 40% power, study B has 85%. Both look for the same real effect. What is true?
+ A will probably miss it | With 40% power, you miss a real effect in 6 of 10 studies.
- B will probably miss it | B finds it in 85 of 100 studies.
- Both find it for sure | No study has 100% power.
- A is stricter, so it is better | Low power does not mean strict. It means that you see little.
Q Which thing in daily life is most like <b>power</b>?
! The effect is there. What decides if you can see it?
+ How good your glasses are | With good glasses you see small things that are really there.
- How often you see ghosts | Seeing something that is not there is a false alarm (alpha).
- How many friends you have | This would be like the number of people, not like the chance to see something.
- How big a house is | This would be like the size of the effect.
Q What is the <b>usual goal</b> for power?
! You want to find a real effect most of the time, but not at any price.
+ 80% | Then the risk to miss a real effect (beta) is 20%.
- 5% | This is the usual level alpha. With 5% power you would miss nearly everything.
- 20% | This is the usual beta, the risk to miss a real effect.
- 50% | Then finding a real effect would be like tossing a coin.
Q You have very <b>low</b> power and find nothing. What do you know?
! Think of bad glasses. You see nothing. Does this mean that there is nothing?
+ Very little, the effect may still be there | Your study could hardly see it.
- There is surely no effect in the population | You would probably have missed it, even if it was there.
- There is surely an effect | You found nothing. So you cannot say this either.
- Your level was 80% | 80% is the usual goal for power, and yours was low.
Q Which error gets less likely when power goes up?
! With more power you see more of the effects that are really there.
+ Type II, missing a real effect | More power means that you find real effects more often.
- Type I, a false alarm | Its risk is alpha. You choose it yourself, and power does not change it.
- Both in the same way | Power is only about effects that are really there.
- None of the two | Power is 1 minus the risk of one of these errors.
Q When should you think about power?
! When can you still change the number of people?
+ Before you collect the data | Then you can still decide to ask more people.
- After you have written the report | Then you cannot ask more people any more.
- Only when p is below 0.05 | A weak study also finds something now and then, by luck. So a small p does not show that you had enough power. Plan it before.
- Never, the program does it | The program cannot ask more people for you.
Q Power is a <b>chance</b>. A chance for what?
! Which of the two errors gets smaller when you have more power?
+ To get a significant result when there is a real effect | So high power is good.
- To get a significant result when there is no effect | This is alpha, the risk of a false alarm.
- To get people to answer | This is about the response rate.
- To get a big effect | How big the effect is does not depend on your study.
Q Effect size, sample size, power. Which one tells you <b>how good your study is at seeing</b> an effect?
! One is about how big the thing is, one is about how many people you ask. What is left?
+ Power | It joins the other two: big effects and many people give more power.
- Effect size | This says how big the effect is.
- Sample size | This says how many people you asked. It helps power, but it is not the same.
- None of them | One of them is made for exactly this.

@4-morepower ! What makes the noise smaller, or the effect easier to see?
Q You plan 60 people and have only 45% power. What helps most?
+ Plan 200 people | More people mean less noise. So a real effect is easier to see.
- Plan 30 people | Then you have even less power.
- Use a 1% level | A stricter level makes it harder to find an effect.
- Look for a smaller effect | A small effect is harder to see, so you have even less power.
Q What happens to power when you go from a 5% to a 1% level?
! A stricter limit is harder to pass. Is it now easier or harder to find a real effect?
+ It goes down | You need stronger data now. So you miss real effects more often.
- It goes up | A stricter rule makes it harder to say "there is an effect".
- It stays the same | The level is one of the things that power depends on.
- It becomes 1% | The level is the risk of a false alarm. Power is another number.
Q For which effect do you have the <b>most</b> power, with the same 100 people?
+ A very big effect | A big effect is easy to see, also with some noise.
- A very small effect | Small effects hide in the noise. You need many people for them.
- An effect of zero | There is nothing to find.
- It is the same for all | The size of the effect matters a lot.
Q Which list has <b>only</b> things that give more power?
+ More people, a bigger effect, a less strict level | All three make it easier to see a real effect.
- Fewer people, a bigger effect, a stricter level | Only the bigger effect is right. The other two take power away.
- Fewer people, a smaller effect, a less strict level | Only the last one gives more power.
- More people, a smaller effect, a stricter level | Only the first one gives more power.
Q Why do more people give more power?
+ The standard error gets smaller | The result jumps around less by luck. So a real effect stands out.
- The effect gets bigger | The effect in the population stays the same. You only see it better.
- The level gets softer | The level stays where you set it.
- The people get more alike | They stay as different as before. Only the result of the sample gets more exact.
Q A friend wants more power and says: "I will just use a 10% level." What is the price for this?
! A softer level makes the alarm ring more easily. Also when there is no fire?
+ More false alarms | You find more real effects, but you also believe in more effects that are not there.
- Fewer false alarms | A softer rule lets more false alarms through.
- A smaller sample | The level does not change the number of people.
- Nothing, it is free | A softer level always means a higher risk of a false alarm.
Q You look for a very <b>small</b> effect. What does this mean for your plan?
! Think of something very small that you want to see. What do you need?
+ You need many people | Small effects are hard to see. So you must make the noise small.
- You need few people | Then the small effect gets lost in the noise.
- You need a stricter level | This makes it even harder to see.
- You need no test | Without a test you cannot tell it from luck.
Q Which change does <b>not</b> give you more power?
! Three of these change the data or the rule. Which one changes neither?
+ Sending the same results to more managers | This only changes who reads the report. The data stays the same.
- Asking 500 and not 200 people | This gives more power. You had to find the one that does <b>not</b>.
- Using a 10% and not a 5% level | This gives more power, with more false alarms as the price. You had to find the one that does <b>not</b>.
- Testing a much stronger version of the ad | This makes the effect bigger, so it gives more power. You had to find the one that does <b>not</b>.
Q Two studies look for the same effect at the same level. A has 80 people, B has 800. Which sentence is right?
+ B has more power | Ten times more people means much less noise.
- A has more power | Fewer people mean more noise.
- Both have the same power | The number of people makes a big difference.
- Power has nothing to do with people | The number of people is the main thing you can change.
Q It is hard to hear a friend in a loud room. What is "asking more people" like?
! The voice of your friend is the effect. What disturbs you?
+ Turning down the noise in the room | The voice (the effect) stays the same, but now you can hear it.
- Making the room louder | This would hide the voice even more.
- Listening to another friend | This would be another effect, and not a clearer view of the same one.
- Asking the friend to be quiet | This would be a smaller effect.

@4-big ! Ask two questions: is it real, and is it big?
Q 80,000 app users: version A gives 4.21 stars, version B 4.23. p = 0.001. What is the best conclusion?
+ It is real, but too small to matter | 0.02 stars will not change what users do.
- Version B is much better than A | The gap is only 0.02 stars. A small p does not mean a big gap.
- It is only luck, so nobody should use this | p = 0.001 says that luck is not a good explanation.
- The test is broken | The test is fine. With so many people it sees tiny gaps.
Q 30 people tested a new chair. The gap in comfort is 1.4 of 7 points, p = 0.09. What is the best conclusion?
+ It could be big, but it is not shown yet | The gap looks big, but with so few people it can still be luck. Ask more people.
- It is proven to be useless | A p above 0.05 proves nothing. And the gap is quite big.
- It is real and big | p is above 0.05, so you cannot say yet that it is real.
- It is real but tiny, so forget about it | It is not shown to be real, and 1.4 of 7 points is not tiny.
Q Which number tells you if an effect is <b>big enough</b> to matter?
! One number is about luck. Which one is about how much?
+ The effect size | For example the gap between the two means.
- The p-value | It tells you if the effect is likely to be real, but not how big it is.
- The number of people | It tells you how much data you have.
- The significance level | This is the rule that you choose before.
Q With a <b>very big</b> sample, what happens to tiny differences?
! With 50,000 people there is almost no noise. What can you see then?
+ They can become significant | There is so little noise that the test sees even tiny gaps.
- They become bigger than before | The gap stays tiny. Only the p-value gets small.
- They go away | They stay as they are.
- They are never significant | It is the other way round. In a small sample they are hard to see.
Q A shop finds that blue bags sell 0.1% better than red ones, p < 0.001. Changing all bags costs a lot. What is the best advice?
+ Do not change, the gain is tiny | It is real, but it is not worth the money.
- Change at once, p is very small | A small p says that it is real. It does not say that it is worth it.
- Test again, it must be luck | p < 0.001 makes luck a bad explanation.
- Ask fewer people, so that p gets bigger | You would only hide a real result. The size of the gap counts here.
Q What does "significant" mean in statistics?
! In daily life the word means "important". In a test it answers another question. Which one?
+ Probably not just luck | It does not mean "important" or "big".
- Very important | In daily language yes, but not in statistics. A tiny effect can be significant.
- Very big | The size is another question.
- Proven for all time | A test never proves anything for all time.
Q Two results: A has a gap of 0.9 points and p = 0.01. B has a gap of 0.04 points and p = 0.0001. Which one matters more to a manager?
+ A, it is real and big | Both are real, but only A is big enough to feel.
- B, its p is much smaller | A smaller p does not mean a bigger effect. 0.04 points is almost nothing.
- Both the same | Both are significant, but the gaps are very different.
- None, both are luck | Both p-values are far below 0.05.
Q Why should you always write the <b>size</b> next to the p-value?
! The p-value answers "is it real?". What else does a manager want to know?
+ Readers need to know if the effect matters | "p < 0.001" alone can hide a gap that is almost nothing.
- The p-value is always wrong | It is not wrong. It just answers only one of two questions.
- The size makes p smaller | Writing it down does not change p.
- A report must have as many numbers as it can | It is not about how many. These two numbers answer two different questions.
Q 400,000 guests: women give 8.31, men 8.30, p = 0.02. A newspaper writes: "Women love hotels more!" What is wrong?
+ The gap of 0.01 is almost nothing | It may be real, but nobody would feel it.
- The p-value is too high for this claim | 0.02 is below 0.05. It is significant.
- Men gave a higher number | 8.30 is lower than 8.31. But the gap is almost nothing.
- There were too few guests | 400,000 is very many. That is why such a tiny gap is significant.
Q You find a tiny but significant effect. What do you write?
+ "The effect is real but very small" | This is honest and tells the reader both things.
- "The effect is very strong" | Significant does not mean strong.
- "There is no effect" | It is significant, so there probably is one. It is just small.
- "The result is not useful, so we leave it out" | You must report what you found. "Small" is also a finding.

@4-anova ! H0 of ANOVA: all groups have the same mean. What does a small p tell you, and what not?
Q You compare three hotels and get p = 0.002 in the ANOVA. What do you know?
+ Not all three hotels are the same | At least one is different. You do not know which one yet.
- The first hotel is the best | ANOVA does not name the best one. Look at the means and do a post hoc test.
- All three hotels are different from each other | Maybe only one is different. ANOVA cannot tell you.
- All three hotels are the same | This is H0, and p = 0.002 speaks against it.
Q You compare five shops, p = 0.62. What do you know?
! Is 0.62 small? And if you do not find a difference, have you proven that there is none?
+ There is no sign that the shops differ | p is above 0.05, so you do not reject H0.
- At least one shop is different | For this p must be below 0.05.
- All five shops are different | For this p must be below 0.05, and even then you do not know which ones differ.
- The shops are proven to be the same | A big p never proves H0.
Q The ANOVA is significant. You want to know <b>which</b> countries differ. What do you do?
! ANOVA only says that something is different somewhere. What finds the place?
+ A post hoc test | It compares the countries two by two.
- Another ANOVA with the same data | You get the same result again.
- A scale check | The scale is not the question. You want to know which countries differ.
- Nothing, ANOVA already told you | ANOVA only says that not all are the same.
Q What is the H0 of an ANOVA with four age groups?
! H0 always says "nothing is going on". What is that for four means?
+ All four groups have the same mean | "Nothing going on" for more than two groups.
- All four groups have different means | This is a difference. It belongs to H1.
- The oldest group has the highest mean | This is a difference. It belongs to H1.
- At least one group is different | This is H1. You believe it when p is small.
Q Three groups: 5.1, 5.2 and 6.4. The ANOVA is significant. What is the best guess, and how do you check it?
! Look at the three numbers. Then ask: does ANOVA tell you which one it is?
+ The third group differs, check it with a post hoc test | The means give you an idea. The post hoc test tells you if it is more than luck.
- All three groups differ, so no check is needed any more | 5.1 and 5.2 are very close. And you do need a check.
- The first group is the best | 5.1 is the lowest mean.
- No group differs | The ANOVA is significant, so at least one does.
Q When do you use an ANOVA and not a t-test?
! Count the groups.
+ When you have three or more groups | A t-test can compare only two means.
- When you have two groups | Then the t-test is the normal choice.
- When you have only names and no means | Then you need a chi-square test.
- When the sample is small | The size does not decide this. The number of groups does.
Q You do a <b>post hoc</b> test. What does "post hoc" mean?
! It is Latin. Think of when you do this test.
+ Afterwards | You do it after the ANOVA, and only if the ANOVA was significant.
- Before | First comes the ANOVA. The post hoc test follows.
- Very exact | It has to do with time and not with how exact it is.
- For two countries only | It is for three or more groups. It compares them two by two.
Q The ANOVA for four brands gives p = 0.30. Your friend wants to do a post hoc test now. What do you say?
! A post hoc test looks for the place of a difference. Did the ANOVA find one?
+ There is no need, no difference was shown | You search for the different group only when the ANOVA is significant.
- Yes, it will show the best brand | The ANOVA showed no clear difference. So there is nothing to search for.
- Yes, a big p means a big difference | A big p means that the result can easily be luck.
- No, a post hoc test is only for two groups | It is for three or more. The reason is the big p.
Q "ANOVA p = 0.01, so Spain is the best country." What is wrong?
+ ANOVA does not say which country is different | You need the means and a post hoc test.
- p = 0.01 is not significant | It is far below 0.05.
- ANOVA cannot be used to compare countries | It can. Countries are the groups.
- Spain must be the worst country | You cannot know this from p either.
Q Why does a small p in ANOVA <b>not</b> mean that all groups differ?
+ One different group is already enough | H0 says "all the same". One group that is different makes this untrue.
- ANOVA only looks at the first two groups | It looks at all groups together.
- p is only about the biggest group | p is about all the means together.
- It does mean that | One different group can be enough for a small p. So you cannot say "all".

@4-onesided ! One-sided means that you only look in one direction. When must you know this direction?
Q Theory says clearly that faster delivery makes people <b>more</b> satisfied. You write this down before the survey. Which test may you use?
+ A one-sided test | You have a direction from theory, and you had it before the data.
- No test at all | You need a test to tell the effect from luck.
- Only an ANOVA | ANOVA is for three or more groups. The question here is about the direction.
- Only a chi-square test | This is for two variables that are names.
Q Two-sided p = 0.08. A student now changes to a one-sided test and gets 0.04. What do you say?
+ This is cheating | You choose the test before you see the result, and then you keep it.
- Good idea, now it is significant | The rule was changed to fit the wish. This is not allowed.
- Fine, both tests are the same | They are not. The one-sided test is easier to pass.
- The student should also try a 20% level | This would bend the rules even more.
Q What does a <b>two-sided</b> test look for?
! The other test looks only for "higher" or only for "lower".
+ A difference in both directions | Higher or lower, both count.
- A difference in one direction | This is the one-sided test.
- Two different samples | You can use it for many things. "Two-sided" is about the direction.
- Two p-values | You get one p-value.
Q Why is a one-sided test <b>easier</b> to pass?
! Think of the t-value that you need in each of the two tests.
+ Its limit is lower: 1.65 and not 1.96 | At the 5% level, a smaller t is already enough.
- It needs no data | It needs data like every test.
- Its limit is higher: 2.58 | 2.58 is the limit for the 1% level in a two-sided test.
- It always has a bigger sample of people | The sample is the same.
Q You have <b>no idea</b> if the new price brings more or fewer guests. Which test do you use?
! You must be ready for more and for fewer guests.
+ A two-sided test | It looks in both directions. This is the normal choice.
- A one-sided test for "more" | You have no reason to expect "more".
- A one-sided test for "fewer" | You have no reason to expect "fewer".
- First look, then choose the side | You may not choose the test after you have seen the result.
Q Which hypothesis fits a <b>one-sided</b> test?
+ Members spend more than non-members | It names one direction: more.
- Members and non-members spend different amounts | "Different" can be more or less. That is two-sided.
- Members and non-members spend the same | This is the null hypothesis.
- Members spend money | This compares nothing.
Q You test one-sided for "higher". The result is clearly <b>lower</b>. What is the problem?
+ This test does not look for "lower" | You see only one direction. That is the price of a one-sided test.
- The result must be a typing mistake | It can be true. Your test just does not look there.
- You now say that it is higher | The data shows the opposite.
- There is no problem, you turn the test around | You may not change the direction after you have seen the data.
Q When do you decide between one-sided and two-sided?
! If you know the result, you can always choose the side that wins. How do you stop this?
+ Before you see the data | The rule comes first. Otherwise you could bend it to fit the result.
- After you see the p-value | Then you could always choose the test that you like.
- When you write the conclusion | This is much too late.
- When the reader asks for it | You must decide it yourself, before the data.
Q What is a <b>good</b> reason for a one-sided test?
+ Many earlier studies and a theory say "higher" | You expect one direction before you look.
- The boss wants to see a significant result this year | A wish is not a reason.
- The sample has only 20 people | A small sample does not give you a direction. You need more people.
- It is quicker to calculate | The computer needs the same time.
Q You are not sure which one to use. What is the <b>safe</b> choice?
! Which test needs no promise about the direction?
+ Two-sided | It is the normal choice and a bit stricter. Nobody can say that you made it easy for yourself.
- One-sided | It is easier to pass, and you need a good reason from theory.
- Both, and report the better one | This is cheating. You choose one before you start.
- None, just look at the means | Then you cannot tell a real difference from luck.

@4-which
* Mean trust in three age groups: young, middle, old | 2 | Three groups and a mean: ANOVA. | This t-test can compare only two groups. Here you have three. | The paired t-test is for the same people measured two times. Here each age group has other people. | Chi-square is for two variables that are only names. Trust is a number, so you compare means.
* The same 40 workers, stress before and after a holiday | 1 | The same people two times: paired t-test. | This t-test is for two groups with different people. Here they are the same 40 workers. | ANOVA is made for groups, normally three or more. Here the same people are measured twice. | Chi-square is for two variables that are only names. Stress is a number.
* Mean price of hotels in Oslo and in Rome | 0 | Two different groups and a mean: independent t-test. | The paired t-test is for the same hotels measured two times. Oslo and Rome have different hotels. | ANOVA is made for three or more groups. With two groups the t-test is the usual choice. | Chi-square is for two variables that are only names. Price is a number.
* Way to pay (card, cash, phone) and country (3 countries) | 3 | Both variables are only names: chi-square. | A t-test compares two means. Way to pay and country are names, so there is no mean. | The paired t-test compares two means. Way to pay and country are names, so there is no mean. | ANOVA compares means. Way to pay and country are names, so there is no mean.
* Mean loyalty to four airlines, each passenger rates only one | 2 | Four groups and a mean: ANOVA. | This t-test can compare only two groups. Here you have four airlines. | The paired t-test is for the same people measured two times. Here each airline has other passengers. | Chi-square is for two variables that are only names. Loyalty is a number.
* The same students, a test in week 1 and in week 10 | 1 | The same people two times: paired t-test. | This t-test is for two groups with different people. Here they are the same students. | ANOVA is made for groups, normally three or more. Here the same students are measured twice. | Chi-square is for two variables that are only names. A test result is a number.
* Mean waiting time in the old shop and in the new shop | 0 | Two different groups and a mean: independent t-test. | The paired t-test is for the same people measured two times. The two shops have different customers. | ANOVA is made for three or more groups. With two groups the t-test is the usual choice. | Chi-square is for two variables that are only names. Waiting time is a number.
* Job type (office, shop, driver) and "yes or no, I like my job" | 3 | Both variables are only names: chi-square. | A t-test compares two means. Job type and "yes or no" are names, so there is no mean. | The paired t-test compares two means. Job type and "yes or no" are names, so there is no mean. | ANOVA compares means. Job type and "yes or no" are names, so there is no mean.
* Mean satisfaction in five countries | 2 | Five groups and a mean: ANOVA. | This t-test can compare only two groups. Here you have five countries. | The paired t-test is for the same people measured two times. Each country has other people. | Chi-square is for two variables that are only names. Satisfaction is a number.
* Mean spending of men and women in a web shop | 0 | Two different groups and a mean: independent t-test. | The paired t-test is for the same people measured two times. Men and women are different people. | ANOVA is made for three or more groups. With two groups the t-test is the usual choice. | Chi-square is for two variables that are only names. Spending is a number.
`;
