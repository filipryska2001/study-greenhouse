// Other versions of the questions in unit 7. How to write them: see parse() in ../variations.js
export default String.raw`
%Reflective = In a reflective measure, the construct causes the answers. So all answers go up and down together. That does not fit here.
%Formative = In a formative measure, the parts build the construct. They are different things and need not go up together. That does not fit here.
%PLS-SEM = PLS-SEM is made to predict and to find the key drivers. That does not fit here.
%CB-SEM = CB-SEM is made to confirm a theory and to test the fit of the whole model. That does not fit here.
%Cluster analysis = Cluster analysis puts people into groups. That is not the goal here.

@7-why ! How many outcomes are there? Is there a chain?
Q A hotel believes: clean rooms → happy guests → guests come back. Which method tests this chain in <b>one</b> model?
+ SEM | Happy guests are an outcome and a predictor in the same model. SEM can do this.
- One normal regression | It has only one outcome. Here there are two: happy and come back.
- Cluster analysis |
- A t-test | A t-test compares two means. It does not test a chain.
Q In the chain "ads → trust → buying", which role does <b>trust</b> have?
! Look at the arrows at trust. Does one go in? Does one go out?
+ It is an outcome and a predictor | Ads explain trust, and trust explains buying. SEM can handle both roles in one model.
- It is only an outcome | It also explains buying.
- It is only a predictor | It is also explained by ads.
- It has no role | It stands in the middle of the chain.
Q What does one <b>arrow</b> in a path model stand for?
! You draw an arrow because you believe that one thing changes another. What do you call such a sentence?
+ A hypothesis | You believe that one construct has an effect on the other.
- A person | People are in the data. They are not drawn in the model.
- A survey question | A question is a box.
- A group of customers | Groups come from cluster analysis.
Q A path coefficient is <b>0.52</b>. What does this mean?
! It works like a beta. Is there a minus? Is it close to 0 or not?
+ A strong positive link | Close to 0 is weak, 0.50 is strong.
- 52% of the people agree | A path is not a share of people.
- The p-value is 0.52 | The path shows how strong the link is. The p-value is another number.
- A weak negative link | There is no minus, and 0.52 is not close to 0.
Q A path from price to satisfaction is <b>−0.30</b>. What does the minus mean?
! Read it like a beta: one goes up by one step. What does the other one do?
+ When price goes up, satisfaction goes down | The two move in opposite directions.
- The path is not significant | A minus only shows the direction.
- The model is wrong | A minus is normal, for example for price.
- The satisfaction of the customers is negative | It is about the link and not about the level.
Q What is a <b>path coefficient</b> close to?
! Both show how strong one thing is linked to another, without a unit.
+ A standardized regression coefficient | Both are normally between −1 and 1 and show the strength of a link.
- The mean of all the answers to a question | A mean shows the middle of the answers.
- A sample size | It counts people.
- A p-value | It tells you if a link could be just luck.
Q Quality and service explain satisfaction, and satisfaction explains loyalty. You could test this with <b>two separate</b> regressions. What is the advantage of SEM?
+ It tests all links at once and works with constructs | It also takes into account that answers are never perfect.
- It needs no data | Every method needs data.
- It proves which construct is the cause of the others | The arrows come from your theory. SEM does not prove them.
- It makes every path significant | It shows what is in the data, and no more.
Q What can SEM work with that you <b>cannot see</b> directly?
! What is in the circles of the model?
+ Constructs like trust | It measures them with several survey questions.
- People who did not answer | There is no data for them.
- The answers of next year | SEM works with the data that you have.
- The names of the people | They play no role in the model.
Q What do the letters <b>PLS</b> stand for?
! Remember OLS from regression. The last two letters mean the same here.
+ Partial least squares | It is one kind of SEM. It wants to explain as much of the outcomes as possible.
- Partial linear system | This is not the name. Think of "least squares" from regression.
- Path and loading scores | PLS gives you all of these, but this is not the name. Think of "least squares" from regression.
- Path level significance | This does not exist. Think of "least squares" from regression.
Q In which case is one normal regression <b>enough</b>?
+ You explain sales with price and ads | There is one outcome and no chain.
- Trust explains joy, and joy explains loyalty | This is a chain with two outcomes. You need SEM.
- Quality and service explain trust, and trust explains buying | This is a chain with two outcomes. You need SEM.
- Four constructs explain each other step by step | This is a chain. You need SEM.

@7-goal ! Think of R².
Q PLS-SEM gives a high R² for loyalty. Why is this no surprise?
! R² is the explained part. What does PLS-SEM want to do with this part?
+ Its goal is to explain as much of the outcomes as possible | A high R² means that a lot is explained.
- R² is always 1 in PLS-SEM | It can be any number from 0 to 1.
- It deletes all the people who do not fit into the model | It uses all people.
- It copies the covariance table | This is the goal of CB-SEM.
Q Which method wants to copy the table of all <b>covariances</b> as well as possible?
! Two methods fit to models with circles. PLS-SEM wants to explain the outcomes. What about the other one?
+ CB-SEM | If the theory can copy the real table, it fits the data.
- PLS-SEM |
- ANOVA | It compares the means of groups.
- Cluster analysis |
Q "What will our customers do next year?" Which kind of SEM fits this goal better?
! The boss wants to look forward. Which method is made for that?
+ PLS-SEM | It is made to predict.
- CB-SEM |
- Both fit the same | One is made to predict, the other to confirm a theory.
- None, you need a t-test | A t-test only compares two means.
Q What does PLS-SEM make as <b>small</b> as possible?
+ The part of the outcomes that is not explained | Then R² gets as high as possible.
- The number of questions that people must answer | You choose the questions, not the method.
- The number of arrows | You draw the arrows from your theory.
- The sample | You want a big sample, not a small one.
Q What is a <b>covariance</b>?
! "Co" means together.
+ A number that shows how two questions move together | It is like a correlation.
- The part of an answer that is just luck or noise | This is closer to the error.
- The number of outcomes | This is something that you count in the drawing.
- The mean of two questions | A mean shows the level. A covariance shows if they move together.
Q Which programs are known for <b>CB-SEM</b>?
! One of the two methods has its own program in this course. Which names belong to the other method?
+ AMOS and LISREL | They test how well the theory fits the data.
- SmartPLS and SPSS Statistics | SmartPLS is known for PLS-SEM. SPSS Statistics is for general statistics.
- Excel and Power BI | They are for tables and charts, not for path models.
- Google Forms and Qualtrics | You use them to collect answers.
Q Which word fits PLS-SEM best?
! What does PLS-SEM want to do with the outcomes?
+ Predict | It wants to explain as much of the outcomes as it can.
- Confirm | This fits CB-SEM.
- Group | This fits cluster analysis.
- Delete | It does not delete anything.
Q Which program is known for <b>PLS-SEM</b>?
! It is the program that you practise with in this course.
+ SmartPLS | You draw the model and press start.
- AMOS | It is known for CB-SEM.
- LISREL | It is known for CB-SEM.
- SPSS Statistics | It is for general statistics. It has no PLS-SEM.
Q A boss asks: "What drives loyalty the most?" Why does PLS-SEM fit?
! A driver is a reason for an outcome. Which numbers in the model let you compare the reasons?
+ It explains the outcome and shows how strong each driver is | You can compare the paths.
- It shows which customers are alike and puts them into groups | This is cluster analysis.
- It shows that the theory is true | No method can prove a theory.
- It needs no survey | It needs data like all other methods.
Q PLS-SEM and CB-SEM: what do they have in <b>common</b>?
! Look at a drawing of each one. What do you see in both?
+ Both test models with constructs and arrows | They only have a different goal.
- Both have the same goal | One wants to predict, the other wants to copy the covariances.
- Both are only for groups of people | They are about links between constructs.
- Both work without data | Both need data.

@7-inner ! Inner = between the circles. Outer = between a circle and its boxes.
Q What is the <b>outer</b> model?
! The inner model is about the circles only. What is left in the drawing?
+ The links between a construct and its questions | It is also called the measurement model.
- The arrows that go between the constructs | This is the inner model.
- The people outside of the sample | They are not in any model.
- The constructs that nobody measured | Every construct needs a measure.
Q In a drawing of a path model, what is a <b>circle</b>?
! A circle stands for something you cannot see directly.
+ A construct | It is something hidden, like trust.
- An indicator | An indicator is a box.
- A hypothesis | A hypothesis is an arrow.
- A person | People are not drawn.
Q In a drawing of a path model, what is a <b>box</b>?
! A box stands for something that people really answer.
+ An indicator, so a survey question | You can see the answers to it directly.
- A construct that nobody can see | A construct is a circle.
- A hypothesis | A hypothesis is an arrow between circles.
- An outcome | An outcome is a circle with an arrow pointing at it.
Q "Trust → loyalty" belongs to which part of the model?
+ The inner (structural) model | It is an arrow between two constructs.
- The outer (measurement) model | This is only about a construct and its own questions.
- Both parts | It is only between circles, so it is in one part.
- None of them | Every arrow belongs to one of the two parts.
Q "Trust" and the question "They keep promises". Which part of the model shows this link?
+ The outer (measurement) model | It is a link between a circle and its box.
- The inner (structural) model | This is only about arrows between constructs.
- Both parts | It is only between a circle and a box, so it is in one part.
- None of them | Every link belongs to one of the two parts.
Q Which arrows are <b>not allowed</b> between the constructs in PLS-SEM?
! Follow the arrows with your finger. When do you never come to an end?
+ Arrows that form a loop | A → B → C → A does not work.
- Arrows that point to the right | The direction on the paper does not matter.
- More than one arrow at one construct | A construct may have many arrows pointing at it.
- Arrows from a construct in the middle | This is normal. It is a chain.
Q Your model has 4 circles, 12 boxes and 3 arrows between the circles. How many <b>hypotheses</b> does the inner model have?
+ 3 | Each arrow between the circles is one hypothesis.
- 4 | This is the number of constructs.
- 12 | This is the number of questions.
- 16 | You added the circles and the boxes. Count the arrows between the circles.
Q "Do our questions measure trust well?" Which part of the model is this about?
+ The measurement model | It is about the link between a construct and its questions.
- The structural model | This is about the links between constructs.
- The sample | This is about who answered.
- The conclusion | This comes at the end.
Q "Does trust make people more loyal?" Which part of the model is this about?
+ The structural model | It is about an arrow between two constructs.
- The measurement model | This is about a construct and its questions.
- The questionnaire | This is about what you ask.
- The algorithm | This is how the computer finds the numbers.
Q Which pair of names means <b>the same thing</b>?
! "Structural" is about the theory, so about circle and circle. "Measurement" is about circle and box.
+ Structural model and inner model | Both mean: the arrows between the constructs.
- Structural model and outer model | The outer model is the measurement model.
- Measurement model and inner model | The inner model is the structural model.
- Indicator and construct | An indicator is a question. A construct is the hidden thing.

@7-reflective ! If one goes up, must the others go up too?
Q The construct "stress at work" is measured with: "I feel tense at work", "I feel under pressure", "My job wears me out". Which kind of measure is this?
+ Reflective | If stress goes up, all three answers go up.
- Formative |
- Ordinal | This is a type of scale. Here you are asked how the sentences belong to stress.
- Endogenous | This means that an arrow from another construct points at it. It does not say how you measure.
Q The construct "quality of the hotel" is built from: clean room, good food, near the beach. Which kind of measure is this?
+ Formative | The three are different parts. The food can be good and the beach far away.
- Reflective |
- Nominal | This is a type of scale. Here you are asked how the parts belong to the construct.
- Exogenous | This means that no arrow from another construct points at it. It does not say how you measure.
Q In a <b>reflective</b> measure, what causes what?
! "Reflective" is like a mirror. What comes first: the face or the picture in the mirror?
+ The construct causes the answers | A person with a lot of trust says yes to all trust questions.
- The answers cause the construct | This is formative: the parts build the construct.
- One question causes the next | The questions do not cause each other.
- The people cause the arrows | You draw the arrows from your theory.
Q In a <b>formative</b> measure, what causes what?
! Think of a cake. What comes first: the parts or the cake?
+ The parts build the construct | Number of beers and number of wines build "being drunk".
- The construct causes the answers | This is reflective.
- The outcome causes the parts | This is not about the outcome.
- The parts cause each other | They can be totally separate from each other.
Q You can swap one question for another, and the meaning stays the same. Which kind of measure is this?
+ Reflective | The questions say nearly the same, so they can replace each other.
- Formative |
- Both | In one of the two, each question is a different piece.
- None | One of the two kinds works like this.
Q "Being drunk" is measured with "I walk strangely" and "I speak unclearly". Why is this <b>reflective</b>?
! What came first: being drunk or walking strangely?
+ Being drunk causes both | They are signs of the same thing.
- They make a person drunk | Beer and wine do this. They would be the formative parts.
- They are two different causes | They are signs and not causes.
- Only one of them can be true | They normally come together.
Q "Being drunk" is measured with number of beers and number of wines. Why is this <b>formative</b>?
+ Both build it, and one can be high without the other | A person can drink five beers and no wine.
- Both are signs of being drunk, so they go up together | They are causes and not signs.
- They always go up together | People often drink only one of them.
- They are numbers | Numbers can be used in both kinds of measure.
Q What do you expect from the answers to three <b>reflective</b> questions on joy?
! All three questions come from the same feeling. What happens to them on a very good day?
+ They go up and down together | Joy is behind all three.
- They have nothing to do with each other | This can happen with formative parts.
- They are exactly the same for all people | They are close, but not copies.
- One goes up when the others go down | Joy would push them all in the same direction.
Q Which set is <b>reflective</b>?
+ "I like this shop", "This shop makes me happy", "I enjoy this shop" | All three say nearly the same.
- "The prices are low", "The shop is open long", "The car park is big" | Three different parts. This is formative.
- "I got many e-mails", "I got many letters", "I got many calls" | Three different parts. This is formative.
- "My house is big", "I have two cars", "I have saved money" | Three different parts. This is formative.
Q Which set is <b>formative</b>?
+ "The Wi-Fi was fast", "The room was quiet", "The breakfast was good" | Three different parts that build a good stay.
- "I trust them", "I can rely on them", "They are honest" | All go up together. This is reflective.
- "I feel sad", "I feel down", "I feel unhappy" | All go up together. This is reflective.
- "I will stay", "I will not leave", "I plan to buy again" | All go up together. This is reflective.

@7-arrows ! Arrows out = the construct causes the answers. Arrows in = the parts form it.
Q The arrows go <b>from the construct to the questions</b>. What does it mean?
+ The measure is reflective | The construct causes the answers, so the arrows go out.
- The measure is formative | You turned it around. In a formative measure the arrows go in.
- The construct is exogenous | This is about arrows from other constructs.
- The model has a loop | A loop goes over several constructs and back to the start.
Q You draw "service" with fast delivery, easy returns and kind staff as its parts. Where do the arrows go?
+ From the three parts to service | The parts build it. This is formative.
- From service to the three parts | This would be reflective.
- From one part to the next | The parts do not cause each other.
- No arrows are needed | You need arrows to show how you measure it.
Q You draw "trust" with "I can rely on them" and "They are honest". Where do the arrows go?
+ From trust to the two questions | Trust causes both answers. This is reflective.
- From the two questions to trust | This would be formative.
- From the first question to the second | The questions do not cause each other.
- To the outcome | First you must show how trust is measured.
Q How can you see in a drawing which kind of measure it is?
! Look at the lines between the circle and its boxes. What can be different there?
+ By the direction of the arrows between circle and boxes | Out = reflective. In = formative.
- By the number of boxes | Both kinds can have many boxes.
- By the size of the circle | The size means nothing.
- By the arrows between the circles | These arrows show the hypotheses. They do not tell you how you measure.
Q Two constructs: at A the arrows go in from the boxes, at B they go out to the boxes. Which one is right?
+ A is formative, B is reflective | In = formative. Out = reflective.
- A is reflective, B is formative | You turned it around.
- Both are formative | The arrows go in different directions.
- Both are reflective | The arrows go in different directions.
Q A student draws arrows from beers and wines <b>out of</b> "being drunk". What is wrong?
+ The arrows should go in, because drinks make you drunk | The drinks build the construct.
- Nothing, this is right | It would mean that being drunk causes the drinks. The course sees it the other way.
- Beers and wines should be circles and not boxes | They are measured directly, so they are boxes.
- There may be only one arrow | There can be many.
Q May one model have reflective <b>and</b> formative constructs?
! Is this a question for the full model or for one construct?
+ Yes, you choose for each construct | Trust can be reflective and service formative.
- No, all must be the same | You choose what fits the meaning of each construct.
- Only if you have two samples | One sample is enough.
- Only without arrows | You need arrows for both kinds.
Q "The questions <b>form</b> the construct." Which word belongs to this?
! Do the questions build the construct, or do they show it?
+ Formative | The word comes from "form".
- Reflective | Here the answers are like a mirror of the construct.
- Endogenous | This is about arrows from other constructs.
- Structural | This is about the model between the constructs.
Q "The answers are like a <b>mirror</b> of the construct." Which word belongs to this?
! A mirror shows what is already there. So what comes first, the construct or the answers?
+ Reflective | The answers show ("reflect") the construct.
- Formative | Here the parts build the construct.
- Exogenous | This is about arrows from other constructs.
- Standardized | This is about numbers without a unit.
Q Who decides if a construct is reflective or formative?
! A computer only sees numbers. Who knows if a question is a sign of the idea or a part of it?
+ You, from the meaning of the construct and its questions | You decide before you collect the data.
- The computer, from the p-values of the questions | You must tell the program how to draw it.
- The people who answer | They only answer the questions.
- The sample size | The number of people does not change the meaning.

@7-dropform ! Each part is a different piece.
Q "Marketing" is built from ads, prices, shops and products. You drop "prices". What happens?
+ Marketing no longer means the same | One important piece is missing.
- Nothing, the other three are enough | In a formative construct the parts cannot replace each other.
- You have fewer people | The people stay in the data.
- The prices of the firm change | You only changed your measure.
Q Where can you drop a question more <b>easily</b>?
+ In a reflective construct | The questions say nearly the same, so the others still cover the meaning.
- In a formative construct | There you lose a piece of the meaning.
- In both it is the same | In one of them the questions can replace each other.
- In none, you may never drop a question | You may. In one kind it is less risky.
Q "Good stay" is built from bed, breakfast and location. The staff forgot to ask about breakfast. What is the problem?
+ A part of the construct is missing | The two others say nothing about breakfast.
- The bed gets a higher score | The answers about the bed stay as they are.
- Two questions always give a wrong mean | The number is not the problem. The missing part is.
- No problem, all three say the same | They are three different things.
Q Why do you <b>not</b> use Cronbach's alpha to decide which part of a formative construct to drop?
! What does alpha measure? Do sport and food have to go up together?
+ The parts do not have to agree with each other | Alpha checks if questions say nearly the same.
- Alpha is only for facts | Alpha is for several questions on the same feeling or idea.
- Alpha needs only one question | It needs at least two.
- Alpha is always 1 for a formative construct | It can be low, and this is no problem there.
Q A formative construct "health" has: sport, sleep, food, smoking. Which reason to drop "smoking" is <b>bad</b>?
+ "It does not go together with the other three" | In a formative construct it does not have to.
- "Our theory says that smoking is not a part of it" | This can be a good reason, because the meaning decides.
- "Nobody in our sample was allowed to answer it" | This can be a good reason. Without data you cannot use it.
- "It asks for the same thing as another part" | This can be a good reason, because then you lose nothing.
Q What must you ask yourself <b>first</b> before you drop a part of a formative construct?
! Think of the cake. You want to leave something out. What do you check?
+ Is the meaning still complete without it? | Each part is a piece of the meaning.
- Is the name of the construct too long? | The name does not matter.
- Is this question the last one in the survey? | The place in the survey does not matter.
- Is the sample still the same? | The sample does not change.
Q "Service" = delivery + returns + staff. Later you find: staff was dropped. Which sentence in the report is now wrong?
! The staff is gone. Which sentence still promises the staff?
+ "We measured the full service of the firm" | Without the staff, it is not the full service.
- "We asked 200 people" | The number of people is still right.
- "We used a survey" | This is still right.
- "Delivery is one part of the service" | This is still right.
Q You drop one of three <b>reflective</b> questions on trust. What happens to the meaning?
! Careful: this time the questions are reflective. How different are they from each other?
+ It stays nearly the same | The other two say nearly the same thing.
- It changes completely | This can happen with formative parts.
- Trust turns into loyalty | The construct is still trust.
- You must ask new people | You can use the answers you have.
Q What can you compare a <b>formative</b> construct with?
+ A cake: take out the sugar, and it is another cake | Every part counts.
- Three photos of one house: one less does not matter | This fits a reflective construct.
- A coin: it has only two sides | A construct can have many parts.
- A queue: one person leaves, and the rest move up | The others cannot fill the gap.
Q A friend says: "Two of the three parts are enough, they are all about service." What is the best answer?
! If the parts were all the same, you could drop one. Are they?
+ Each part covers something that the others do not | Fast delivery tells you nothing about the staff.
- Yes, two are always enough | This can be true for a reflective construct. Here the parts are different.
- Yes, and one is even better | Then even more of the meaning is lost.
- No, you always need exactly three parts for a construct | The number is free. The meaning must be complete.

@7-badreason ! Is it about the goal and the model, or is it an excuse?
Q "We only got 25 answers, so we use PLS-SEM." What do you say?
+ This alone is not a good reason | PLS-SEM runs with few people, but 25 people are still a weak sample.
- Right, PLS-SEM makes a small sample strong | No method can do this.
- Right, PLS-SEM needs exactly 25 people | There is no such number.
- Wrong, PLS-SEM needs no people at all | Every method needs data.
Q Which reason <b>is</b> a good one for PLS-SEM?
+ I want to find the key drivers of an outcome | PLS-SEM is made for this.
- I forgot to ask enough people | A small sample stays weak in every method.
- I want to test the fit of the whole model | This is a reason for CB-SEM.
- My model has a loop | PLS-SEM does not allow loops.
Q What can PLS-SEM <b>not</b> do?
! A method can work with the data you have. What can it not add?
+ Make a weak sample strong | You still need enough people to find your effects.
- Handle a formative construct | It can do this easily.
- Give a score for every person | It can do this.
- Predict an outcome | It is made for this.
Q You have 40 people and want to find a small path of 0.10. Is PLS-SEM the solution?
! How small is the path? What does a small path need, in every method?
+ No, you need many more people | For 0.10 you need more than 600 people.
- Yes, PLS-SEM finds every small path | With 40 people you would easily miss it.
- Yes, if you leave out the p-value | Then you could not tell an effect from luck.
- No, you need CB-SEM with 40 people | The sample is too small there too.
Q "Our data is not normal. We have no other reason for PLS-SEM." What do you say?
! What should come first: the goal and the model, or the shape of the data?
+ It is a weak reason when it stands alone | PLS-SEM does not need normal data, but the other method can often handle such data too. Start with your goal and your model.
- It is the best of all reasons for PLS-SEM | Your goal and your model come first. The shape of the data is only an extra point.
- It is wrong, PLS-SEM needs normal data | PLS-SEM does not need normal data.
- It is wrong, you must first delete the data that is not normal | Data that is not normal is common, and you do not delete it for this.
Q Which sentence sounds like an <b>excuse</b> and not like a reason?
+ "We had no time to find more people" | This does not say why the method fits.
- "The model is big, with many constructs" | This is a real reason for PLS-SEM.
- "Service is formative in our model" | This is a real reason for PLS-SEM.
- "We need the scores for a second analysis" | This is a real reason for PLS-SEM.
Q A model runs with 20 people, and the program shows no error. Is the result safe?
! A program can calculate with every number. Does it check if the number of people is enough?
+ No, running is not the same as being right | Few people give shaky results.
- Yes, no error means a safe result | The program does not judge your sample.
- Yes, PLS-SEM is always safe | It depends on your data too.
- No, the program should have stopped at 100 | There is no such stop in the program.
Q Your model is big, and two of its constructs are formative. Which method fits?
! Which of the methods can handle parts that form a construct without extra work?
+ PLS-SEM | Both points are good reasons for it.
- CB-SEM |
- A t-test | It only compares two means.
- Both have no way to do this | One of them handles this easily.
Q Which reason is a good one for <b>CB-SEM</b> and not for PLS-SEM?
! What is CB-SEM good at, where PLS-SEM has no well-accepted test?
+ I want to test how well the whole theory fits the data | CB-SEM has a test for this.
- I have formative constructs | This speaks for PLS-SEM.
- I want to predict | This speaks for PLS-SEM.
- I need a score for each person for a later step | This speaks for PLS-SEM.
Q In your report you must say why you used PLS-SEM. Which sentence is the best?
+ "We want to predict loyalty, and service is formative." | Both are real reasons.
- "The sample was too small for other methods." | This alone is not a good reason.
- "Everybody uses it." | This says nothing about your study.
- "The program was free." | This says nothing about your study.

@7-smaller ! The formula has a square in it: n = (2.486 ÷ path)².
Q You need about 155 people to find a path of 0.20. You are happy with finding a path of <b>0.40</b>. How many do you need?
+ About 4 times fewer | The path is 2 times bigger, and 2² = 4. So about 39 people.
- About 2 times fewer | The formula has a square: 2² = 4.
- About 4 times more | A big path is easier to find, so you need fewer people.
- The same number | The path is in the formula, so the number changes.
Q Which path is the <b>hardest</b> to find?
+ 0.08 | Small effects need the most people.
- 0.25 | There is a smaller one.
- 0.40 | A big path is easy to find.
- 0.60 | This is the easiest one.
Q You go from a path of 0.30 to a path of <b>0.10</b>. What happens to the number of people?
+ It gets about 9 times bigger | The path is 3 times smaller, and 3² = 9.
- It gets about 3 times bigger | The formula has a square: 3² = 9.
- It gets about 6 times bigger | Square means 3 × 3 and not 3 × 2.
- It gets about 3 times smaller | A small path needs more people, not fewer.
Q Why do you need <b>more</b> people for a small path?
! Think of hearing a very quiet voice in a loud room.
+ A small effect gets lost easily in the noise | With many people, luck plays a smaller part.
- A small path has more arrows | It is one arrow, like a big path.
- Small numbers take longer to calculate | The computer has no problem with small numbers.
- Small paths are always negative | Small and negative are two different things.
Q What does the number <b>2.486</b> in the formula stand for?
! It stays the same when you change the path. Which choices did you make before that?
+ A fixed number for a 5% level (one-sided) and 80% power | With another level, you use another number.
- The smallest path that you expect to find in your own model | This is the number that you divide by.
- The number of arrows | You need the arrows for the 10-times rule.
- The mean of the answers | The formula does not use any answers.
Q You have 100 people. Is this enough to find a path of 0.10?
+ No, you need more than 600 | (2.486 ÷ 0.10)² = 618.02, so 619 people.
- Yes, 100 is always enough | It depends on the path that you want to find.
- Yes, 10 × 10 = 100 | You multiplied the wrong things. Use (2.486 ÷ 0.10)².
- No, you need exactly 200 | Use the formula: (2.486 ÷ 0.10)² = 618.02, so 619 people.
Q What does <b>80% power</b> mean in this formula?
! Think of 10 studies of a path that is really there.
+ You find a real path in 8 of 10 studies | In 2 of 10 studies you would miss it.
- 80% of the people must answer | Power is not about who answers.
- The path is 0.80 | Power is not the path.
- 80% of the outcome is explained | This would be R².
Q The boss can pay for 160 people. What is the smallest path that you can find well?
+ About 0.20 | For 0.20 you need 155 people.
- About 0.02 | For this you would need more than 15,000 people.
- About 0.10 | For this you need more than 600 people.
- Every path, 160 is a big number | Small paths need many more people.
Q Two teams: A wants to find a path of 0.15, B a path of 0.30. Who needs more people?
+ A, about 4 times more | Half the path means 2² = 4 times more people.
- B, about 4 times more | A big path is easier to find.
- A, about 2 times more | The formula has a square: 2² = 4.
- Both need the same | The path is in the formula.
Q Why is this method better than the <b>10-times rule</b>?
! What do you put into the formula that the 10-times rule does not ask for?
+ It looks at how big an effect you want to find | The 10-times rule only counts arrows, and it often gives too few people.
- It always gives a smaller number of people | It often gives a bigger number.
- It needs no formula | It has a formula: (2.486 ÷ path)².
- It counts the arrows better | It does not count arrows at all.

@7-order ! Would you trust a result from a broken ruler?
Q A friend starts with the path coefficients and loves them. What did your friend forget?
+ To check first if the questions measure well | Bad questions make the paths useless.
- To delete all the small paths from the model | You never delete results because they are small.
- To bootstrap the paths first | This tests the arrows. First you must know if the questions are good.
- To draw the model again | It is drawn already. First check the measurement.
Q The loadings of trust are terrible. What about the path "trust → loyalty" = 0.60?
+ You cannot trust it yet | You do not know what you have measured.
- It is fine, 0.60 is strong | A strong number from a bad measure is still a bad result.
- It must be negative | Bad loadings do not decide the sign.
- It becomes 0 | The number stays, but it means nothing safe.
Q In which order do you check the results?
+ Measurement, structure, extra questions like mediation | First the ruler, then the arrows, then more.
- Structure, measurement, extra questions like mediation | First you must know if the questions measure well.
- Extra questions like mediation, structure, measurement | This is exactly the wrong way round.
- The order does not matter | A bad measure makes all the later steps useless.
Q What does "check the <b>measurement</b> model" mean?
! Look at the word "measurement". Which lines in the drawing are the measurement?
+ Look if the questions measure the constructs well | This is the first check.
- Look if the arrows between constructs are strong | This is the second check.
- Look if enough people opened the e-mail | This is about the survey.
- Look if the outcomes have a high R² | R² belongs to the structural model. This is the second check.
Q PLS repeats its steps until the numbers <b>almost stop changing</b>. What is this called?
! The numbers come closer and closer to one point and then stay there.
+ Convergence | It must happen before the limit of rounds (3,000 in SmartPLS 4).
- Confirmation | This is testing a theory that you already have.
- Correlation | This shows how two things move together.
- Rotation | You know this from factor analysis.
Q The algorithm did <b>not</b> stop before the limit of 3,000 rounds. What do you do?
! The numbers were still moving when the program had to stop. Are they finished?
+ Do not use the results, look for the problem | The numbers were still changing.
- Use the results, because 3,000 rounds are a lot | The numbers are not stable yet.
- Take the mean of all the rounds | You need the stable end result.
- Set the limit to 10 | Then it stops even earlier, but nothing is solved.
Q What does the PLS algorithm make for each person and each construct?
! At the end you want to know how much trust Anna has. What does she get?
+ A score | It is made from the answers of this person.
- A hypothesis | You make the hypotheses yourself.
- A p-value | You get p-values with bootstrapping, not per person.
- A new question | The questions are fixed after the survey.
Q You have checked the measurement model, and all is fine. What comes next?
! The questions are fine. What did you want to know in the first place?
+ The structural model | Now you may look at the arrows.
- A new survey | The questions work, so you can use the data.
- The questionnaire | This came long ago.
- The conclusion | First you must look at the arrows.
Q Which picture explains why you check the measurement first?
! The questions are the tool, and the paths are what you measure. Which picture has a bad tool?
+ With a broken ruler you cannot say how long the table is | The questions are the ruler, the arrows are the table.
- With a long ruler you can measure faster than with a short one | It is about being right and not about being fast.
- With two tables you need two rulers | This has nothing to do with the order.
- With no table you need no ruler | This has nothing to do with the order.
Q When do you look at <b>mediation</b>?
! The extra question uses the paths. What must be fine before you look at it?
+ After the measurement and the structural model | It is an extra question about the arrows.
- Before everything else | First check if the questions measure well.
- Between the survey and the data check | You need the results of the model first.
- Never in PLS-SEM | PLS-SEM can do this. You will learn it in unit 11.

@7-single ! Can you compare one answer with another one?
Q You measure trust with only one question: "Do you trust us?" What can you <b>not</b> check?
+ If the measure is reliable | There is no second question to compare it with.
- If the people answered | You can see this in the data.
- The mean | You can calculate the mean of one question.
- If trust is linked to loyalty | You can calculate this. You just do not know how good it is.
Q For which one is <b>one question</b> enough?
! Three of these are feelings. Which one is a simple fact?
+ Age | It is a fact. More questions would not help.
- Trust | This is a feeling. Use several questions.
- Joy | This is a feeling. Use several questions.
- Stress | This is a feeling. Use several questions.
Q For which one should you use <b>several</b> questions?
! Three of these are simple facts. Which one is a feeling?
+ How much people like the brand | This is a feeling. Several questions show if the answers agree.
- The year of birth | This is a fact. One question is enough.
- The number of shops that a firm has | This is a fact. One question is enough.
- The country people live in | This is a fact. One question is enough.
Q A person misunderstands one question. When is this <b>less</b> bad?
+ When the construct has four questions | The other three still show the right picture.
- When the construct has one question | Then the only answer is wrong.
- It is always the same | More questions make one mistake less important.
- When the question is about a strong feeling | Feelings are easy to misunderstand. You need more questions there.
Q What does "reliable" mean here?
! A reliable measure gives a steady picture. Where do you see this when there are several questions?
+ The answers to the questions agree with each other | You need at least two questions to see this.
- The people are honest | You cannot see this from one number.
- Most people gave high numbers, so the result is good | Reliable is not the same as high. All the answers can be low and still agree.
- The construct has a strong effect | This is the path and not the measure.
Q You used one question for the sales of a firm last year. Is this a problem?
! Is this a feeling or a number from the books of the firm?
+ No, sales are a fact | One question is fine for facts.
- Yes, you always need three | You need several for feelings and not for facts.
- Yes, the program will stop | The program accepts one question.
- Yes, sales must be formative | One clear fact needs no parts.
Q Your survey is too long. Where can you save questions <b>without</b> much risk?
! For which things is one question enough?
+ Ask only once for age and income | They are facts, so one question each is enough.
- Ask only once about trust | Then you cannot check how good the measure is.
- Ask only once about satisfaction | Then you cannot check how good the measure is.
- Ask only once about stress | Then you cannot check how good the measure is.
Q "Our construct 'love for the brand' has one question. It works, the program shows a loading of 1." What do you say?
+ With one question the loading is always 1, so it tells you nothing | There is nothing to compare it with.
- Perfect, 1 is the highest loading, so this is the best measure you can have | It is only 1 because there is no other question.
- 1 is too low | A loading can never be above 1.
- The program has a mistake | This is normal with one question.
Q Three questions on joy: two people give 6, 6, 7 and 2, 1, 2. What do you see that you could not see with <b>one</b> question?
+ Each person answers the three in a similar way | So the questions agree with each other.
- The mean of joy for these two people | You also get a mean from one question.
- Who is happier | You could also see this with one question.
- The number of people | This has nothing to do with the number of questions.
Q What is the best plan for a <b>feeling</b> like satisfaction?
! You want to be able to check if the answers agree. What do you need for that?
+ Use several questions that mean nearly the same | Then you can check if the answers agree.
- Use one very long question | It is still one question. And a long one is hard to understand.
- Use one question, but ask a lot more people to answer it | More people do not show you if the question is good.
- Do not measure feelings | You can measure them if you do it carefully.

@7-refform
* Joy: "I smile here", "I have fun here" | 0 | Joy causes both answers. They go up together. | In a formative measure the questions are different parts. Here both say nearly the same.
* Good hotel stay: "The bed was good", "The breakfast was good", "The location was good" | 1 | Three different parts that build the stay. | In a reflective measure all answers go up together. But the bed can be good and the location bad.
* Being drunk: number of beers, number of wines | 1 | The drinks build it. One can be high and the other 0. | In a reflective measure all go up together. But many people drink only beer.
* Being drunk: "I walk strangely", "I speak unclearly" | 0 | Being drunk causes both. They are signs of the same thing. | In a formative measure the parts build the construct. But walking strangely does not make a person drunk.
* Fear of risk: "I like to play it safe", "I avoid risks" | 0 | The fear causes both answers. | In a formative measure the questions are different parts. Here both say nearly the same.
* Wealth: house, savings, car | 1 | Three different parts that build wealth. | In a reflective measure all go up together. But a person can have savings and no car.
* Healthy life: "I do sport", "I sleep long enough", "I eat fresh food" | 1 | Three different parts that build a healthy life. | In a reflective measure all go up together. But a person can sleep well and eat badly.
* Brand love: loving the brand, feeling close to it | 0 | The love causes both. | In a formative measure the questions are different parts. Here both say nearly the same.
* Quality of an app: "It is fast", "It looks nice", "It is safe" | 1 | Three different parts that build the quality. | In a reflective measure all go up together. But an app can look nice and still be slow.
* Tiredness: feeling sleepy, having no energy | 0 | Tiredness causes both. | In a formative measure the questions are different parts. Here both say nearly the same.

@7-cbsem
* A boss asks what makes customers buy again next year | 0 | Predicting and finding the drivers: PLS-SEM. | CB-SEM is made to test if a whole theory fits the data. Here the boss wants to predict.
* You need to know how close the table from your model is to the real table | 1 | This is the fit of the whole model: CB-SEM. | PLS-SEM has no well-accepted test for the fit of the whole model.
* "Service" is built from delivery, returns and staff | 0 | This construct is formative. PLS-SEM handles it easily. | CB-SEM can use formative constructs only with extra rules, and this is often difficult.
* Trust makes people buy, and buying makes them trust more | 1 | This is a loop. CB-SEM can work with it. | PLS-SEM does not allow loops between the constructs.
* Two questions use nearly the same words, so their errors should be linked | 1 | Only CB-SEM lets you link error terms. | PLS-SEM does not let you link the errors of two questions.
* You want one number per person for trust, to use it in another method | 0 | This number is a score. PLS-SEM gives it to you. | CB-SEM does not give one clear score per person.
* The model is very big, with many constructs and questions | 0 | PLS-SEM works well with big models. | CB-SEM gets difficult when the model is very big.
* The answers are far from a normal curve | 0 | PLS-SEM does not need normal data. | The usual CB-SEM needs data that is close to normal.
* A theory is 20 years old, and you want to confirm it | 1 | Confirming a theory: CB-SEM. | PLS-SEM is made to predict and to find drivers. Here you want to confirm.
* You want the highest possible R² for the outcome | 0 | This is the goal of PLS-SEM. | CB-SEM wants to copy the covariance table. A high R² is not its goal.
`;
