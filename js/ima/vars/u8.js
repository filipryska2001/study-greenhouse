// Other versions of the questions in unit 8. How to write them: see parse() in ../variations.js
export default String.raw`
%AVE = AVE is the average share of its questions that one construct explains. That is not what is asked here.
%HTMT = HTMT checks if two constructs are really different. That is not what is asked here.
%Reliability = Reliability checks if the questions of one construct agree with each other. That is not what is asked here.
%The loading = The loading shows how strongly one question is linked to its construct. That is not what is asked here.

@8-708 ! Square the loading. What do you get?
Q A loading is <b>0.90</b>. How much of the question does the construct explain?
+ 81% | 0.90 × 0.90 = 0.81.
- 90% | This is the loading. Square it first: 0.90 × 0.90.
- 19% | This is the error: 1 − 0.81.
- 45% | You divided by 2. Square means the number times itself.
Q A loading is <b>0.60</b>. How big is the <b>error</b> of this question?
! Square the loading. This is the part that is explained. The error is the rest.
+ 64% | 0.60 × 0.60 = 0.36 is explained. The rest is 1 − 0.36 = 0.64.
- 36% | This is the explained part. The error is the rest.
- 40% | You took 1 − 0.60. Square the loading first.
- 60% | This is the loading. Square it, then take 1 minus this.
Q Why do people often say <b>0.70</b> and not 0.708?
! Compare the two numbers. What is the difference between them?
+ It is nearly the same and easier to remember | 0.70 × 0.70 = 0.49, so nearly half.
- 0.70 explains exactly 70% of the question, and this is enough | 0.70 × 0.70 = 0.49, so it explains 49%.
- 0.70 is the limit for AVE | The limit for AVE is 0.50.
- 0.70 is the limit for HTMT | The limits for HTMT are 0.85 and 0.90.
Q Two questions: A has a loading of 0.92, B of 0.71. Which one shows the construct better?
! A loading shows how well a question fits its construct. Is more or less better?
+ A | It is more strongly linked to the construct: 85% explained and not only 50%.
- B, it is closer to the limit | Being close to the limit is not a goal. Higher is better here.
- Both the same | 0.92 is clearly higher.
- You cannot compare them | You can. Both are loadings.
Q What is the <b>error</b> of a question?
! A question has two parts. One comes from the construct. What is the other one?
+ The part that has nothing to do with the construct | The construct does not explain it.
- The mistakes that people make when they type an answer | They can be a part of it, but error here means everything that the construct does not explain.
- The loading times 2 | It is 1 minus the squared loading.
- The number of people who did not answer it | This is missing data.
Q With a loading of <b>exactly 0.708</b>, how is the question split?
+ Half construct, half error | 0.708 × 0.708 = 0.50.
- 71% construct, 29% error | You must square the loading first.
- All construct, no error | For this the loading must be 1.
- 30% construct, 70% error | Square 0.708. You get 0.50.
Q A loading is <b>0.50</b>. A friend says: "Good, it explains half of the question." Is this right?
+ No, it explains only 25% | 0.50 × 0.50 = 0.25.
- Yes, 0.50 is half | You must square the loading. Half is reached at 0.708.
- No, it explains nothing | It explains 25%.
- No, it explains 100% | For this the loading must be 1.
Q Which <b>outer loading</b> of an indicator (item) passes the limit?
! "Outer loading" is the name in SmartPLS for the loading. "Indicator" and "item" are other words for a question.
+ 0.74 | It is above 0.708.
- 0.69 | It is just below 0.708.
- 0.51 | 0.50 is the limit for AVE. For a loading it is 0.708.
- 0.40 | This is the lower limit. Below it you always delete.
Q Which question asks for the same thing as "Is the loading 0.708 or higher"?
+ Is there at least as much construct as error in this question? | At 0.708 it is half and half.
- Is this question different from all the others? | A loading does not compare questions with each other.
- Is the question significant? | For this you need a p-value.
- Did at least 71% of the people in the sample answer this question? | A loading is not about how many people answered.
Q What does the loading connect?
! A loading stands on the arrow between a circle and a box.
+ One question and its construct | It shows how strong this link is.
- Two constructs | This is a path.
- Two people | A loading is not about people.
- The first and the last question | A loading is about one question.

@8-low ! Three zones: below 0.40, from 0.40 to just below 0.708, and 0.708 or higher.
Q An indicator (item) has an <b>outer loading</b> of <b>0.31</b>. AVE and reliability are fine. What do you do with this item?
! An item is a question of your survey. There are three zones for its loading. In which one is 0.31?
+ Delete it anyway | Below 0.40 you always delete.
- Keep it, because AVE and reliability are fine | This rule is for loadings from 0.40 to just below 0.708.
- Keep it, because it is above 0 | Above 0 is not enough.
- Delete all the questions | The other questions can be good.
Q Trust has 3 questions. One of them has a loading of <b>0.62</b>. Without it, the AVE goes from <b>0.47 to 0.51</b>. The meaning stays complete. What do you do?
! 0.62 is in the middle zone. There you look at the AVE: is it above its limit before and after?
+ Delete it, this lifts the AVE above its limit | 0.51 is above 0.50. This is a good reason.
- Keep it, 0.62 is above 0.40 | In the middle zone you delete if this lifts AVE or reliability above the limit. It does.
- Keep it, 0.47 is good enough | The limit for AVE is 0.50.
- Delete it, because every question below 0.708 must go | You deleted for the wrong reason. The good reason is that the AVE now passes.
Q A question has a loading of <b>0.83</b>. What do you do?
+ Keep it | It is above 0.708.
- Delete it, it is below 0.95 | 0.95 is the limit where <b>reliability</b> gets too high.
- Check AVE before you decide | You need this only for loadings below 0.708.
- Turn it around | A question is only turned around when it asks for the opposite.
Q Loading <b>0.66</b>, AVE 0.61, reliability 0.82. Why do you keep the question?
! 0.66 is in the middle zone. So which other two numbers do you check?
+ AVE and reliability already pass | So deleting it would bring nothing.
- 0.66 is above 0.708 | It is below. It is in the middle zone.
- You may never delete a question | You may. Here there is just no reason.
- 0.66 is close to 1 | It is a middle value. The reason is that AVE and reliability pass.
Q For which loading must you <b>think</b> and not follow a fixed rule?
+ 0.55 | From 0.40 to just below 0.708, look at AVE, reliability and meaning.
- 0.22 | Below 0.40 the rule is clear: delete.
- 0.85 | At 0.708 or higher the rule is clear: keep.
- 0.95 | At 0.708 or higher the rule is clear: keep.
Q A question has a loading of <b>0.58</b>. Without it, the reliability goes from 0.78 to 0.79. The AVE is 0.55. What do you do?
! 0.58 is in the middle zone. Is there a problem that you must solve?
+ Keep it, reliability and AVE already pass | Both were above the limit before. So you win nothing.
- Delete it, because 0.79 is higher than 0.78 | Higher is not enough. It must go <b>from below to above</b> the limit.
- Delete it, because it is below 0.60 | 0.60 is a limit for reliability and not for loadings.
- Delete the construct | The construct is fine.
Q Before you delete a question with a loading of 0.60, which question about the <b>meaning</b> do you ask?
! The numbers are one side. What is the question about?
+ Do we lose something important? | Numbers are not everything.
- Is the question too short? | The length does not decide.
- Do the people like the question? | This does not decide.
- Is it the last question? | The place does not decide.
Q Which question do you delete <b>first</b>, without looking at anything else?
+ The one with loading 0.28 | Below 0.40 you always delete.
- The one with loading 0.45 | It is in the middle zone. First look at AVE and reliability.
- The one with loading 0.69 | It is in the middle zone. First look at AVE and reliability.
- The one with loading 0.72 | It is above 0.708. Keep it.
Q A friend deletes every question below 0.708 at once. What is wrong with this?
+ Some of them could stay if AVE and reliability are fine | Then you lose meaning for nothing.
- Nothing, this is the fixed rule for every loading below 0.708 | From 0.40 to just below 0.708 you must look first.
- You may only delete questions that are above 0.708 | These are the good ones.
- You must ask the people first | They do not decide about your measure.
Q One of 4 questions has a loading of <b>0.49</b>. The AVE is 0.42. Without this question the AVE is 0.48. Is this a good reason to delete it?
! 0.49 is in the middle zone. Does deleting it bring the AVE over its limit?
+ Not really, the AVE is still below 0.50 | Deleting helps only if the value gets above its limit.
- Yes, 0.48 is above the limit for AVE | The limit for AVE is 0.50.
- Yes, 0.49 is below 0.50 | 0.50 is the limit for AVE. For loadings, "always delete" starts below 0.40.
- No, 0.49 is above 0.708 | It is below 0.708.

@8-rel95 ! Can a value be too high?
Q Which reliability is in the <b>good</b> range?
! There is a limit below the good range and a limit above it.
+ 0.83 | The good range is 0.70 to 0.90.
- 0.98 | This is too high. The questions are nearly copies.
- 0.52 | This is too low. The questions do not agree.
- 1.20 | Reliability is never above 1.
Q Your three questions are "I trust them", "I have trust in them" and "They have my trust". What do you expect?
+ A reliability that is too high | You asked the same thing three times.
- A reliability of about 0.30 | The answers will be nearly the same, so it will be very high.
- A perfect measure | Three copies give no new information.
- A negative reliability | The answers go together, so it is not negative.
Q A construct has a reliability of <b>0.92</b>. What do you do?
! It is above the good range. What could be the reason when answers agree so strongly?
+ Check if some questions say the same thing | Above 0.90 is not wanted. From 0.95 it is clearly too high.
- Delete the construct | You first look at its questions.
- Nothing, a higher reliability is always better | Above 0.90 it is not wanted, because the questions may be nearly copies.
- Write that it is not reliable | The answers agree very well. The question is if they agree too well.
Q Many people did not read the questions. One clicked 2 everywhere, another one 6 everywhere, a third one 4 everywhere. What happens to the reliability?
! Look at one person. Do the answers of this person agree with each other?
+ It gets very high, but this is not a good sign | This is straight-lining. Each person repeats one number, so the questions seem to agree perfectly.
- It gets very low, and this is a bad sign | The same answers everywhere look like perfect agreement.
- It does not change | It does. Each person gives the same number everywhere, so the questions agree too well.
- It turns negative | The answers go together, so it is not negative.
Q What does <b>reliability</b> of a reflective construct tell you?
! "Reliable" means steady. You have three questions on one idea. What do you compare?
+ If its questions agree with each other | A person who gives a high number to one should give high numbers to the others too.
- If the people are satisfied | It does not say if the answers are high or low.
- If the construct is different from the others | For this you use HTMT.
- If the arrow is significant | For this you need a p-value.
Q A <b>first study</b> of a new topic has a reliability of 0.64. What do you say?
! The limit is lower when a topic is new. Do you remember this limit?
+ OK for exploratory research | From 0.60 to just below 0.70 is OK only for this.
- Too high | Too high starts at 0.95.
- Good for every study | For a normal study you need 0.70.
- Not usable in any study | Below 0.60 it would be too low for all.
Q A <b>normal</b> study of a well-known topic has a reliability of 0.64. What do you say?
! The topic is well known here. Is the lower limit of a first study allowed?
+ Too low, it should be 0.70 or more | 0.64 is OK only in exploratory research.
- Good, it is above the limit of 0.60 | This lower limit is only for new, exploratory research.
- Too high | Too high starts at 0.95.
- Good, it is above 0.50 | 0.50 is the limit for AVE.
Q You have 0.96 and want to get into the good range. What helps?
! Why is a value this high? Think of three questions that say the same thing.
+ Drop or rewrite questions that are copies of each other | Then each question brings something of its own.
- Add one more copy of the question with the highest loading | Then it gets even higher.
- Ask only happy people | This does not make the questions different.
- Round it down to 0.90 | You may never change a result like this.
Q How would the answers look with a reliability of <b>0.45</b>?
! A high value means that the answers agree. What do they look like when the value is low?
+ A person gives 7 to one question and 2 to the next | The questions do not agree.
- Each person gives nearly the same number everywhere | Then the reliability would be high.
- All people give a 7 | This says nothing about agreement between questions.
- Nobody answers | Then you could not calculate it.
Q Which statement about the limits is right?
! There are three names for the same idea. Do you need three different rules?
+ They are the same for alpha, ρA and ρc | 0.70 to 0.90 is good for all three.
- Alpha must be above 0.95 in every study | From 0.95 it is too high.
- ρc has no limit | It has the same limits as the others.
- Only ρA has a limit | All three have the same limits.

@8-three ! From low to high: alpha, ρA, ρc.
Q Which one of the three reliability numbers is normally the <b>highest</b>?
! One is careful, one is generous, and one is in the middle. Which one is the generous one?
+ Composite reliability ρc | It is often a bit too high.
- Cronbach's alpha | It is the careful one, so it is normally the lowest.
- The coefficient ρA | It normally lies in the middle.
- They are always equal | They use different formulas.
Q Which one is called a good <b>middle way</b>?
! One is often a bit too low, one is often a bit too high. Which one is left?
+ ρA | It normally lies between alpha and ρc.
- Cronbach's alpha | It is careful and often a bit too low.
- Composite reliability ρc | It is often a bit too high.
- HTMT | It is not a reliability number. It compares two constructs.
Q A program shows 0.78, 0.81 and 0.86 for one construct. Which one is probably <b>Cronbach's alpha</b>?
+ 0.78 | Alpha is normally the lowest of the three.
- 0.81 | This is probably ρA, the one in the middle.
- 0.86 | This is probably ρc, the highest one.
- You cannot guess it | You can. The normal order is alpha, ρA, ρc.
Q A program shows 0.78, 0.81 and 0.86 for one construct. Which one is probably <b>ρc</b>?
+ 0.86 | ρc is normally the highest of the three.
- 0.81 | This is probably ρA, the one in the middle.
- 0.78 | This is probably alpha, the lowest one.
- You cannot guess it | You can. The normal order is alpha, ρA, ρc.
Q Alpha is 0.72, and ρc is 0.85. Where do you expect <b>ρA</b>?
+ Between 0.72 and 0.85 | It normally lies between the two.
- Below 0.72 | Alpha is normally the lowest.
- Above 0.85 | ρc is normally the highest.
- At exactly 0.50 | 0.50 is the limit for AVE. It has nothing to do with ρA.
Q Alpha says 0.69, ρc says 0.80. Why are they different?
! They have the same people and the same questions. So what can be different?
+ They use different formulas | Alpha is careful, ρc is often a bit too high.
- One of them has a mistake | Both can be right. They are calculated in another way.
- They measure two constructs | Both are about the same construct.
- They use different people | Both use the same answers.
Q Which one is "careful", so often a bit <b>too low</b>?
! Careful means: better a low number than a number that is too nice. Which of the three is that?
+ Cronbach's alpha | If alpha is good, the others are normally good too.
- ρc | It is often a bit too high.
- ρA | It normally lies in the middle.
- AVE | It is not a reliability number.
Q What do alpha, ρA and ρc have in common?
! All three belong to the same step of the check. What does this step ask?
+ All three show if the questions agree with each other | They are three numbers for the same idea.
- All three compare one construct with another construct | HTMT does this.
- All three are for formative constructs | They are for reflective ones only.
- All three must be below 0.50 | They should be between 0.70 and 0.90.
Q Alpha is <b>0.71</b>. What do you expect for ρc of the same construct?
+ A bit higher than 0.71 | Alpha is normally the lowest.
- A bit lower than 0.71 | It is the other way round.
- Exactly 0.71 | The formulas are different.
- Below 0 | Reliability normally lies between 0 and 1.
Q Which one is <b>not</b> a number for reliability?
! Three of these ask: do the questions agree? One asks: how much of the questions does the construct explain?
+ AVE | It is for convergent validity.
- Cronbach's alpha | This is one. You had to find the one that is <b>not</b>.
- ρA | This is one. You had to find the one that is <b>not</b>.
- ρc | This is one. You had to find the one that is <b>not</b>.

@8-avewhat ! What is the limit for AVE, and what does it mean?
Q What does an AVE of <b>0.62</b> tell you?
+ The construct explains 62% of its questions on average | This is above 50%, so it is fine.
- 62% of the people agree | AVE is not a share of people.
- The construct explains 62% of the outcome in the model | This would be R².
- 62% is error | The error is the rest: 38%.
Q Which AVE does <b>not</b> pass?
+ 0.48 | The limit is 0.50.
- 0.50 | It is exactly at the limit. This passes.
- 0.57 | It is above 0.50.
- 0.71 | It is above 0.50.
Q What does the check with AVE ask?
+ Does the construct explain its own questions well enough? | This is called convergent validity.
- Is the construct different enough from all the others? | This is discriminant validity. You use HTMT.
- Is the sample big enough? | AVE does not look at this.
- Are the arrows strong? | This is the structural model.
Q How do you get the AVE?
! A loading is not yet a share. What makes it a share? And what does "average" mean?
+ Square each loading, then take the average | A squared loading is the explained share of one question.
- Take the average of the loadings, without squaring | You must square each loading first.
- Add the loadings, then square the sum | This is a part of composite reliability.
- Take the root of the highest loading | AVE uses all the loadings.
Q Two questions have the squared loadings 0.70 and 0.50. What is the AVE?
! The squaring is already done. What is left to do?
+ 0.60 | (0.70 + 0.50) ÷ 2 = 0.60.
- 1.20 | You added them. Now divide by 2.
- 0.35 | You multiplied them. Take the average.
- 0.20 | You took the difference. Take the average.
Q The AVE is 0.46. What could you do?
! The AVE is the average of the squared loadings. Which question pulls the average down?
+ Look for a question with a low loading and think about dropping it | A weak question pulls the AVE down.
- Add more people until the AVE is 0.50 | More people do not make a weak question strong.
- Delete the question with the highest loading and look at the AVE again | The question with the highest loading lifts the AVE. Without it the AVE gets even lower. Look at the weakest one.
- Use the limit 0.40 | The limit for AVE is 0.50.
Q With an AVE <b>below 0.50</b>, what is bigger?
+ The error | On average there is more error than construct in the questions.
- The construct | This is true above 0.50.
- Both are equal | This is only true at exactly 0.50.
- The sample | AVE has nothing to do with the sample size.
Q AVE 0.55 and R² 0.55: what is the difference?
! Think of the drawing. One is about circle and boxes, the other one about circle and circle.
+ AVE is about the questions, R² about an outcome | Two shares, but of different things.
- There is no difference | They are the same number here, but they explain different things.
- AVE is about people, R² about countries | None of them is about this.
- R² is only for formative constructs | R² is for every endogenous construct.
Q What does "variance" mean in <b>average variance extracted</b>?
! If all people give the same answer, the variance is 0.
+ How different the answers are | AVE shows how much of these differences the construct explains.
- How many people there are | This is n.
- How high the answers are | This is the mean.
- How strong the arrows are | This is the path coefficient.
Q All loadings of a construct are above 0.80. What do you know about its AVE?
! Square 0.80. All the squared loadings are higher than this number.
+ It is above 0.50 | 0.80 × 0.80 = 0.64. So the average is above 0.64.
- It is below 0.50 | 0.80 squared is already 0.64.
- It is exactly 0.80 | You must square the loadings first.
- Nothing | AVE is made from the loadings, so you know a lot.

@8-htmt ! Low is good. The limit is 0.90 for ideas that are close, 0.85 for clearly different ones.
Q <b>Price</b> and <b>trust</b> are clearly different ideas. Their HTMT is <b>0.88</b>. What do you say?
+ Too high, the limit here is 0.85 | People answer the two in a too similar way.
- Fine, the limit here is 0.90 | 0.90 is only for ideas that are close in meaning.
- Fine, a high value is good for this check | For HTMT low is good.
- Too low | For HTMT a low value is no problem.
Q Which HTMT is the best sign that two constructs are <b>different</b>?
+ 0.42 | Low is good.
- 0.84 | It passes the limit, but there is a lower one.
- 0.93 | This is too high, even for ideas that are close.
- 1.05 | People answer the two as if they were one.
Q Joy and satisfaction are close in meaning. Their HTMT is <b>0.94</b>. What does this mean?
+ Your people do not really see two different things | It is above 0.90, so maybe you have one construct with two names.
- They are totally different things | Then the HTMT would be low.
- The questions of joy do not agree with each other | You see this in the reliability.
- Everything is fine | The limit is 0.90 here.
Q What does <b>discriminant validity</b> mean?
! "To discriminate" means "to see a difference". A difference between what and what?
+ A construct is really different from the others | HTMT checks this.
- The questions of one construct agree | This is reliability.
- The construct explains its own questions | This is convergent validity.
- No group of people is treated badly | The word sounds like this, but here it is about constructs.
Q What does HTMT compare?
! The letters mean heterotrait and monotrait: "hetero" is different, "mono" is one.
+ Correlations between two constructs with correlations inside each one | Inside should be much higher than between.
- The mean answers of one construct with the mean answers of another construct | The level of the answers does not matter here.
- The people of two countries | HTMT compares constructs and not countries.
- The loading and the weight | These belong to one question.
Q The HTMT of two constructs is too high. What is a possible solution?
! Your people do not see two different things. What could you do with the two?
+ Join them into one construct, if this makes sense | People see them as one thing anyway.
- Ask fewer people and calculate the HTMT again | This does not make the two ideas different.
- Draw an arrow between them | The problem is in the questions, not in the arrows.
- Delete a third construct | It has nothing to do with the problem.
Q Why does the limit go up to <b>0.90</b> for trust and satisfaction?
! Look at the two ideas. Would you expect the same answers for both?
+ They are close in meaning, so more similar answers are normal | You allow a bit more.
- They have more questions than the other constructs, so there is more error | The number of questions does not decide.
- They are formative | HTMT is for reflective constructs.
- They are more important | It is about the meaning being close.
Q Which one is the <b>better</b> check for discriminant validity today?
! One of them is newer and finds problems that the others miss.
+ HTMT | The old ones miss many problems.
- Fornell-Larcker | It is old and misses many problems.
- Cross-loadings | This check is old and weak too.
- Cronbach's alpha | It is for reliability.
Q HTMT is <b>0.82</b> for two ideas that are clearly different. Does it pass?
+ Yes, it is below 0.85 | This is the strict limit, and it still passes.
- No, it is above 0.50 | 0.50 is the limit for AVE.
- No, it is above 0.708 | 0.708 is the limit for loadings.
- No, it is below 0.90 | Below the limit is good.
Q "Trust" and "honesty of the firm": people give the same answers to both. What do you expect?
! If people cannot see a difference between two ideas, is the HTMT high or low?
+ A high HTMT | Between the two, the answers go together as much as inside each one.
- A low HTMT | This means that the two are clearly different.
- A negative HTMT | The answers go together, so it is not negative.
- A low AVE | AVE looks at one construct and its own questions.

@8-ci ! The upper end is the highest value that is still likely. It must be below the limit.
Q HTMT is 0.80. The interval goes from 0.71 to <b>0.89</b>. The limit is 0.85. Does it pass?
+ No, the upper end is above 0.85 | The true value could be too high.
- Yes, 0.80 is below 0.85 | The full interval must stay below the limit.
- Yes, 0.71 is below 0.85 | Look at the upper end and not at the lower one.
- No, 0 is not in the interval | For HTMT you compare with 0.85 and not with 0.
Q HTMT is 0.78. The interval goes from 0.69 to <b>0.84</b>. The limit is 0.85. Does it pass?
+ Yes, the full interval is below 0.85 | Even the highest value that is still likely is OK.
- No, 0.84 is too close to the limit of 0.85 | Below is below.
- No, it must be below 0.50 | 0.50 is the limit for AVE.
- No, 0 is not in the interval | For HTMT you compare with 0.85 and not with 0.
Q Which end of the interval do you look at for HTMT?
! High is the bad direction for HTMT. Which end tells you how bad it could be?
+ The upper end | You are afraid of values that are too high.
- The lower end | A low HTMT is no problem.
- The middle | The middle can be fine and the upper end too high.
- None, one number is enough | One number comes from one sample. Luck plays a part.
Q Why do you want an <b>interval</b> for HTMT and not only one number?
! Another 200 people would give a slightly different number. How do you deal with this?
+ Your sample could be lucky | The interval shows which values are still likely.
- One number is always wrong | It is a good guess, but only a guess.
- The program cannot give one number | It can. You want to know how safe it is.
- The interval makes HTMT smaller | It only shows how sure you can be.
Q Trust and satisfaction are close, so the limit is <b>0.90</b>. Which upper end is OK?
+ 0.88 | It is below 0.90.
- 0.91 | It is just above 0.90.
- 0.95 | It is above 0.90.
- 1.00 | At 1 the two could be the same thing.
Q The upper end of an HTMT interval is <b>1.03</b>. What does this tell you?
! What does it mean for two constructs when their HTMT is about 1?
+ The two constructs could be the same thing | At 1, "between" is as strong as "inside".
- The program made a mistake | HTMT can go above 1.
- The two constructs are very different from each other | Then the interval would be low.
- The sample is perfect | It does not tell you this.
Q Where does the interval for HTMT come from?
! Think of bootstrapping. Who or what gives the many values?
+ From thousands of new samples drawn from your own data | This is bootstrapping.
- From a second survey with thousands of new people | You use the answers that you have.
- From a book | The limit comes from a book. The interval comes from your data.
- From the lowest and highest answer | It comes from many HTMT values.
Q Study A has 80 people, study B has 2,000. Both have HTMT = 0.80. Which interval is <b>shorter</b>?
! With which study are you more sure about the true value?
+ The one of study B | More people, less luck, shorter interval.
- The one of study A | Few people give a wide interval.
- Both are the same | The number of people makes a difference.
- You cannot know anything | More people normally give a shorter interval.
Q For a <b>path</b> you check if 0 is in the interval. What do you check for <b>HTMT</b>?
! For a path, 0 is the bad value. What is a bad value for HTMT?
+ If the upper end is below 0.85 or 0.90 | Here you compare with the limit you chose.
- Also if 0 is inside | HTMT is nearly always above 0. This tells you nothing.
- If the lower end is above 0.90 | This would be very bad.
- If the interval is long, because it should be short | A long interval only shows that you are not sure.
Q The limit is 0.85. One pair has 0.75 to 0.83, the other 0.79 to 0.91. Which pair is a problem?
+ The second | Its upper end, 0.91, is above 0.85.
- The first | Its upper end, 0.83, is below 0.85.
- Both | The first stays below 0.85.
- None | 0.91 is above 0.85.

@8-formno ! Must the parts of a formative construct move together?
Q "Service" is built from delivery, returns and staff. Alpha is <b>0.31</b>. Is this a problem?
+ No, alpha is not made for formative constructs | The parts do not have to agree.
- Yes, it must be 0.70 or more | This limit is only for reflective constructs.
- Yes, you must delete the staff to lift alpha | You would lose a part of the meaning.
- No, 0.31 is a good alpha | It would be very low for a reflective construct.
Q For which construct do you use AVE, reliability and HTMT?
+ Trust, measured with three similar questions | This is reflective.
- Marketing, built from ads, prices and shops | This is formative. The parts do not have to agree.
- Wealth, built from house, savings and car | This is formative. The parts do not have to agree.
- Being drunk, built from beers and wines | This is formative. The parts do not have to agree.
Q Why do the four checks of this unit not work for <b>formative</b> constructs?
+ They ask if the questions agree, and here they need not | The parts are different things.
- Formative constructs have no questions | They have several. They are just different parts.
- Formative constructs have no data that the program could use | They have data like all others.
- The program does not show the numbers | This is not the reason. The numbers would make no sense.
Q A friend deletes a part of a formative construct because its <b>loading is 0.50</b>. What is wrong?
+ The limit 0.708 is for reflective constructs | For formative ones you use other checks.
- Nothing, a loading of 0.50 is always too low | This is only true for reflective constructs, and also there you look first.
- The loading must be 0 | A loading does not have to be 0.
- A formative part has no loading | The program shows a loading for every part. The limit is the problem.
Q Your model has trust (reflective) and service (formative). For which one do you report the <b>AVE</b>?
+ Only for trust | Its questions should agree.
- Only for service | Its parts do not have to agree.
- For both | AVE makes no sense for a formative construct.
- For none | You need it for the reflective one.
Q Which sentence in a report is <b>wrong</b>?
+ "Service is formative, and its alpha is good." | Alpha makes no sense for a formative construct.
- "Trust is reflective, and its alpha is good." | This is right. You had to find the wrong one.
- "Trust is reflective, and its AVE is 0.61." | This is right. You had to find the wrong one.
- "Service is formative, so we did not use AVE." | This is right. You had to find the wrong one.
Q In a formative construct, the correlation of two parts is <b>0.05</b>. How bad is this?
+ Not bad at all | The parts may be totally different things.
- Very bad, they must agree | This is only true for reflective constructs.
- Bad, it must be exactly 1 | Then the two parts would be the same.
- Bad, one of them must be deleted | Both bring a part of the meaning.
Q What do you do <b>first</b> when you check a measure?
! There are two groups of rules. How do you know which group you need?
+ Look if it is reflective or formative | The two kinds need different checks.
- Calculate alpha for everything | For formative constructs this makes no sense.
- Delete the lowest number | First you must know which numbers count.
- Look at the arrows between the constructs | First the measurement, then the arrows.
Q AVE and formative constructs: which picture fits?
! The tool is not broken. What is wrong then?
+ A thermometer is good, but not for weight | It is a good tool for another thing.
- A broken thermometer | AVE is not broken. It is only for reflective constructs.
- Two thermometers in one room | This fits reflective questions: both should show the same.
- A thermometer that has lost its numbers | AVE gives a number. It just makes no sense here.
Q Which checks <b>do</b> fit a formative construct?
! You still want to know three things: do the parts cover the idea, do they overlap, and does each one matter?
+ Other ones: redundancy analysis, VIF and weights | You learn them in unit 9.
- None, you must believe it | You can check it, just in another way.
- The same ones, but the limits are only half as high | The limits are not the problem. The checks ask the wrong thing.
- Only Cronbach's alpha | It asks if the questions agree. Here they need not.
`;
