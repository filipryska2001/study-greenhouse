// Other versions of the questions in unit 13. How to write them: see parse() in ../variations.js
export default String.raw`
%Upper left = Upper left means low X and high Y. That does not fit here.
%Upper right = Upper right means high X and high Y. That does not fit here.
%Lower left = Lower left means low X and low Y. That does not fit here.
%Lower right = Lower right means high X and low Y. That does not fit here.

@13-logic ! Think of flour and cake.
Q Flour is <b>necessary</b> for a cake. What does this mean?
! Test each sentence in a real kitchen. Which one is always true?
+ No flour, no cake | Without it, the cake cannot happen.
- Flour alone makes a cake | This would be sufficient. You also need eggs, sugar and an oven.
- More flour gives a better cake | This is "more gives more". Necessary is something else.
- Sugar can replace the flour | A necessary condition cannot be replaced.
Q Which sentence is the question of <b>NCA</b>?
! NCA looks for the must-have, not for the average.
+ Can Y happen without X? | If not, X is necessary.
- Does more X give more Y on average? | This is the question of regression and PLS-SEM.
- Which people are alike? | This is the question of cluster analysis.
- Do the questions agree with each other? | This is the question of reliability.
Q Which sentence is the question of <b>regression</b>?
! Regression draws a line through the middle of the dots.
+ Does more X give more Y on average? | It looks at the average.
- Can Y happen without X? | This is the question of NCA.
- Is X enough alone? | This is about sufficient.
- Is the upper left corner empty? | This is a look at the plot for NCA.
Q "Speaking the language is necessary for this job." You speak it well. What do you know?
+ You may get the job, but it is not promised | Necessary makes it possible and does not promise it.
- You will get the job, because you have what is necessary | This would be sufficient.
- You will not get the job | You have what is needed. It is possible.
- The language does not matter | Without it you cannot get the job.
Q What is another word for a necessary condition?
! Think of a bottle. What decides how fast the water comes out?
+ A bottleneck | If it is missing, the outcome is blocked.
- A strong driver | This makes the outcome go up on average. It is "more gives more".
- A mediator | It stands in the middle and carries an effect.
- An average | NCA does not look at the average.
Q "Internet is necessary for online shopping." Which person would show that this is <b>wrong</b>?
! Which person has the result without having the must-have?
+ A person who shops online without internet | One such person is enough to doubt it.
- A person with internet who does not shop online | This is allowed. Necessary promises nothing.
- A person without internet who does not shop online | This is just what you expect.
- A person with internet who shops online | This is just what you expect.
Q A condition is <b>necessary but not sufficient</b>. What does this mean?
+ You need it, but it is not enough | Like flour for a cake.
- You do not need it, but it is enough | You turned it around.
- You need it, and it is enough | Then it would be both.
- You do not need it, and it is not enough | Then it would not matter here.
Q Many customers with high quality are loyal, but <b>some</b> loyal customers rate the quality very low. Is quality necessary?
! Are there people who have the result without the must-have?
+ No, some are loyal without it | So loyalty can happen without high quality.
- Yes, because many have both | "Many" is not enough. Nobody may have loyalty without it.
- Yes, quality is always necessary | The data shows people without it who are loyal.
- You need the p-value of a regression | A regression answers another question.
Q What can a firm do if a necessary condition is <b>missing</b>?
! There is no flour in the kitchen. Does it help to buy more sugar?
+ First bring it up to the minimum level | Before this, nothing else helps.
- Spend more on something else | Nothing else can make up for it.
- Wait until it is not necessary | The outcome stays blocked.
- Raise the average of all the other things | Nothing else can make up for it.
Q Trust has <b>no significant path</b> to loyalty. Can it still be necessary?
! One method asks about the average. The other one asks what is not possible without it.
+ Yes, the two methods ask different questions | You may need a minimum, even if more does not help.
- No, then it does not matter at all | It can still be a must-have.
- No, NCA and PLS-SEM always say the same | They ask different questions.
- Yes, but only in small samples | It has nothing to do with the sample size.

@13-corner ! Low X and high Y must not happen.
Q If X is necessary for a high Y, which people do you <b>never</b> see?
! X is a must-have. Which kind of person would show that you can do without it?
+ People with low X and high Y | They would have the outcome without the condition.
- People with high X and low Y | They are allowed. Necessary promises nothing.
- People with low X and low Y | They are normal: no condition, no outcome.
- People with high X and high Y | They are normal: the condition is there.
Q In which corner of the plot are people with <b>high X and low Y</b>?
! X is the bottom axis: low is left, high is right. Y is the side axis: low is down, high is up.
+ Lower right | They are allowed, because a necessary condition promises nothing.
- Upper left |
- Upper right |
- Lower left |
Q In which corner of the plot are people with <b>low X and low Y</b>?
! X is the bottom axis: low is left, high is right. Y is the side axis: low is down, high is up.
+ Lower left | The condition is missing, and the outcome is low.
- Upper left |
- Upper right |
- Lower right |
Q The upper left corner is full of dots. What does this mean for "X is necessary for a high Y"?
+ It is not true | Many people have a high Y without X.
- It is proven | For this the corner would be empty.
- X is sufficient | For sufficient you look at another corner.
- The sample is too big | The number of people is not the problem.
Q Trust stands on the bottom axis, loyalty on the side axis. A dot in the upper left is …
! First go to the left or right: how much trust? Then go up or down: how loyal?
+ a very loyal person with little trust | If trust is necessary, this person should not exist.
- a loyal person with a lot of trust | This is upper right.
- a person with no loyalty and a lot of trust | This is lower right.
- a person with no loyalty and little trust | This is lower left.
Q How does the empty corner look when the condition is <b>very</b> important?
! The empty corner shows what is not possible. What does it mean when many things are not possible?
+ Big | The bigger the empty area, the bigger d.
- Small | A small area means a small effect.
- Full of dots | Then X is not necessary.
- It is in the lower right | For a necessary X you look at the upper left.
Q A dot lies in the <b>lower right</b>. A friend says: "So trust is not necessary." What do you say?
+ This dot is no problem | High trust and low loyalty is allowed.
- Your friend is right | Only dots in the upper left are a problem.
- The dot must be deleted | It is a normal person.
- Then trust is sufficient | This dot shows that trust is not enough alone.
Q You see an empty upper left corner in your plot. What do you need to be <b>sure</b>?
! There are three things to check. One is a reason, and two are numbers.
+ Theory, a d of 0.1 or more, and p below 0.05 | You need all three.
- Nothing more | A small corner can be empty by luck.
- A high R² and a path that is significant | R² is about the average and not about the corner.
- An AVE above 0.50 | This is a check of the questions.
Q A plot has dots <b>everywhere</b>, in all four corners. What does NCA say?
+ X is not necessary for Y | Y can be high with a low X.
- X is necessary for Y | For this the upper left corner must be empty.
- X and Y are the same | Then the dots would lie on one line.
- NCA is not possible | It is possible. d is just about 0.
Q Why do you look at the <b>corner</b> and not at the middle of the dots?
! The middle tells you what is normal. What does NCA want to know?
+ You want to know what is not possible | The empty area shows it.
- There are more dots in the corner | There are none or few. This is the point.
- The middle is always empty | Most dots are normally in the middle.
- The corner shows the average | The average is in the middle.

@13-line ! One shows the average, one shows what is possible.
Q Which line shows the <b>highest Y that is possible</b> for each X?
! Think of a room. What stops a balloon that goes up?
+ The ceiling line | It lies on top of the dots.
- The regression line | It shows the average.
- The diagonal of the plot | It is not made from the dots.
- The bottom axis | It shows the values of X.
Q Which line goes through the <b>middle</b> of the dots?
+ The regression line | It shows what happens on average.
- The ceiling line | It lies on top.
- The CE-FDH line | This is a ceiling line, it lies on top.
- The CR-FDH line | This is a ceiling line, it lies on top.
Q You see a line, and <b>about half</b> of the dots lie above it. Which line is it?
! The dots lie on both sides of the line. Is it a top or a middle?
+ A regression line | It goes through the middle.
- A ceiling line | Nearly no dots lie above it.
- A line like stairs | This is a ceiling line. No dots lie above it.
- You cannot know | You can. Half above means the middle.
Q You see a line, and <b>no</b> dots lie above it. Which line is it?
+ A ceiling line | Like the ceiling of a room: nothing is above it.
- A regression line | It has dots on both sides.
- The average of Y | It has dots above and below.
- The average of X | It would be a line that goes straight up.
Q Which dots decide where the <b>ceiling line</b> lies?
! The line lies over the dots like a roof. Which dots can move it?
+ The few at the top edge | So one strange person can change it.
- All dots in the same way | This is true for the regression line.
- The dots at the bottom | They have no say here.
- The dots in the middle | They lie under the line and have no say.
Q You add 100 people <b>in the middle</b> of the dots. What happens to the ceiling line?
! Are the new people near the ceiling?
+ Nothing | It only looks at the top edge.
- It moves down | It cannot go under the top dots.
- It moves up | No new dot is above the line.
- It turns into a regression line | It is another kind of line.
Q What is the <b>empty area</b> in NCA?
! No dot is there. Is it above or below the ceiling line?
+ The space between the ceiling line and the upper left corner | No dots are there.
- The space under the ceiling line | The dots are there.
- The space next to the plot | It is not a part of the plot.
- The space for all the answers that are missing in the data | Missing answers are not in the plot.
Q What is a <b>ceiling</b> in daily life, and why does the name fit?
! Look up in your room. What is above you?
+ The top of a room, and the dots stay under it | It shows how high Y can go.
- The floor of a room, and the dots stand on it | You turned it around.
- A door, and the dots go through it | The dots stay under the line.
- A window, and you see the dots | The name is about the top.
Q With low trust the ceiling line is at loyalty 3, with high trust at 7. What does this say?
! The ceiling shows the highest value that is possible, not the normal one.
+ With low trust, loyalty is never above 3 | The line shows the highest possible value.
- With low trust, loyalty is 3 on average | The average is on the regression line.
- With high trust, all people have loyalty 7 | It is the highest value. Many have less.
- With low trust, loyalty is at least 3 | It is the top and not the bottom.
Q Can a ceiling line go up while the <b>regression line is flat</b>?
! One line looks at the middle of the dots, the other one at the top. Must the two move together?
+ Yes, the two lines show different things | On average nothing changes, but the top can still move.
- No, they always have the same slope | They look at different dots.
- No, a flat line means there are no dots | It means that there is no effect on average.
- Yes, but only with 10 people | It has nothing to do with the number of people.

@13-ceiling ! Few levels: stairs. Many levels: straight line.
Q Your data has <b>many levels</b>, for example income in euro. Which ceiling line fits well?
! How many different values can an income have? Is that more like stairs or more like a slide?
+ CR-FDH, the straight line | With many levels the edge is often close to a straight line.
- CE-FDH, the stairs | It is best for few levels, like a 1 to 5 scale.
- OLS, the regression line | This is not a ceiling line.
- The scree plot | This is from factor analysis.
Q What does the <b>CE-FDH</b> line look like?
! FDH lines go from one top dot to the next. The one without "regression" in its name is not smooth.
+ Like stairs | It touches the top dots exactly.
- Like a straight line | This is CR-FDH.
- Like a circle | No ceiling line looks like this.
- Like a fan | This is a residual plot with uneven spread.
Q What does the <b>CR-FDH</b> line look like?
! The R stands for "regression". What does a regression line look like?
+ Like a straight line | R stands for regression, and a regression line is straight.
- Like stairs | This is CE-FDH.
- Like a U that is turned around | No ceiling line looks like this.
- Like a corner | The empty area is in the corner. The line is straight.
Q Which line <b>never</b> has a dot above it?
! One line steps up at every top dot. The other one cuts through the top dots.
+ CE-FDH | The stairs touch the top dots exactly.
- CR-FDH | A few dots may lie above it.
- The regression line | About half of the dots lie above it.
- All lines | A straight ceiling line may have a few dots above it.
Q What is <b>ceiling accuracy</b>?
! A ceiling should have the dots under it. What do you count to see how well it does this?
+ The share of dots on or below the line | It should be close to 100%.
- The share of dots above the line | It is the other way round.
- How straight the line is | It is about dots and not about the shape.
- The p-value of the line | It is a share of dots.
Q For which ceiling line is the accuracy <b>always 100%</b>?
! Which line never cuts a dot off?
+ CE-FDH | No dot lies above the stairs.
- CR-FDH | A few dots may lie above it. It should be close to 100%.
- Both | For one of them a few dots may lie above it.
- None | For one of them it is always 100%.
Q Your CR-FDH line has an accuracy of <b>71%</b>. What do you think?
! 29% of the dots lie above the line. Is this a good ceiling?
+ The straight line does not fit well, try the stairs | Too many dots lie above it.
- This is very good, most of the dots lie under the line | Most is not enough. It should be close to 100%, for example above 95%.
- 71% of the people in the sample are loyal | It is the share of dots on or below the line.
- X explains 71% of Y | This would be R².
Q You are not sure if your data has few or many levels. What do you do?
! It costs you only one more click. What can you do to be safe?
+ Run both lines and compare | If they say the same, you are safe.
- Take the one with the bigger d | You may not choose what you like more.
- Use the regression line | It is not a ceiling line.
- Do not run NCA | You can run it with both.
Q A scale from 1 to 7 has how many <b>levels</b>, and which line fits?
+ 7 levels, so CE-FDH | This is few.
- 7 levels, so CR-FDH | CR-FDH is better for many levels.
- 100 levels, so CR-FDH | A 1 to 7 scale has only 7 answers.
- 1 level, so none | People can choose 7 answers.
Q How can you remember which line is <b>straight</b>?
! Write the names in full: ceiling envelopment, ceiling regression. Which word do you know from unit 5?
+ The R in CR stands for regression, and this line is straight | The E in CE stands for envelopment.
- The E in CE stands for even, and even means straight | It stands for envelopment: the stairs wrap around the dots.
- The F in FDH stands for flat | FDH = free disposal hull.
- The C stands for curve | Both names start with C. It stands for ceiling.

@13-perm ! The computer mixes X and Y. So every real link is gone.
Q The permutation test in NCA gives <b>p = 0.003</b>. What does it mean?
! p is the share of mixed rounds with an empty corner as big as yours. Is this share big or small?
+ An empty corner this big is hardly luck | It came up in only 0.3% of the mixed rounds.
- The corner is probably luck | Then p would be big.
- 0.3% of the people are in the corner | p is not a share of people.
- d is 0.003 | d is another number.
Q The permutation test in NCA gives <b>p = 0.35</b>. What does it mean?
! p is the share of mixed rounds with an empty corner as big as yours. Is this share big or small?
+ An empty corner like this comes up by luck quite often | So you cannot say that X is necessary.
- X is surely necessary for a high Y, because 0.35 is above 0.05 | It is the other way round: you need p below 0.05.
- d is large | p does not tell you the size.
- 35% of the area is empty | This would be d = 0.35.
Q What does the computer do in the <b>permutation test</b> of NCA?
! It wants to see what happens without any link. The people and their numbers stay in the file.
+ It gives the Y values to other people at random, again and again | So every real link is broken.
- It asks new people | It only uses your data.
- It deletes the dots in the corner | It deletes nobody.
- It draws new samples from your people with putting back, 10,000 times or more | This is bootstrapping.
Q d = 0.25, but <b>p = 0.20</b>. Is X necessary?
! There are two numbers to check. Do both pass?
+ No, the corner can be luck | You need d of 0.1 or more <b>and</b> p below 0.05.
- Yes, d is above 0.1 | This is only one of the things you need.
- Yes, because d is bigger than the p-value | You do not compare these two.
- No, d must be 1 | 0.1 is enough for d.
Q d = <b>0.04</b>, and p = 0.01. Is X necessary?
! There are two numbers to check. Is one of them too small?
+ No, d is too small | It must be 0.1 or more.
- Yes, p is below 0.05 | This is only one of the things you need.
- Yes, all d above 0 are fine | Below 0.1 is too small.
- No, p is too small | A small p is good here.
Q Theory is good, d = 0.22 and p = 0.004. What do you say?
! Go through the three points: theory, d and p.
+ X is necessary for Y | All three points are OK.
- X is sufficient for Y | NCA tests what is necessary.
- X is not necessary, d must be 0.5 | 0.1 is enough.
- You need a fourth point: R² | R² is not needed for this.
Q Why is a <b>theory</b> also needed, not only d and p?
! Shoe size and reading go together in children. Can a pattern in the data have no good reason?
+ An empty corner can appear without a real reason | You must be able to explain why Y needs X.
- Without a theory the program cannot calculate the p-value | It can. But the result means little.
- Theory makes d bigger | It does not change the numbers.
- Theory replaces the p-value | You need both.
Q Bootstrapping and permutation: what is the difference?
! Which of the two keeps the same people? What does it change then?
+ Bootstrapping draws people again, permutation mixes the values | One shows how much a number jumps, the other what luck alone can do.
- There is no difference | They do different things.
- Permutation needs new people | Both only use your data.
- Bootstrapping is for NCA, permutation for the survey | NCA uses the permutation test.
Q In 10,000 mixed rounds, <b>4,000</b> had an empty corner as big as yours. How big is p?
! p is a share: how many of all the rounds had a corner like yours?
+ 0.40 | 4,000 ÷ 10,000.
- 0.04 | 4,000 ÷ 10,000 = 0.40.
- 0.60 | This is the share of rounds without such a corner.
- 4,000 | p is always between 0 and 1.
Q When is the corner in your plot <b>most</b> likely to be just luck?
! With how many dots is it easy to have an empty corner?
+ With 8 people | With few dots, a corner is empty easily.
- With 300 people | With many dots, an empty corner means more.
- With 1,000 people | With many dots, an empty corner means more.
- With 5,000 people | With many dots, an empty corner means more.

@13-nn ! NN = not necessary.
Q For 50% loyalty the table shows <b>NN</b> for trust and 10% for quality. What do you need?
+ At least 10% quality, trust can be at any level | NN = not necessary.
- At least 10% of both | Trust is not necessary at this level.
- No quality at all, but the full level of trust (100%) | You turned it around.
- 50% of both | 50% is the level of loyalty.
Q Trust is NN for 40% loyalty and <b>45%</b> for 90% loyalty. What does this mean?
+ Trust becomes necessary only for high loyalty | For low loyalty you can do without it.
- Trust is never necessary | At 90% loyalty you need at least 45%.
- Trust is always necessary | At 40% loyalty it is not.
- The table has a mistake in one of the rows | This is very normal in such tables.
Q A row says: loyalty 80%, trust 35%, quality 30%. A customer has <b>trust 60% and quality 20%</b>. Is 80% loyalty possible?
! Check each condition on its own. Does each one reach its number?
+ No, quality is too low | You need both. More trust cannot make up for it.
- Yes, 60% trust makes up for it | Nothing can replace a necessary condition.
- Yes, 60 + 20 = 80 | You never add them.
- No, trust is too high | Too high is no problem. 35% is the minimum.
Q A row says: loyalty 80%, trust 35%, quality 30%. A customer has <b>trust 40% and quality 30%</b>. What do you know?
! This customer has the minimum of both. What does NCA say about people who have the minimum?
+ 80% loyalty is possible, but not promised | Both minimum levels are reached.
- 80% loyalty is sure, because both levels are reached | Necessary does not promise the outcome.
- 80% loyalty is not possible | Both minimum levels are reached.
- The customer has 70% loyalty | You never add them.
Q Trust goes from 1 to 5. What is the level <b>50%</b>?
! 0% is the lowest value, 1. 100% is the highest value, 5. Where is the middle?
+ 3 | 1 + 0.50 × 4 = 3. This is half of the way.
- 2.5 | You took half of 5. The scale starts at 1.
- 50% of the people | It is a level and not a share of people.
- 5 | This is 100%.
Q What does a <b>bottleneck table</b> tell a manager?
! Read one row of the table from left to right. What does it start with, and what comes after?
+ How much of each condition is needed at least for a goal | It is the most useful table for a manager.
- Which customers are the best | It is about conditions and not about single customers.
- How much loyalty goes up on average when trust goes up by one point | This is a path or a coefficient.
- How many people answered | You do not see this there.
Q In a bottleneck table, what does <b>0%</b> mean for a condition?
! The scale in the table goes from 0% to 100%. Where does it start?
+ The lowest value in the data | 0% to 100% is the way from the lowest to the highest.
- Nobody in the data has this condition | It is not a share of people.
- The data is missing | It is a real level.
- It has no effect | It is a level and not an effect.
Q All conditions are <b>NN</b> for a loyalty of 20%. What does this mean?
+ You can reach 20% loyalty without a minimum of any condition | A low goal is easy.
- 20% loyalty is not possible | It is possible for everybody.
- The table is empty by mistake | NN is a real result.
- You need at least 20% of each condition to reach this level | NN = not necessary.
Q Your goal goes from 60% to 100% loyalty. What do you expect in the table?
! Does a higher goal ask for more or for less?
+ The minimum levels get higher | A higher goal normally needs more.
- The minimum levels get lower | A higher goal does not need less.
- All levels become NN | This happens for low goals.
- The minimum levels stay the same | Each goal has its own row.
Q Quality is NN at <b>every</b> level of loyalty. What do you say about quality?
! What do the two letters stand for? And they stand in every row.
+ It is not a necessary condition here | But more of it may still help on average.
- It is worthless | It can still have a good effect on average.
- It is the most important bottleneck | A bottleneck needs a minimum level.
- It has a negative effect | NN says nothing about plus or minus.

@13-data ! Each dot in the plot is one person.
Q How many dots does your NCA plot have with <b>250</b> people?
! Look for Anna in the plot. How many dots has she?
+ Up to 250, one per person | Some can lie on top of each other.
- 1 | One dot would be only an average.
- 10,000 | This is the number of rounds in a test.
- 2, one for X and one for Y | Each person has one dot with an X and a Y value.
Q What is the right <b>order</b>?
! NCA needs one number per person for each construct. Where do these numbers come from?
+ Run PLS-SEM, check the measures, save the scores, run NCA | The scores must be good before you use them.
- Run NCA, save the scores, run PLS-SEM | The scores come from PLS-SEM.
- Save the scores, check the measures, run PLS-SEM, run NCA | First you must run PLS-SEM.
- Run NCA, then ask the people | You need data first.
Q Trust was measured with three questions. Which number for trust does NCA use for <b>Anna</b>?
! NCA needs one number for Anna. How do three answers become one number?
+ Her score for trust from PLS-SEM | One number made from her three answers.
- Only her first answer | The score uses all three.
- The average trust of all people | Then everybody would have the same number.
- The path from trust to loyalty | This is one number for the whole sample.
Q Why do you check the measures <b>before</b> NCA?
! What does NCA work with, and where do these numbers come from?
+ Bad questions give bad scores | Then the dots are in the wrong places.
- NCA checks them again anyway | It does not.
- So that d gets bigger | You check to be safe and not to get a bigger number.
- So that people can answer again | They answer only once.
Q You run NCA only with people who are <b>very loyal</b>. What goes wrong?
! Which part of the plot is empty now, only because you did not ask those people?
+ You cannot see if low loyalty goes with low trust | You need low and high values of Y.
- Nothing | The plot needs the full range.
- The people are too many for this kind of test | You have fewer people now.
- Loyal people never have low trust, so the plot has no meaning | You do not know this. It is just what you want to find out.
Q Which file do you take from PLS-SEM to NCA?
+ A table with one row per person and one column per construct | These are the scores.
- A table with all the paths and their p-values from the model | They are for the whole sample.
- A picture of the model | NCA needs numbers.
- A list of p-values | They are for the whole sample.
Q What does NCA <b>not</b> need?
! Three of these you need for the dots or for a good conclusion. Which one is left?
+ Data that follows a normal curve | It works without it.
- A value of X for each person | It needs this. You had to find what it does <b>not</b> need.
- A value of Y for each person | It needs this. You had to find what it does <b>not</b> need.
- A good theory | It needs this. You had to find what it does <b>not</b> need.
Q Can NCA use one simple question, for example income, as X?
! What does NCA need for each person? Does one question give you that?
+ Yes, it needs one number per person | It does not have to come from PLS-SEM.
- No, only scores from PLS-SEM work | Scores are used <b>after</b> PLS-SEM. Other numbers work too.
- No, X must have three questions | One number per person is enough.
- Yes, but only if all have the same income | Then you could not see any difference.
Q Ben has a high score for loyalty and a low score for trust. Where is his dot?
! Low trust: left or right? High loyalty: up or down?
+ Upper left | Low X (trust) and high Y (loyalty).
- Upper right |
- Lower left |
- Lower right |
Q Why are scores of <b>single people</b> better for NCA than averages of countries?
+ You see more dots and can judge the empty corner better | Three countries give only three dots.
- Averages are always wrong | They are right, but there are only a few of them.
- Countries have no trust | You can calculate their average.
- NCA only works for people and never for firms or countries | It also works with them, if you have many.

@13-replace ! Can more sugar replace the flour?
Q Trust is necessary, and Anna's trust is just <b>below</b> the minimum. Which plan helps her loyalty most?
! A must-have is missing. Does anything else help as long as it is missing?
+ Raise her trust above the minimum | Before this, high loyalty is blocked.
- Give her a much bigger discount than before | It cannot make up for the missing trust.
- Give her two discounts | They cannot make up for the missing trust.
- Send her more ads | They cannot make up for the missing trust.
Q In a <b>regression</b>, low trust can be balanced by a low price. And in NCA?
+ Not if trust is necessary | Nothing else can make up for it.
- Yes, exactly in the same way | NCA thinks in another way: a must-have stays a must-have.
- Only if the price is 0 | A price is not trust.
- Only in a big sample | The sample does not change this.
Q A car has no fuel. The driver washes it and buys new tyres. What does this show?
+ Nothing can replace a necessary condition | Without fuel it does not run.
- Fuel is sufficient | A car with fuel but no engine does not run.
- A clean car with new tyres can run without fuel | It still does not run.
- New tyres are not useful | They are useful, but they do not replace the fuel.
Q The table says: 80% loyalty needs 35% trust and 30% quality. A firm has <b>10% trust and 100% quality</b>. What does it get?
+ No 80% loyalty, because trust is too low | Full quality cannot replace it.
- 80% loyalty, because the full quality makes up for it | Each condition needs its own minimum.
- 110% loyalty | You never add them.
- 55% loyalty, the average | You never take the average of the conditions.
Q After the minimum of trust is reached, the discount <b>helps</b>. Is this against NCA?
! Flour is in the bowl now. Does more sugar change the cake?
+ No, then the way is free for other things | A bottleneck blocks only as long as it is missing.
- Yes, a discount may never help | It can help when nothing is blocked.
- Yes, then trust was never a necessary condition | It is still needed. It is just there now.
- No, because the discount is trust | A discount is not trust.
Q Which advice comes from <b>NCA</b>?
! NCA thinks in must-haves, not in averages.
+ "First make sure that every must-have reaches its minimum." | This opens the way.
- "Put all the money into the strongest driver of loyalty." | This comes from the paths.
- "Balance a weak point with a strong point." | This does not work for a must-have.
- "Ask only your best customers." | You need all kinds of customers.
Q Two conditions are necessary: trust and quality. How many of them must be OK?
! A cake needs flour and eggs. You have only one of them. Is there a cake?
+ Both | Each one alone can block the outcome.
- One is enough | The other one would still block it.
- The bigger one | Each one needs its own minimum.
- None | Both are necessary.
Q A restaurant is dirty, but the food is great. Guests with high hygiene needs never come back. What is <b>clean</b> for them?
! Without it these guests do not come back, and good food does not change that.
+ A necessary condition | Great food cannot replace it.
- A sufficient condition | Clean alone does not bring them back.
- An outcome | The outcome is coming back.
- A mediator | It does not carry the effect of the food.
Q "We have low trust, so we need twice as much quality." Which way of thinking is this?
! In which method can a strong point make up for a weak point?
+ Regression: a plus can balance a minus | NCA says: not if trust is a must-have.
- NCA: a minimum for each condition | In NCA you cannot balance it.
- Factor analysis: questions belong together | This is about questions.
- MICOM: the same meaning in both groups | This is about comparing groups.
Q When would the discount help even <b>without</b> trust?
! The discount does not help as long as a must-have is missing. When is nothing missing?
+ When trust is not necessary for loyalty | Then there is no bottleneck.
- When trust is a must-have for loyalty | Then the missing trust blocks it.
- Always | Not if trust is necessary.
- When d is 0.6 | Then trust would be a very strong must-have.

@13-outlier ! Which dots decide where the ceiling line lies?
Q One person with <b>low trust and high loyalty</b> is in your data. What do you do first?
! 340 years old: what did you do first with a strange number in unit 3?
+ Check if it is a mistake in the data | Maybe a typing mistake or a person who did not read.
- Delete the person at once | First look why the person is there.
- Copy the person | This makes the problem bigger.
- Nothing, one dot never matters | In NCA one dot in the empty corner can change a lot.
Q A new dot appears in the middle of the <b>empty corner</b>. What happens to d?
! The empty area has a dot in it now. Is there more or less empty space?
+ It gets smaller | The empty area shrinks.
- It gets bigger | There is less empty space now.
- Nothing | The ceiling line must move up to this dot.
- It becomes negative | An area is never negative.
Q You check the strange person: the answers are <b>real</b> and careful. What do you do?
! The answers are real. What is honest to your data and to your reader?
+ Keep the person and tell the reader about it | A real case belongs to your data.
- Delete the person, because d looks better then | This would be cheating.
- Change the answers | You may never do this.
- Stop NCA | You can go on and be open about it.
Q You check the strange person: trust was typed as <b>1 and not 10</b>. What do you do?
! You know what the right number is.
+ Correct the typing mistake | Now the dot is in the right place.
- Keep the 1 | You know that it is wrong.
- Delete all people with a 1 | The others are fine.
- Change the loyalty too | Only the wrong number is corrected.
Q Which method reacts <b>most</b> to one dot at the top edge?
! Three of these look at all or many people. Which one looks only at the edge?
+ NCA | The ceiling line lies on the top dots.
- The median | One dot hardly moves it.
- The mean of 1,000 people | One of 1,000 moves it only a little.
- Counting the people | One more person changes the number by 1.
Q Which outlier is <b>no</b> danger for the empty upper left corner?
! Low X and high Y is the dangerous place. Who is far away from it?
+ A person with very high trust and very low loyalty | This dot is in the lower right.
- A person with no trust and very high loyalty | This dot is just in the corner.
- A person with low trust and high loyalty | This dot is in the corner.
- A person with a bit of trust and the highest loyalty | This dot is close to the corner.
Q How can you show the reader that one person does <b>not</b> decide your result?
! The reader wants to see it, not to believe you.
+ Run NCA with and without this person and show both | The reader can see how much changes.
- Do not talk about this person in the report | A report must be honest.
- Say that all is fine | Show it with numbers.
- Delete the plot | The plot helps the reader.
Q Why is it wrong to delete people <b>only</b> because d gets bigger?
! Who decides the result then: the data or you?
+ You would choose the data to fit your wish | Delete only for a good reason, like a mistake.
- d must always be small | d can be big.
- The sample must stay an even number | There is no such rule.
- It is not wrong | It is a kind of cheating.
Q Two teams have the same data. Team A deleted one odd person, and d is 0.31. Team B did not, and d is 0.09. What do you learn?
! One person makes the difference between "nothing" and "large". How sure can you be?
+ The result depends on one person, so be careful | It is not very stable.
- Team A is right, because a bigger d is always better | Bigger is not better. It depends on why they deleted the person.
- Team B made a mistake | They used all the data.
- d has nothing to do with the dots | It is made from the empty area.
Q Which step helps you to find a strange dot <b>early</b>?
! Which step shows you every single person at once?
+ Look at the scatter plot before you calculate | You see it with your own eyes.
- Look only at the p-value | It does not show you single people.
- Write the conclusion before you see the data | You need results first.
- Use fewer people | A strange dot matters even more then.

@13-necsuf
* For a plant to grow, water is … | 0 | The plant needs it, but it also needs light. | Sufficient means that it is enough alone. But a plant also needs light.
* To get wet, jumping into a lake is … | 1 | It is enough alone, but there are other ways. | Necessary means that you cannot get wet without it. But rain works too.
* To win the lottery, having a ticket is … | 0 | Without a ticket you cannot win, but most tickets win nothing. | Sufficient means that it is enough alone. But most people with a ticket win nothing.
* To drive a car on the road by law, a driving licence is … | 0 | You need it, but it is not enough. You also need a car. | Sufficient means that it is enough alone. But you also need a car.
* To make a lamp go off, cutting its cable is … | 1 | It is enough alone, but there are other ways. | Necessary means that the lamp cannot go off without it. But the button works too.
* For a fire to burn, oxygen is … | 0 | Without it there is no fire, but it is not enough. You also need something that burns. | Sufficient means that it is enough alone. But the air is full of oxygen, and it does not burn.
* For a shop to be closed, a fire that burns it down is … | 1 | It is enough alone, but there are other reasons to close. | Necessary means that the shop cannot be closed without it. But it is also closed at night.
* To order something online, internet is … | 0 | You need it, but it is not enough. You also need a way to pay. | Sufficient means that it is enough alone. But you also need a way to pay.
* You pass a test with 60 points. To pass it, having 90 points is … | 1 | It is enough, but you can pass with less. | Necessary means that you cannot pass without 90 points. But 60 are enough.
* To be born in Europe, being born in Denmark is … | 1 | If you were born in Denmark, you were surely born in Europe. But there are other countries too. | Necessary means that it is not possible without it. But you can also be born in Spain, for example.
`;
