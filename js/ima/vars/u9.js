// Other versions of the questions in unit 9. How to write them: see parse() in ../variations.js
export default String.raw`
%AVE = AVE asks if the questions agree with each other. It is only for reflective constructs.
%Cronbach's alpha = Alpha asks if the questions agree with each other. It is only for reflective constructs.
%HTMT = HTMT checks if two reflective constructs are really different. That is not what is asked here.
%The VIF = The VIF shows how much a question overlaps with the others. That is not what is asked here.

@9-boot ! Where do the new samples come from?
Q You have 300 answers and use bootstrapping. How many <b>new people</b> must answer?
+ None | The computer only uses the answers that you have.
- 300 | It draws from your 300 answers. Nobody new is asked.
- 10,000 | This is the number of samples and not of new people.
- 3,000,000 | The computer draws from the same 300 people again and again.
Q What do you learn from bootstrapping?
! You get 10,000 values of the same path, and they are not all equal. What can you see from this?
+ How much a number jumps from sample to sample | This gives you the standard error, t and p.
- How many people did not answer honestly | Bootstrapping cannot see this.
- Which questions to ask in the survey next year | It works with the data that you have.
- If the arrows are drawn right | You draw them from your theory.
Q In the bootstrap a path jumps between <b>0.38 and 0.42</b>. What does this tell you?
! Is the distance between the lowest and the highest value small or big? Is zero near?
+ The path is very stable | It hardly changes from sample to sample.
- The path is probably just luck | Then it would jump a lot, also around 0.
- The sample was too small | A small sample would jump more.
- The path is not significant | It stays far away from 0, so it is significant.
Q In the bootstrap a path jumps between <b>−0.20 and 0.35</b>. What does this tell you?
! Look for zero. Is it between the two ends?
+ The path could be just luck | 0 lies inside, so it can be on both sides.
- The path is very stable | It jumps a lot.
- The path is strong | You do not even know if it is plus or minus.
- The computer made a mistake | This is normal when an effect is weak.
Q Which picture explains bootstrapping best?
+ You draw names from a hat, and put each name back | So one name can come more than once.
- You ask your neighbours too | Nobody new is asked.
- You draw names from a hat, and throw away the bad ones | Nobody is thrown away.
- You write new names | Only your own people are in the hat.
Q What does the computer do with <b>each</b> bootstrap sample?
! You want one path from each sample. What must the computer do to get a path?
+ It runs the full model again | Then it sees how the numbers change.
- It sends a new survey | No new people are asked.
- It deletes one question | The questions stay the same.
- It makes the data normal | The data is not changed.
Q Which result do you get from bootstrapping and <b>not</b> from the normal PLS calculation?
! Three of these you see after one calculation. For which one do you need to see how the numbers jump?
+ The p-values | They come from how much the numbers jump.
- The path coefficients | You get them from the normal calculation.
- The loadings | You get them from the normal calculation.
- R² | You get it from the normal calculation.
Q What is a <b>standard error</b>?
! Think of 10,000 samples and the path in each one.
+ How much a number normally moves from sample to sample | Bootstrapping measures this directly.
- A mistake that many people make when they answer a survey | "Error" here does not mean a mistake.
- The gap between a dot and the line | This is a residual.
- The number of wrong answers | It is not about wrong answers.
Q When does bootstrapping happen?
! The computer draws from your answers. So what must be ready?
+ After the data is collected and cleaned | It uses your finished data.
- Before the first question is written | You need answers first.
- While people answer | You need all the answers first.
- Only if the data is lost | It cannot bring lost data back.
Q A friend says: "Now I have 10,000 samples of 200, so I asked 2 million people!" What is wrong?
+ They are the same 200 people again and again | You still have the information of 200 people.
- It is 10,000 and not 2 million | The mistake is not in the maths. Nobody new was asked.
- Nothing | Then every small survey would be a giant one.
- Bootstrapping needs only one sample | It needs many samples from your data.

@9-whyboot ! What do the usual p-value formulas need?
Q Which numbers would be <b>missing</b> in PLS-SEM without bootstrapping?
! One calculation gives you the size of each number. What does it not tell you?
+ The p-values | PLS-SEM does not demand normal data, so the usual formulas do not fit.
- The path coefficients | You get them without it.
- The loadings | You get them without it.
- The scores of the people | You get them without it.
Q Your data looks <b>nothing like</b> a normal curve. Can you still get p-values in PLS-SEM?
+ Yes, with bootstrapping | It does not need normal data.
- No, never | Bootstrapping is made for this.
- Yes, with the normal formula | This formula needs normal data.
- Yes, if you delete half of the people | You would lose good data, and it would not help.
Q What do the usual formulas for p-values need?
! Think of the bell.
+ Data that is close to a normal curve | PLS-SEM does not demand this.
- Data from at least 10,000 people | There is no such rule.
- Only formative constructs | It has nothing to do with this.
- Two surveys | One is enough.
Q Does bootstrapping make your data normal?
! Do the answers of the people change when you draw them again?
+ No, it works without normal data | It changes nothing in your answers.
- Yes, this is its job | It draws samples. It does not change the shape.
- Yes, but only for big samples | It never changes the shape of the data.
- No, you must do this before | You do not have to do it at all.
Q You know that a path is 0.24. Why do you still need bootstrapping?
! You know how big it is. What else do you want to know?
+ To see if 0.24 could be just luck | It gives you t, p and the interval.
- To make 0.24 bigger | It does not change the path.
- To find the direction | You see this from the sign.
- To check if it is above 0.708 | This is the limit for loadings.
Q Which step comes <b>after</b> the normal PLS calculation?
! You have the size of every number. Can you already trust them?
+ Bootstrapping, to test the numbers | First you get the numbers, then you test them.
- Collecting more data for the same model | You did this before.
- Drawing the arrows | You did this before.
- Writing the survey | You did this before.
Q Why is the p-value in PLS-SEM <b>a tiny bit different</b> each time you run the bootstrap?
! Think of tossing a coin 100 times, and then doing it again.
+ The samples are drawn by chance | With 10,000 samples the difference is very small.
- The people change their minds | The answers stay the same.
- The model changes | You did not change it.
- The program is broken | This is normal.
Q What does bootstrapping look at, if not at a normal curve?
! You have thousands of results for one path. What can you look at?
+ At how the results spread over many samples | Your own data shows how much luck there is.
- At the names of the constructs | Names do not matter.
- At the results that other studies have found | It only uses your data.
- At the limit 0.50 | This is the limit for AVE.
Q Survey answers from 1 to 7 are often not normal. Why is this <b>no problem</b> for PLS-SEM?
+ It uses bootstrapping for the tests | So it does not need the normal curve.
- It first changes the scale from 1 to 7 into 1 to 100 | It does not do this.
- It only uses the mean | It uses all answers.
- It skips the tests | It tests, but in another way.
Q Which sentence is right?
! One gives you the size of the paths. The other one tells you how sure they are.
+ "PLS-SEM finds the paths, bootstrapping tests them." | Two steps with two jobs.
- "Bootstrapping finds the paths, PLS-SEM tests them." | You turned it around.
- "Bootstrapping replaces the survey." | It needs the answers from your survey.
- "PLS-SEM works only with normal data." | It does not demand normal data.

@9-10000 ! There is the number of samples and the size of each one.
Q An <b>old</b> book says 5,000 bootstrap samples. What do you use for a final report today?
! Computers are faster now. Is the new number higher or lower than the old one?
+ 10,000 | This is the newer advice.
- 500 | This is even less than the old advice.
- 5,000, books never change | The newer advice is 10,000.
- 50 | The p-values would change every time you run it.
Q Why 10,000 samples and not 50?
! Think of tossing a coin 50 times or 10,000 times. When do you get the same share again?
+ With 50 the p-values change every time you run it | With many samples they stay nearly the same.
- With 50 the data is not normal | The number of samples does not change your data.
- 50 is only for formative constructs | There is no such rule.
- With 10,000 samples nearly every path gets significant | More samples do not make an effect.
Q A quick <b>first look</b>, not the report. How many samples are OK?
! It should be fast, but not useless. The final number would take longer.
+ 1,000 | This is fast. Use 10,000 for the final results.
- 5 | This is far too few, even for a first look.
- 0 | Then you get no p-values at all.
- 1 | One sample cannot show how much a number jumps.
Q You go from 10,000 to 20,000 samples. What changes?
! Think of tossing a coin 10,000 or 20,000 times. Does the share of heads still move much?
+ Almost nothing | The p-values were already stable.
- The paths get twice as big | The paths do not depend on the bootstrap.
- You have twice as many people | You have the same people.
- p gets half as big | p gets a little more exact, but not smaller by itself.
Q What must be bigger: the number of bootstrap samples or the number of people?
! The people are given. What can the computer make as often as it likes?
+ The number of bootstrap samples | This is one of the two easy rules.
- The number of people | It is the other way round.
- They must be equal in every study | Equal are the <b>size</b> of each sample and your number of people.
- It does not matter | There is a rule for it.
Q A student writes: "We used <b>300</b> bootstrap samples." What did the student probably mix up?
! The number 300 comes from older books. There it belongs to another setting of the program.
+ 300 was the round limit of the PLS algorithm in older versions | The number of samples should be 10,000. The round limit in SmartPLS 4 is 3,000.
- 300 is the smallest number of people that a bootstrap sample must have | Each bootstrap sample is as big as your own study.
- 300 is the limit for the VIF | The limits for VIF are 3 and 5.
- Nothing, 300 is right | For final results you need 10,000.
Q You run the bootstrap twice: p = 0.049 and p = 0.051. What should you do?
! The two results jump around the limit. What makes them jump less?
+ Use more bootstrap samples | Then the p-value stays more stable.
- Take the one you like more | This would be cheating.
- Ask 10,000 new people | The number of samples is the problem, not the people.
- Change the level to 10% | You choose the level before and not after.
Q Your study has 250 people. Which pair is right for the bootstrap?
+ 10,000 samples with 250 people each | Many samples, each as big as your study.
- 250 samples with 10,000 people each | You turned it around.
- 10,000 samples with 10,000 people each | Each sample is as big as your study: 250.
- 1 sample with 250 people | One sample cannot show how much a number jumps.
Q What does the computer get <b>10,000 times</b> for one path?
! In each sample the model runs once more. What comes out for the path?
+ A new value of this path | From all these values you see how much it jumps.
- A new person | No new people are asked.
- A new question | The questions stay the same.
- A new hypothesis | The hypothesis stays the same.
Q Is 10,000 the number of people that you need for PLS-SEM?
+ No, it is the number of samples that the computer draws | Your study can have 200 people.
- Yes, less is not allowed | PLS-SEM works with far fewer people.
- Yes, but only for formative constructs | It has nothing to do with people.
- No, you need 10,000 questions, but only a few people | A survey like this would never end.

@9-replace ! What if nobody could appear twice?
Q You have 200 people and draw 200 <b>without</b> putting back. What do you get?
+ Exactly the same sample again | So you would see no jump at all.
- A new sample that is a bit different | Without putting back, all 200 must come exactly once.
- Only 100 people | You draw 200, so you get all 200.
- 200 new people | You only draw from your own people.
Q A bootstrap sample has Anna two times and Ben not at all. Is this OK?
! Think of names in a hat. You read one name and put it back. What can happen next?
+ Yes, this is how drawing with putting back works | Some come more than once, some do not come.
- No, Ben must be added | Then the sample would not be drawn by chance.
- No, one of the two Annas must be deleted before the run | She may come more than once.
- Yes, because Ben did not answer | Ben answered. The computer just did not draw him this time.
Q What does "<b>with putting back</b>" mean?
! Think of names in a hat. You draw "Anna". What do you do with the paper?
+ After a person is drawn, this person can be drawn again | So each sample is a bit different.
- People may change their answers | The answers stay the same.
- Missing answers are filled in | This is another thing: mean replacement.
- The samples are sent back to the people who answered | Nobody gets anything back.
Q Why is it good that the bootstrap samples are all a bit <b>different</b>?
! If all samples were the same, what would you see 10,000 times?
+ You see how much the results move | This is what you want to know.
- You get more people in your study | They are the same people.
- The mean gets higher | The mean goes a bit up or a bit down.
- The data gets normal | Bootstrapping does not change the shape.
Q Can a person be <b>missing</b> in a bootstrap sample?
! Some people come two or three times. The sample still has the same size. What must happen to others?
+ Yes, chance decides who is drawn | Another person comes twice in this sample.
- No, all people must be in each sample | Then all samples would be the same.
- Yes, if the answers are strange | Chance decides and not the answers.
- No, everybody is drawn exactly once | This would be drawing without putting back.
Q You draw 5 numbers from 1, 2, 3, 4, 5 with putting back. Which result is <b>possible</b>?
! Count to five numbers. Then check that each number is really in the hat.
+ 2, 2, 3, 5, 5 | Numbers can come more than once.
- 2, 2, 3, 5 | You must draw 5 numbers. These are only 4.
- 1, 2, 3, 4, 6 | There is no 6 in your data.
- 1, 2, 3, 4, 5, 5 | You draw 5 numbers. These are 6.
Q You draw 4 people from Anna, Ben, Carl and Dina with putting back. Which sample is <b>not</b> possible?
! A name can come many times. But every name must be in the hat.
+ Anna, Ben, Carl, Emma | Emma is not in your data.
- Anna, Anna, Anna, Dina | This is possible. One person can come three times.
- Anna, Ben, Carl, Dina | This is possible. All four came once by chance.
- Ben, Ben, Carl, Carl | This is possible. Two people came twice.
Q In one of your samples a very happy customer comes 4 times. What happens to the mean joy in this sample?
! This customer counts four times in this sample. Which way does this pull the mean?
+ It is probably a bit higher than in your data | Other samples will have a lower one. This is the jump that you want to see.
- It must be the same | Each sample is a bit different.
- It is wrong, so this sample must be deleted | All samples count.
- It becomes the final result | You look at all 10,000 samples together.
Q How often can one person appear in one bootstrap sample?
! Each draw is new, and the hat is always full.
+ As often as chance decides | Zero, one, two or more times.
- Exactly once | Then every sample would be the same.
- At most as often as in the real data | In your data everybody is there once. In a bootstrap sample there is no such limit.
- Never | Then the sample would be empty.
Q "Drawing with putting back" and "asking people twice": is this the same?
! How many surveys did Anna fill in?
+ No, the person answered only once | The computer uses the same answer more than once.
- Yes, both need new answers | Bootstrapping uses only old answers.
- Yes, people get a second e-mail | Nobody gets an e-mail.
- No, because people are deleted | Nobody is deleted from your data.

@9-redund ! You need an extra question like "Overall, how good is …?"
Q Which question do you need for the redundancy analysis of "service"?
! Should this question ask about one part of the service, or about all of it?
+ "Overall, how good is our service?" | It asks about the whole thing.
- "How fast was the delivery of your last order?" | This is only one part of service.
- "Do you trust us?" | This is another construct.
- "How old are you?" | This has nothing to do with service.
Q When must you <b>plan</b> the redundancy analysis?
+ Before you send the survey | You need the extra question in it.
- After the results are in | Then the extra question is missing.
- When you write the conclusion | This is far too late.
- Never, the program does it alone | The program needs the answers to the extra question.
Q The path in a redundancy analysis should be 0.708 or higher. Why?
! Square 0.708. You know this trick from the loadings.
+ Then the parts explain at least half of the overall question | 0.708 × 0.708 = 0.50.
- Then p is below 0.05 | The limit is about how strong the link is and not about luck.
- Then the VIF of the parts is below 3, so they do not overlap | VIF is about overlap between the parts.
- Then the sample is big enough | It does not tell you this.
Q What does the redundancy analysis check?
! The parts are on one side, the overall question is on the other side. What does a strong link between them say?
+ If the parts together catch the whole idea | This is convergent validity.
- If the parts of the construct repeat each other too much | This is the VIF. The name "redundancy" is a bit misleading.
- If each part matters | You see this in the weights.
- If two constructs are different | This is HTMT, for reflective constructs.
Q Which one is convergent validity for a <b>formative</b> construct?
! Three of these look if questions agree. Parts of a formative construct do not have to agree.
+ Redundancy analysis | One link to an overall question.
- AVE |
- Cronbach's alpha |
- HTMT |
Q The path in the redundancy analysis is only <b>0.41</b>. What is a likely reason?
! The parts explain only a small share of the overall answer. What could be the reason?
+ An important part of the construct is missing | Your parts do not catch the whole idea.
- The parts are too similar | You would see this in the VIF.
- You drew too many bootstrap samples for a small model | More samples do not lower the path.
- The parts catch the whole idea very well | Then the path would be 0.708 or higher.
Q You forgot the overall question in your survey. What can you <b>not</b> do now?
! Which check compares the parts with a question about the whole thing?
+ The redundancy analysis | You have nothing to link the construct to.
- The VIF check | It only needs the parts.
- The check of the weights | It only needs the model.
- Bootstrapping | It only needs your data.
Q "Good stay" = bed + breakfast + location. What is the overall question?
! It must ask about the whole stay, and it must ask how good it was.
+ "All in all, how good was your stay?" | It asks about the full construct.
- "How good was the bed in your room?" | This is one part.
- "How long was your stay?" | This is not about how good it was.
- "Will you come back?" | This is another construct.
Q For which construct do you do a redundancy analysis?
! You need this check only when the questions do not have to agree. Where is that so?
+ Marketing, built from ads, prices and shops | It is formative.
- Trust, measured with three questions that are similar | It is reflective. You use AVE.
- Joy, with three similar questions | It is reflective. You use AVE.
- Age, with one question | It is a fact.
Q AVE is to reflective like … is to formative.
! AVE shows convergent validity. Which check has this job when the parts do not have to agree?
+ redundancy analysis | Both check convergent validity.
- the VIF | It checks overlap.
- bootstrapping | It gives you p-values for all kinds of constructs.
- Cronbach's alpha | It checks reliability, also for reflective constructs.

@9-weights ! One looks at the part next to the others, one looks at it alone.
Q What does the <b>weight</b> of a formative question show?
+ How much this part adds next to the other parts | The other parts are in the model too.
- How strong the part is alone | This is the loading.
- How much the people agree with this question | You see this in the mean of the answers.
- How many people answered it | It does not count people.
Q What does the <b>loading</b> of a formative question show?
+ How strongly this part alone is linked to the construct | The other parts do not play a role here.
- How much it adds next to the others | This is the weight.
- How strongly this part overlaps with the other parts of it | This is the VIF.
- How much of the outcome this part explains | The loading is about the part and its own construct, not about an outcome.
Q You check a <b>formative</b> question. What do you look at <b>first</b>?
! For a formative part, the first question is: does it add something of its own?
+ Is its weight significant? | If yes, you keep it and you are done.
- Is its loading 0.708 or higher? | This is the first look for reflective questions.
- Is its alpha high? | Alpha is not for formative constructs, and never for one single question.
- Is its mean high? | The mean does not tell you if it matters.
Q You check a <b>reflective</b> question. What do you look at first?
! Careful: this time the question is reflective, so it is a mirror of the construct.
+ Its loading | It should be 0.708 or higher.
- Its weight | This is the first look for formative questions.
- Its VIF | In a reflective construct overlap is normal.
- Its redundancy | This is for a full formative construct.
Q A part has a low weight but a high loading. How can this be?
+ Other parts already do its job | Alone it is important, but next to the others it adds little.
- The program made a mistake | This is common.
- The part has no link to the construct | Then the loading would be low too.
- The people did not answer | Then there would be no loading.
Q Weight 0.45 with p = 0.003. What do you do with this formative question?
! Look at p first. Then remember: the limit 0.708 belongs to the other kind of construct.
+ Keep it | The weight is significant. You are done.
- Check the loading first | You need the loading only when the weight is not significant.
- Delete it, 0.45 is below 0.708 | 0.708 is a limit for loadings and for the redundancy analysis.
- Check the alpha first | Alpha is not for formative constructs.
Q What is another name for the weight of a formative question?
! The arrows between a circle and its boxes belong to one part of the model. Which part?
+ Outer weight | It belongs to the outer (measurement) model.
- Path coefficient | This is between two constructs.
- Inner weight | The link between a question and its construct is in the outer model.
- Eigenvalue | You know this from factor analysis.
Q Why should you check the <b>VIF before</b> the weights?
! Two parts tell the same story. How well can the program share the work between them?
+ With overlap you cannot trust the weights | The model cannot tell which part does the work.
- The VIF is made from the weights | The VIF does not need the weights.
- The weights are only for people | The weights belong to the questions.
- You can get the VIF only for parts with a significant weight | You can get it for every part. It does not need the weights.
Q Delivery has the weight <b>0.55</b> and returns <b>0.12</b>, both significant. What does this say?
! Both are significant. What does the size of a weight tell you?
+ Delivery adds more to service than returns | Both count, but delivery counts more.
- Returns are more important | 0.12 is smaller than 0.55.
- 55% of the people liked the delivery | A weight is not a share of people.
- Delivery and returns overlap | You see overlap in the VIF.
Q Which pair is right?
+ Weight: with the others. Loading: alone | This is the difference in a formative construct.
- Weight: alone. Loading: with the others | You turned it around.
- Weight: people. Loading: questions | Both belong to the questions.
- Weight: before the survey. Loading: after it | Both come from the data.

@9-keepmc ! First the weight: significant? If not, the loading: 0.50 or higher?
Q A formative question: weight <b>not</b> significant, loading <b>0.71</b> (p < 0.001). What do you do?
+ Keep it, the loading is 0.50 or higher | Alone it is important.
- Delete it, the weight is not significant | You stopped too early. Look at the loading.
- Delete it, a loading must be 0.95 | The limit here is 0.50.
- Keep it, weights never matter | They do. You look at them first.
Q A formative question: weight <b>significant</b>, loading <b>0.42</b>. What do you do?
+ Keep it, the weight is significant | You need the loading only if the weight is not significant.
- Delete it, the loading is below 0.50 | The weight comes first, and it is fine.
- Delete it, the loading is below 0.708 | This limit is for reflective constructs.
- Ask the people again | You have all that you need.
Q A formative question: weight not significant, loading <b>0.15</b>, also not significant. What do you do?
+ Think about deleting it | Nothing in the data speaks for it. But check the meaning first.
- Keep it, 0.15 is above 0 | The loading should be 0.50, or at least significant.
- Keep it, weights never matter | They do. And here the loading is weak too.
- Delete the full construct | Only this part is weak.
Q A formative question: weight not significant, loading <b>0.38</b>, but significant. What do you do?
! The weight is not significant and the loading is below 0.50. But the loading is more than luck. Is this a clear case?
+ It is a case in between, your theory decides | You may delete it, but you may also keep it.
- You must delete it | You may, but you do not have to.
- You must keep it | You may, but you do not have to.
- Turn it into a reflective question | The type depends on the meaning and not on a number.
Q Which formative question is <b>safe</b> after the first look?
+ Weight 0.33, p = 0.01 | The weight is significant.
- Weight 0.06, p = 0.52 | The weight is not significant. Now look at the loading.
- Weight 0.10, p = 0.31 | The weight is not significant. Now look at the loading.
- Weight 0.02, p = 0.88 | The weight is not significant. Now look at the loading.
Q Which limit for the <b>loading</b> do you use when a formative weight is not significant?
! It is lower than the limit that you know from reflective questions.
+ 0.50 | At or above it you keep the question.
- 0.708 | This is for reflective constructs.
- 0.90 | This is a limit for HTMT.
- 1.96 | This is the limit for t.
Q A friend deletes a formative question with a loading of 0.61, "because 0.61 is below 0.708". What did your friend mix up?
! Where does the limit 0.708 belong? And which kind of question is this?
+ Reflective and formative rules | For formative questions you first look at the weight, and then at the limit 0.50.
- Weight and mean | The mean plays no role here.
- People and questions | Your friend looked at a question. This part was right.
- Nothing | 0.708 is not the limit here.
Q Two weak parts. A: loading 0.66. B: loading 0.09, not significant. Both weights are not significant. Which one stays?
+ A | Its loading is 0.50 or higher.
- B | Nothing in the data speaks for it.
- Both must go | A is important alone.
- Both must stay | B has nothing that speaks for it. Check only if you lose meaning.
Q When do you <b>not need</b> to look at the loading of a formative question?
! There are two steps. When are you finished after the first one?
+ When its weight is significant | Then you keep it and you are done.
- When its weight is not significant | Then you do need the loading.
- When its VIF is high | Then you first solve the overlap.
- Never, you always need it | You need it only when the weight is not significant.
Q The weight has a t-value of <b>2.8</b> (two-sided, limit 1.96 for 5%). What do you do with the question?
! Is 2.8 above the limit in the question? What does this say about the weight?
+ Keep it | 2.8 is above 1.96, so the weight is significant.
- Look at the loading | You need this only if t is below 1.96.
- Delete it | The weight is significant, so the part matters.
- Check if 2.8 is below 5 | 5 is the limit for the VIF.

@9-content ! The parts build the construct.
Q What does <b>content validity</b> mean?
+ The questions cover all parts of the idea | Nothing important is missing.
- The people are content | It is about the content of the questions and not about being happy.
- The questions agree with each other very strongly | This is reliability.
- The weights are all equal | They can be different.
Q "Service" = delivery + returns + staff. Staff has a weak weight. What is the risk if you delete it?
+ Service no longer covers how the staff act | An important part of the idea is gone.
- The sample gets smaller | The people stay the same.
- Alpha gets lower than the limit of 0.70 | Alpha is not for formative constructs.
- The weights of the other parts become useless | They change a little, but you can still use them.
Q Your theory says that <b>safety</b> is a part of quality. The numbers for it are weak but in between. What is a good choice?
! The numbers do not decide. What else do you know about safety?
+ Keep it, because the theory needs it | The meaning counts, not only the numbers.
- Delete it, because the numbers always decide | For formative parts the meaning is very important.
- Give it another name | The name does not change what it measures.
- Move it to another construct | It belongs to quality, says your theory.
Q How can you get good content validity <b>before</b> the survey?
! Who already knows a lot about this idea?
+ Read earlier studies and ask experts which parts belong to the idea | Then you do not forget a part.
- Calculate the AVE | You have no data yet, and AVE is not for formative constructs.
- Ask only one question | One question cannot cover all parts.
- Take the parts that are easiest to ask, and drop all of the others | Then important parts can be missing.
Q Which list has the <b>best</b> content validity for "a good app"?
! Count the different sides of "a good app" in each list. The same thing in other words counts once.
+ Speed, look, safety, easy to use | It covers many different parts.
- Speed, how fast it opens, how fast it loads | All three are about speed.
- Look, colours, pictures | All three are about how it looks.
- Speed | This is only one part.
Q A part is weak in the numbers, and another part already covers the same meaning. What can you do?
! What do you lose when the other part says the same thing?
+ Delete it, no meaning is lost | This is a good case for deleting.
- Keep it, you may never delete a part | You may, if the meaning stays complete.
- Delete both | Then the meaning would be lost.
- Add a third one with the same meaning | This only gives you more overlap.
Q Numbers or meaning: who has the last word when you delete a <b>formative</b> part?
! The program does not know what the words mean. Do you?
+ Meaning, after you looked at the numbers | The parts build the construct.
- Only the numbers | Then you may lose an important part.
- The program, because it knows the numbers best | The program does not understand the meaning.
- The people who answered | They only gave the answers.
Q Your construct "healthy life" has sport, sleep and food. An expert says: "Smoking is missing." Which problem is this?
! The expert does not talk about numbers. Something that belongs to the idea is not there.
+ Content validity | A part of the idea is not covered.
- Reliability | This is about questions that agree with each other.
- Too much overlap | A part is missing. Nothing is double.
- Too few bootstrap samples | This has nothing to do with the parts.
Q Can a statistics program tell you if an important part is <b>missing</b>?
! The program sees only the questions that you asked.
+ Not directly, you must know the topic | It can only judge the parts that you measured.
- Yes, it writes the name of the part | It does not know your topic.
- Yes, with alpha | Alpha asks if the questions agree.
- No, because parts are never missing | They often are.
Q You delete "easy returns" and the report still says "service". What should you do?
! The name now promises more than you measured. What is honest?
+ Tell the reader that returns are not included | Then everybody knows what "service" means here.
- Nothing, nobody will notice | A report must be honest.
- Write that the returns of this shop are bad | You did not find this.
- Call the construct "returns" | This is just the part that is gone.

@9-mix
* HTMT below 0.85 | 0 | HTMT needs questions that belong together inside each construct. | The parts of a formative construct do not have to go together, so HTMT makes no sense there.
* Composite reliability of 0.70 to 0.90 | 0 | It asks if the questions agree. In a reflective construct they should. | The parts of a formative construct do not have to agree, so you never use reliability there.
* #red An extra question like "Overall, how good is it?" | 1 | You need it for the redundancy analysis. | For a reflective construct you use the AVE. You do not need the extra question.
* Loading of 0.50 or more, if the weight is not significant | 1 | This is the second look at a formative question. | For a reflective question the limit is 0.708, and you do not start with the weight.
* Fornell-Larcker: root of the AVE above the correlations | 0 | It is made from the AVE, and this is for reflective constructs. | There is no useful AVE for a formative construct. So this check does not work there.
* The questions should <b>not</b> repeat each other | 1 | Each part should bring something of its own. | In a reflective construct the questions say nearly the same, and this is wanted.
* The questions should be able to replace each other | 0 | They all show the same idea. | In a formative construct each part is different, so they cannot replace each other.
* #red Path of 0.708 or more to one overall question | 1 | This is the redundancy analysis. | For a reflective construct you look at the AVE for this.
* A question with a loading below 0.40 must always go | 0 | This is the rule for reflective questions. | In a formative construct you first look at the weight, not at the loading.
* All parts of the idea must be covered | 1 | The parts build the construct, so a missing part changes the meaning. | In a reflective construct the questions can replace each other. One less does not change the meaning much.
`;
