// Other versions of the questions in unit 12. How to write them: see parse() in ../variations.js
export default String.raw`
%IPMA = IPMA shows a manager which driver to improve first. That is not what is asked here.
%MICOM = MICOM checks if a construct means the same in groups that you already know. That is not what is asked here.
%MGA = MGA compares the paths between groups that you already know. That is not what is asked here.
%FIMIX-PLS = FIMIX-PLS looks for groups that you do not know yet. That is not what is asked here.

@12-ipmaaxes ! Importance is about the effect. Performance is about how good you are today.
Q In an IPMA, service has a <b>high importance</b> and a <b>low performance</b>. What does the manager do?
+ Start with service | It matters a lot, and there is much room to get better.
- Leave service alone | It matters a lot and is not good yet.
- Stop the service | It matters a lot for the outcome.
- Ask fewer people about service | This does not make the service better.
Q In an IPMA, design has a <b>low importance</b> and a <b>high performance</b>. What does this mean?
! Look at both words: how much does it matter, and how good is the firm already?
+ The firm is good at something that matters little | More money for design will not help the outcome much.
- The firm must work on design first | It is already good and matters little.
- Design is the most important driver of all of them | Its importance is low.
- Customers hate the design | The performance is high, so they like it.
Q What does <b>importance</b> mean in an IPMA?
! It is about how much the outcome moves when this construct moves, over all ways.
+ The total effect on the outcome | Direct effect plus indirect effects.
- The average score from 0 to 100 | This is performance.
- The number of people who find it important | It comes from the paths of the model. You do not ask people for it.
- The p-value | It does not tell you how much something matters.
Q What does <b>performance</b> mean in an IPMA?
! It says how good the firm is today. Where do you see this: in the arrows or in the answers?
+ The average score, turned into 0 to 100 | It shows how good you are today.
- The total effect on the outcome | This is importance.
- The profit of the firm | It comes from the survey answers.
- The R² of the model | It is about one construct and not about the model.
Q The average trust is <b>4</b> on a scale from 1 to 7. How high is the performance?
! The lowest answer, 1, becomes 0. The highest answer, 7, becomes 100. Where is 4?
+ 50 | (4 − 1) ÷ (7 − 1) × 100 = 50. This is just in the middle.
- 57 | You took 4 ÷ 7. The scale starts at 1, so take away 1 first.
- 40 | You took 4 × 10. Use (4 − 1) ÷ (7 − 1) × 100.
- 4 | You must turn it into a scale from 0 to 100.
Q Price: importance 0.45, performance 35. Service: importance 0.44, performance 90. Where do you start?
! The importance is nearly the same. Where is more room to get better?
+ Price | Both matter the same, but price has much more room to get better.
- Service | It is already at 90. There is little left to win.
- Both at the same time | The money is better spent on price first.
- None of them | Both matter a lot, and price is weak.
Q Price: importance 0.50, performance 40. Colour: importance 0.03, performance 20. Where do you start?
! Performance is low for both. Where does it help more to get better?
+ Price | Colour is weaker today, but it hardly matters for the outcome.
- Colour, it has the lowest performance | Its importance is close to 0. Getting better there brings nothing.
- Both the same | Price matters much more.
- None of them | Price matters a lot and is only at 40.
Q Why is it not enough to look only at the <b>paths</b> when you give advice?
+ Maybe the firm is already very good at the most important thing | Then there is little left to win.
- Paths are always wrong, so a manager should never look at them | They tell you what is important. This is half of the story.
- A manager cannot read numbers | This is not the reason.
- Paths only work for people | Paths are links between constructs.
Q Which question does an IPMA answer?
! Which question asks for advice about where to put your time and money?
+ What should we improve first? | It shows importance and performance in one map.
- Are the two countries different? | MGA compares two groups. IPMA does not compare groups.
- Are there hidden groups? | FIMIX-PLS looks for hidden groups. IPMA does not look at groups.
- Do the questions agree? | This is reliability.
Q A performance of <b>100</b>. What does this mean?
! Think of the scale from 1 to 7. Which answer becomes 0, and which one becomes 100?
+ All people gave the highest answer | There is no room left to get better.
- 100 people answered this question | It is a score and not a number of people.
- The effect is 100% | This would be about importance.
- The model is perfect | It says nothing about the model.

@12-mga ! You need a p-value for the difference.
Q Path in Spain 0.40, in Norway 0.22. The p-value <b>of the difference</b> is 0.02. What do you say?
! Compare this p-value with the normal level of 5%. Which question does it answer?
+ The paths are really different | 0.02 is below 0.05, and you tested the difference itself.
- The paths are the same | p is small, so luck is not a good explanation.
- The effect in Norway is not significant | You are not told this. The p-value is for the difference.
- Spain has more people | You are not told this.
Q Path in Spain 0.40, in Norway 0.22. The p-value <b>of the difference</b> is 0.31. What do you say?
! Compare this p-value with the normal level of 5%. Which question does it answer?
+ You cannot say that the countries differ | A gap like this can easily come from luck.
- The effect is stronger in Spain, 0.40 is bigger | It is bigger in your sample, but this can be luck.
- The effect in both countries is 0 | The p-value is for the difference and not for the paths.
- It is proven that both paths are the same | A big p never proves that two things are equal.
Q What does <b>MGA</b> compare?
! The A stands for analysis, the G for group. What do you want to compare in a PLS model?
+ Paths between groups | For example Germany and Poland.
- Means between groups | For this you use a t-test or ANOVA.
- Questions in one group | For this you use loadings and reliability.
- Importance and performance | This is an IPMA.
Q What does the <b>permutation test</b> do?
! It pretends that the country does not matter. How can a computer do that with the people you have?
+ It mixes the people of both groups again and again | So you see how big a gap comes from luck alone.
- It asks new people in both groups | It only uses your data.
- It deletes one of the groups | Both stay.
- It makes both groups exactly the same size | It mixes the people. The sizes stay as they are.
Q In 1,000 mixed rounds only <b>8</b> had a gap as big as yours. What does this mean?
! Luck alone gives such a gap in 8 of 1,000 rounds. Is that often?
+ Your gap is hardly luck | 8 of 1,000 is 0.8%. This is far below 5%.
- Your gap is probably luck | Then many rounds would have such a gap.
- You need 992 more people | It is about rounds and not about people.
- The paths are both 0 | It is about the gap between them.
Q Path in A: p = 0.04. Path in B: p = 0.06. A friend says: "So the groups are different." What do you say?
! How far apart are 0.04 and 0.06? And do they say anything about the gap between the two paths?
+ 0.04 and 0.06 are nearly the same, so test the difference | One is just below and one just above the limit.
- Right, because only the path in country A is significant | This does not show a difference.
- Right, 0.06 is bigger | You must compare the paths and not the p-values.
- Wrong, because groups are never different | They can be. You must test it.
Q You want to know if ads work better for men than for women. You have asked for the sex of each person. What do you use?
! You already know who belongs to which group. And you want to compare a path.
+ MGA | You know the groups and want to compare a path.
- FIMIX-PLS |
- IPMA |
- Factor analysis | It groups questions and does not compare paths.
Q What must you check <b>before</b> an MGA?
! You can only compare the same thing with the same thing.
+ That the construct means the same in both groups | You use MICOM for this.
- That both paths are significant | This is not needed.
- That there are hidden groups inside of the data | For MGA you know the groups.
- That one country is richer | This does not matter for the test.
Q Poland has 40 people, Germany 900. The path 0.20 is significant only in Germany. What is a likely reason?
! Think of power. Which group makes a small effect harder to see?
+ There are too few people in Poland | The same path can be missed in a small group.
- People in Poland trust less on average | A path is not about how much trust there is.
- The path is stronger in Germany | It is 0.20 in both. The number of people is not the same.
- The questions had other words in Poland | Maybe, but nothing here says this. The number of people is enough to explain it.
Q How do you write the result of an MGA in a careful way?
+ "The effect is stronger in Spain (difference 0.18, p = 0.02)." | You give the difference and its p-value.
- "The effect is significant in Spain and not in Norway, so they differ." | This does not test the difference.
- "Spain is better." | A stronger path is not better. It is just stronger.
- "The countries are proven to be different." | "Proven" is too strong.

@12-micom ! Remember "equivalence" from unit 1.
Q Why must you run MICOM <b>before</b> you compare two countries?
+ Else you may compare two different things | The questions could mean something else in the other country.
- Else the program cannot calculate the paths of both groups | It can, but the result can be wrong.
- Else you have too few people | MICOM does not change the number of people.
- Else the paths are not significant | MICOM does not change the paths.
Q What is <b>measurement invariance</b>?
+ The construct is measured in the same way in both groups | Then you can compare.
- All the people in both groups give the same answers to the questions | People can answer in very different ways.
- The result never changes | It is about two groups and not about time.
- Both groups have the same size | The size may be different.
Q In step 1 of MICOM (<b>configural</b>) you check if …
! Step 1 is the easiest one. You can check it before you calculate anything.
+ both groups got the same questions and the same settings | You also clean the data in the same way.
- both groups have the same average | This is step 3.
- both paths are the same | This is MGA.
- there are hidden groups inside of the two groups | This is FIMIX-PLS.
Q In step 2 of MICOM (<b>compositional</b>) you check if …
! The construct is a mix of its questions. What should be the same in both groups?
+ the construct is built in the same way in both groups | The two lists of scores should have a correlation of about 1.
- both groups got the same questions | This is step 1.
- both groups have the same average and spread | This is step 3.
- both groups are equally big | This is not a part of MICOM.
Q In step 3 of MICOM you check if …
! Step 1 was about the questions, step 2 about how the construct is built. What else can be different between two groups?
+ averages and spread are about the same in both groups | You need this only if you want to pool the data.
- both groups got the same questions | This is step 1.
- the construct is built in the same way | This is step 2.
- the path from trust to loyalty is the same in both groups | This is MGA.
Q Germans clean missing answers by deleting people, the Polish team fills in the mean. Which step of MICOM is <b>broken</b>?
! The two teams did not work in the same way before they calculated. Which step looks at this?
+ Step 1 | Both groups need the same rules for the data.
- Step 2 | Here you compare how the construct is built from the questions.
- Step 3 | Here you compare averages and spread.
- None | The rules must be the same in both groups.
Q "Service" in Denmark means fast, in Italy it means friendly. Which method finds this problem?
! The two countries do not think of the same thing. Which tool checks if a construct means the same?
+ MICOM | The construct is not built in the same way.
- MGA |
- IPMA |
- Bartlett's test | It belongs to factor analysis.
Q MICOM fails at step 2. What do you do?
! Step 2 says that the construct is not the same thing in both countries.
+ Do not compare the paths | You would compare two different things.
- Compare the paths, but say it in the report | Saying it does not help. The construct is not the same in both groups.
- Pool the data | For this you need all three steps.
- Delete one country and compare | With one country there is nothing to compare.
Q In step 2, the correlation of the two lists of scores is <b>0.97</b>, and the permutation test gives <b>p = 0.01</b>. What does this say?
! The test asks: is the correlation really lower than 1? A small p says yes.
+ Step 2 failed, so do not compare the paths | p is below 0.05, so 0.97 is really lower than 1. The construct is not built in the same way.
- Step 2 is OK, because p is below 0.05 | For a path a small p is what you want. Here it is the other way round: you want 0.05 or higher.
- Step 2 is OK, because 0.97 is above 0.95 | There is no such limit. The permutation test decides.
- The paths are different in the two groups | This is a question for MGA. Step 2 looks at how the construct is built.
Q In step 2, the correlation of the two lists of scores is <b>0.999</b>, and the permutation test gives <b>p = 0.40</b>. What does this say?
! The test asks: is the correlation really lower than 1? What does a big p say?
+ Both groups build the construct in the same way | 0.999 is not really lower than 1 (p is above 0.05), so step 2 is OK.
- Step 2 failed, because p is above 0.05 | Here you want a high p. A p below 0.05 would mean that the correlation is really lower than 1.
- Both groups have the same average on this construct | You see this in step 3.
- 99.9% of the people agree | It is a correlation of scores.
- The path is 0.999 | It is not a path.

@12-micom2 ! Partial = steps 1 and 2. Full = all three.
Q Which MICOM steps must be OK before you may <b>pool</b> the data (put it in one file)?
+ All three steps | This is full invariance.
- Steps 1 and 2 | This is enough to compare paths, but not to pool.
- Only step 1 | The same questions alone are not enough.
- Only step 3 | You need steps 1 and 2 as well.
Q What is <b>partial</b> invariance?
! "Partial" means that something is still missing. Which step is the hardest one to pass?
+ Steps 1 and 2 are OK | You may compare the paths.
- Only step 1 is OK | Then you may not compare yet.
- All three steps are OK | This is full invariance.
- Only one of the two groups is OK | MICOM always compares both groups.
Q What is <b>full</b> invariance?
! "Full" is the opposite of "in part".
+ All three steps are OK | You may compare the paths and also pool the data.
- Steps 1 and 2 are OK | This is partial invariance.
- Both groups have the same number of people | The size is not a part of MICOM.
- All paths are the same | You test this with MGA.
Q Step 1 OK, step 2 OK, step 3 <b>not</b> OK. What may you do?
+ Compare the paths, but not pool the data | This is partial invariance.
- Nothing | You are too strict. For paths, steps 1 and 2 are enough.
- Pool the data, but not compare | For pooling you need step 3.
- Both | For pooling you need step 3.
Q Why do you need <b>step 3</b> to pool the data?
! In one file, nobody sees who comes from where. What happens if one country always gives higher numbers?
+ A gap between the countries could look like an effect | If one country gives higher answers everywhere, links appear that are not there.
- The file gets too big | The size of the file is no problem.
- The paths must be the same in both countries | You test this with MGA.
- Step 3 makes the averages equal | It only checks them.
Q Denmark has a higher average of trust than Greece. Steps 1 and 2 are OK. May you compare the <b>paths</b>?
! Which step is about averages? Do you need this step for paths?
+ Yes | A different average is a problem only for pooling.
- No, the averages must be the same | This is step 3. You need it only for pooling.
- No, you must delete Greece | Nothing is wrong with Greece.
- Only if both have 500 people | There is no such rule.
Q Step 1 fails. Do you go on to step 2?
! The steps build on each other, like the floors of a house.
+ No, the groups did not even get the same thing | Each step needs the one before.
- Yes, because step 2 repairs what went wrong in step 1 | A later step cannot repair an earlier one.
- Yes, only step 3 counts | You need the steps in order.
- Yes, but only for the bigger group | MICOM always compares both groups.
Q "Pooling" means …
! Think of water from two rivers that runs into one pool.
+ to put the data of both groups in one file | For this you need full invariance.
- to compare the same path in two groups | This is MGA.
- to delete the bad questions | This is a check of the measurement.
- to check the averages and the spread in both groups | This is step 3 of MICOM. You need it before you pool.
Q You want to run <b>MGA</b>. Which result of MICOM is the least that you need?
! MGA compares paths. It does not put the data together.
+ Partial invariance | Steps 1 and 2.
- Full invariance | This is more than you need.
- No invariance | Then you would compare two different things.
- Only the same number of people | This is not a part of MICOM.
Q How many steps does MICOM have, and how many do you need to compare paths?
! There is one step for the questions, one for how the construct is built and one for averages and spread. Which of them do you need for paths?
+ 3 steps, and you need the first 2 | Configural and compositional.
- 3 steps, and you need all 3 | You need all 3 only for pooling.
- 2 steps, and you need both | MICOM has 3 steps.
- 3 steps, and you need only the last | You need the first two.

@12-hoc ! Count the arrows.
Q Quality has <b>3 parts</b>. Each part has an arrow to <b>3 outcomes</b>. How many arrows do you save with one big construct for these links?
+ 6 | 3 × 3 = 9 arrows become 3. You save 6.
- 9 | This is the number before. After it there are still 3.
- 3 | This is what is left. You save 9 − 3.
- 0 | One big construct needs fewer arrows to the outcomes.
Q What is a <b>higher-order construct</b>?
! "Order" is like a floor in a house. What stands on the floor below?
+ A big construct made of smaller constructs | For example service quality = speed + kindness + knowledge.
- The construct with the strongest path in the model | It is not about how strong it is.
- The first construct in the model | It is not about the place.
- A question with a very high loading | It is made of constructs, not of one question.
Q Which one is a good example of a higher-order construct?
! Look for something big that has several parts, and each part is a construct too.
+ "Brand image", made of price image, quality image and style image | Three parts, each with its own questions.
- "Age", measured with one question | This is one simple fact.
- "Loyalty", a construct that has three different outcomes in the model | Outcomes are not parts.
- "Germany", with 200 people | This is a group of people.
Q What do you need <b>first</b> if you want to build a higher-order construct?
! The parts must fit together in their meaning. The numbers alone cannot tell you this. What can?
+ A theory that says that the parts belong together | Else you just throw things together.
- At least 10,000 people who answered all of the questions | There is no such rule.
- Two countries | One is enough.
- A model without outcomes | It normally has outcomes.
Q What must you still check when you use a higher-order construct?
! A house needs good bricks. Is it enough to look only at the bricks?
+ The small ones and the big one | Both must be measured well.
- Only the small ones, not the big one | The big one needs a check too.
- Only the big one | The small ones need a check too.
- Nothing | Every construct needs a check.
Q Your model has 25 arrows, and nobody understands the drawing. What could help?
! How can you say the same thing with fewer arrows, without losing the outcome?
+ Put parts that belong together into one bigger construct | Then there are fewer arrows.
- Show the reader only the arrows that are significant | The reader must see the whole model, also what did not work.
- Delete the outcome, so that fewer arrows are left | You want to explain it.
- Add a moderator for each arrow | This makes it even harder.
Q What do you <b>lose</b> when three parts become one big construct?
! Before, each part had its own arrow. What did these arrows tell you?
+ You no longer see the effect of each single part on the outcome | You see only the effect of the big one.
- Half of the people | The people stay.
- The answers to all the questions about the three single parts | The answers stay.
- The outcome | The outcome stays.
Q Speed, kindness and knowledge have a VIF problem as predictors of loyalty. Why can a higher-order construct help?
! VIF compares predictors that point at the same outcome. How many are left now?
+ The three become only one predictor | One predictor cannot overlap with itself. (If the big one is formative, still check the VIF of its parts.)
- It deletes the questions with a high VIF | No question is deleted.
- It makes loyalty smaller | The outcome stays the same.
- It makes the VIF bigger | There is less overlap between predictors now.
Q When is a higher-order construct a <b>bad</b> idea?
! One big circle says: "these things belong together". When is that not true?
+ When the parts have nothing to do with each other | There must be a theory for it.
- When the model has many arrows | Then it is a good idea.
- When each of the parts has its own questions | This is just how it should be.
- When the model is hard to read | Then it is a good idea.
Q Four parts with an arrow to <b>one</b> outcome make 4 arrows. How many with one big construct?
+ 1 | One arrow from the big construct to the outcome.
- 4 | This is the number before.
- 5 | You added one. Count only the arrow from the big construct to the outcome.
- 0 | The big construct still needs one arrow.

@12-fimix ! Do you know the groups, or are they hidden?
Q You know the <b>age</b> of each person and want to compare young and old. What do you use?
+ MGA | You know who belongs to which group.
- FIMIX-PLS |
- IPMA |
- Bootstrapping of the AVE | This does not compare groups.
Q What does <b>unobserved heterogeneity</b> mean?
! "Unobserved" means not seen. "Heterogeneity" means difference. What is different, and nobody has seen it?
+ There are hidden groups with different paths | Nobody told you about them.
- The errors spread out like a fan from left to right | This is heteroskedasticity.
- Some people did not answer | These are missing answers.
- The countries are different | You know the countries, so they are not hidden.
Q What does FIMIX-PLS help you to find out?
! Three of these belong to other tools. For which one do you have no other tool?
+ How many hidden groups there are | Then you can look at who they are.
- Which driver to improve first | An IPMA answers this. It shows what is important and how good you are today.
- If two countries measure the same | This is MICOM.
- If a question has a high loading | This is a check of the measurement.
Q "Price hunters" and "brand lovers" are in <b>every</b> country. Why does it not help to compare the countries?
! You compare Germany with Poland. Who is in Germany, and who is in Poland?
+ Both types are mixed in each country | The difference is not between the countries.
- Countries can never be compared | They can, but here this is not where the difference is.
- There are too many countries | The number is not the problem.
- Price hunters do not answer surveys | Nothing says this.
Q FIMIX-PLS tells you: there are 2 groups. What do you do <b>next</b>?
! The method gives you groups, but no names for them. What would a manager ask now?
+ Find out who is in the groups, for example by age or income | Only then can the firm use it.
- Delete the smaller group | It can be very important.
- Stop, because you now know everything about these groups | You know that there are two groups, but not who they are.
- Mix the groups again | Then you are back at the start.
Q Which question fits FIMIX-PLS?
+ "Could our customers be of several types that we have not thought of?" | It looks for hidden groups.
- "Do men and women differ?" | You know these groups. Use MGA.
- "Is trust important and weak?" | This is IPMA.
- "Do Danes and Swedes understand the question in the same way?" | This is MICOM.
Q Known groups or hidden groups: which pair is right?
! One method needs to know the groups before it starts. The other one looks for them.
+ Known: MGA. Hidden: FIMIX-PLS | This is the difference.
- Known: FIMIX-PLS. Hidden: MGA | You turned it around.
- Known: IPMA. Hidden: MICOM | IPMA does not look at groups, and MICOM needs known groups.
- Both: MGA | For MGA you must know the groups.
Q Why is one model for <b>all</b> customers sometimes wrong?
! Are all people moved by the same things? Think of price hunters and brand lovers.
+ Different types can react in different ways | The average fits nobody.
- A model may never have more than 100 people | There is no such rule.
- Every customer needs an own model | Then there would be only one dot for each model.
- One model has too few arrows | The number of arrows is not the problem.
Q A path is 0.00 for all people together. You are surprised, because your theory is strong. What could you check?
! Something may be there and still not be seen. Think of plus and minus.
+ If there are hidden groups with opposite effects | A plus and a minus can cancel out.
- If the path changes when you take a level of 10% | The level only changes the judgement. The path stays the same.
- If 0.00 is above 0.708 | This is the limit for loadings.
- If the outcome overlaps with itself, with the VIF | The VIF is about predictors that overlap, not about the outcome.
Q Which step comes <b>after</b> you have turned hidden groups into known ones?
! Now you know who is in which group. What was the tool for known groups?
+ You can compare their paths, for example with MGA | Now you know who belongs where.
- You ask all people again | You already have the data.
- You delete the model | You can use it for each group.
- You use only the biggest group and forget the others | Then you lose what you have found.

@12-hidden ! What do you get if you mix plus and minus?
Q Group A: path +0.50. Group B: path −0.50. Both groups have the same size. What do you see in the <b>full sample</b>?
+ About 0 | The plus and the minus cancel out.
- About 1.00 | They have opposite signs, so they do not add up like this.
- About 0.50 | This is only group A.
- About −0.50 | This is only group B.
Q A long guarantee makes careful people buy <b>more</b> and makes bargain hunters buy <b>less</b> (they fear a high price). What will the full sample show?
+ Maybe no effect at all | The two groups pull in opposite directions.
- A strong plus, because the careful people buy more | The minus of the second group takes it away.
- A strong minus, because the bargain hunters buy less | The plus of the first group takes it away.
- Two effects | One model for all shows only one number.
Q "Our effect is not significant, so nobody cares about it." When can this be <b>wrong</b>?
+ When two groups react in opposite ways | Many people care, but the effects cancel out.
- Never, because "not significant" means that nobody cares | Hidden groups can hide strong effects.
- When the sample is very big | A big sample makes luck smaller. It is not the reason why a real effect is hidden.
- When p is below 0.05 | Then the effect would be significant.
Q You find: price has +0.38 for luxury buyers and −0.42 for students. What do you tell the firm?
! One group likes a high price, the other one does not. Is one answer good for both?
+ Use different prices or products for the two groups | They react in opposite ways.
- Price does not matter | It matters a lot in both groups.
- Raise all the prices, because luxury buyers like it | This would hurt the sales to students.
- Lower all the prices | This would hurt the sales to luxury buyers.
Q Group A: +0.60 (100 people). Group B: 0.00 (100 people). What do you see in the full sample?
! Both groups have the same size. So take the average of the two paths.
+ Something in the middle, about 0.30 | It fits neither A nor B.
- 0.60, because the strongest group always wins | This is only group A.
- 0.00 | This is only group B.
- −0.60 | No group has a minus.
Q What is the main lesson of <b>hidden groups</b>?
! One number stands for all people. What can it not show?
+ The average can hide what really happens | Look if there are different types of people.
- The average is always enough | It can hide two strong effects.
- Bigger samples do not have any groups | They can have them too.
- Groups are always countries | They can be types that go across all countries.
Q Sweet lovers rate a drink 7, others rate it 1. The mean is 4. What would be a <b>bad</b> idea?
! How many people really gave a 4?
+ To say "people find it OK" | Nobody gave a 4. There are two groups.
- To look at the two groups | This is a good idea. You had to find the bad one.
- To sell it to sweet lovers | This is a good idea. You had to find the bad one.
- To make a second drink for the others | This is a good idea. You had to find the bad one.
Q After you split the sample, both groups have strong effects. What happened to the people?
! You sorted the people in another way. What else did you change?
+ Nothing, they are the same people as before | You just look at them in another way.
- They changed their answers after the first model | The answers are the same.
- Half of them were deleted | You only split them into two groups.
- New people came | You use the same data.
Q In which case do hidden groups do the <b>most</b> damage to your result?
! In which case is the average farthest away from both groups?
+ One group has a plus, the other a minus | Then you may see nothing at all.
- Both groups have nearly the same path | Then one model fits both.
- All the people are the same type | Then there are no hidden groups.
- Both groups have a strong plus | Then the full sample also shows a plus.
Q Full sample: 0.02, not significant. What do you do before you write "no effect"?
+ Think if there could be different types of people | Tools like FIMIX-PLS can help.
- Write "strong effect" | You did not find this.
- Delete some people, until the effect becomes significant | This would be cheating.
- Change the level to 50% | This would be cheating.

@12-micomread
* The two countries got different questions | 0 | Step 1 already failed. You would compare two different things. | To compare the paths, step 1 and step 2 must be OK. Here step 1 failed. | To pool, all three steps must be OK. Here already step 1 failed.
* Same questions, but the construct is built in another way | 0 | Step 2 failed. | To compare the paths, step 2 must be OK too. | To pool, all three steps must be OK. Here step 2 failed.
* Same questions, built in the same way, but the averages are different | 1 | Steps 1 and 2 are OK: partial invariance. | You are too strict. Different averages are a problem only for pooling. | For pooling, the averages must be about the same too. They are not.
* Same questions, built in the same way, same averages and spread | 2 | All three steps are OK: full invariance. | All checks are passed. Nothing stops you. | This is right, but you may do even more: step 3 is OK too.
* Partial invariance | 1 | Steps 1 and 2 are OK. This is enough for the paths. | Partial means that steps 1 and 2 are OK. This is enough for the paths. | For pooling you need full invariance.
* Full invariance | 2 | All three steps are OK. | Full means that all three steps are OK. | This is right, but with full invariance you may also pool.
* Only step 1 is OK | 0 | The same questions alone are not enough. | You also need step 2 for this. | You need all three steps for this.
* Built in the same way, but the spread is different | 1 | Only step 3 failed. This is enough for the paths. | A different spread is a problem only for pooling. | For pooling, the spread must be about the same too. It is not.
* In step 2 the correlation of the scores is only 0.60 (p < 0.001) | 0 | It should be about 1. The small p says that it is really lower. So step 2 failed. | For this, the correlation should be about 1. | For this, all three steps must be OK. Step 2 failed.
* Steps 1 and 2 OK, and also the same averages and spread | 2 | This is all three steps. | All checks are passed. Nothing stops you. | This is right, but you may do even more: step 3 is OK too.

@12-tool
* Is the path from ads to buying stronger for men than for women? | 2 | You know the groups and compare a path.
* Do Danes and Greeks understand the trust questions in the same way? | 1 | You check if the construct means the same in both.
* We have money for one thing. Is it price, service or design? | 0 | The map shows what is important and not good yet.
* Are there types of buyers that nobody has told us about? | 3 | It looks for hidden groups.
* May we put the data of both countries in one file? | 1 | For this, all three steps of MICOM must be OK.
* Service matters a lot. But are we already good at it? | 0 | The map shows importance and performance together.
* Young and old: is the effect of price really different? | 2 | You know the groups and test the difference of the paths.
* The effect is zero in the full sample. Do two hidden groups cancel out? | 3 | It helps you to find hidden groups.
* How many hidden groups are in our data? | 3 | This is the main job of FIMIX-PLS.
* What do we check before we compare the paths of two countries? | 1 | First you must know that you measure the same thing.
`;
