// Other versions of the questions in unit 6. How to write them: see parse() in ../variations.js
export default String.raw`
%Exploratory factor analysis = Exploratory (EFA) means that you do not know the groups yet and the data shows them. That does not fit here.
%Confirmatory factor analysis = Confirmatory (CFA) means that you already have a theory about the groups and test it. That does not fit here.
%Cluster analysis = Cluster analysis puts <b>people</b> into groups. That is not the goal here.
%Regression = Regression explains one outcome with predictors. Here there is no outcome to explain.
%ANOVA = ANOVA compares the means of three or more groups. Here you do not compare means.
%Varimax = Varimax keeps the factors uncorrelated. Check if that is what is asked here.
%Promax = Promax lets the factors correlate. Check if that is what is asked here.

@6-why ! What gets grouped: people or questions?
Q A hotel asked 20 questions. The answers on bed, pillow and noise go together. What can factor analysis do with them?
+ Join them into one topic, like "sleep" | Questions that move together have one topic behind them.
- Predict how many guests will come | For a prediction you need regression.
- Put the guests into three groups that are alike | This is cluster analysis. Factor analysis groups questions.
- Compare the hotel with two others | For this you compare means, for example with ANOVA.
Q You have 30 survey questions, and it is hard to see a picture. Which method makes a few topics out of them?
+ Factor analysis | It finds questions that move together.
- Cluster analysis |
- ANOVA |
- Regression |
Q What is a <b>factor</b>?
+ A topic behind several questions | For example "service" behind delivery, repairs and hotline.
- A group of customers who are alike | This comes from cluster analysis. A factor is behind questions.
- The question with the highest mean | One question is not a factor.
- A number that you multiply with | In maths yes. Here it means a topic behind the answers.
Q Two questions do <b>not</b> move together at all. What does this mean for factor analysis?
! A factor is a topic that several questions share. What do two questions need to share a topic?
+ They probably belong to different factors | A factor joins only questions that move together.
- They surely belong to one factor | One factor needs questions that go together.
- One of them must be negative | A minus would still be a link. Here there is none.
- Some people did not give honest answers | Two questions can simply be about different things.
Q Why is it useful to have 3 factors and not 12 questions?
! Think of telling your boss about the result. What is easier to tell?
+ It is easier to understand and to use later | For example as three predictors in a regression.
- You need fewer people in the report | The people stay the same. You have fewer things to look at.
- The answers of the people become more exact | Factor analysis does not change the answers.
- The survey gets shorter for the people | They have already answered all 12 questions.
Q "Fast repair", "kind staff" and "good hotline" are high for the same people. What is the hidden thing?
! Read the three questions. What do all of them talk about?
+ Service | One topic explains why the three go together.
- Price | None of the three is about money.
- Design | None of the three is about how something looks.
- There is none | They move together, so there is probably one topic behind them.
Q Which question can factor analysis answer?
+ Which of my survey questions belong together? | This is exactly its job.
- Which of my customers belong together? | This is cluster analysis.
- Does trust raise loyalty? | This is regression.
- Do three countries differ in trust? | This is ANOVA.
Q What does factor analysis look at?
! The method does not read the words. It only sees numbers. How can it know that two questions belong together?
+ How strongly the questions are correlated | Groups of questions with high correlations become factors.
- How high the means of the questions are | Two questions can have the same mean and nothing in common.
- Which people did not answer | This is about missing data.
- Which question was asked first | The order of the questions does not make a factor.
Q A researcher says: "I want to find types of travellers." Is factor analysis right?
+ No, types of people need cluster analysis | Factor analysis finds groups of questions.
- Yes, it finds groups of all kinds | It only finds groups of questions.
- Yes, travellers are factors | Travellers are people. Factors are topics behind questions.
- No, you need a t-test | A t-test compares two means. It does not find types.
Q After a factor analysis you use "service", "price" and "design" as predictors of loyalty. What did you do first and second?
! You have many questions and one outcome. What must you do to the questions before you can use a few topics?
+ First factor analysis, then regression | First you made topics from questions, then you explained an outcome.
- First regression, then factor analysis | You need the three topics before you can use them as predictors.
- Two times factor analysis | Explaining loyalty with predictors is regression.
- Two times cluster analysis | You did not group people at all.

@6-efacfa ! Do you already know the groups?
Q A new survey on "digital stress", and nobody knows which questions belong together. What do you use?
+ Exploratory factor analysis | You do not know the groups, so the data must show them.
- Confirmatory factor analysis |
- An independent t-test | A t-test compares the means of two groups.
- A chi-square test | Chi-square looks at two variables that are names.
Q A famous scale says: questions 1 to 4 are trust, 5 to 8 are risk. You test this in Spain. What do you use?
+ Confirmatory factor analysis | You already know the groups and check if they hold.
- Exploratory factor analysis |
- Cluster analysis |
- ANOVA |
Q What does <b>exploratory</b> mean in EFA?
+ You let the data show the groups | You go in without a fixed idea.
- You already have a finished theory | This is confirmatory.
- You explain an outcome | This is regression.
- You ask only a few people | It has nothing to do with the number of people.
Q What does <b>confirmatory</b> mean in CFA?
+ You test groups that your theory gives you | The data can confirm them or not.
- You find new groups by surprise | This is exploratory.
- You confirm that all people answered every question | It has nothing to do with who answered.
- You make the p-value smaller | It is a test and not a way to change p.
Q First an EFA with 300 people, then a CFA with 300 <b>new</b> people. Why is this a good plan?
! The two methods have different jobs. Which job does each one have?
+ The first finds the groups, the second tests them | New people show if the groups were more than luck.
- The second repeats the first, so it is not needed | It does another job: it tests what the first one found.
- You need 600 people for one EFA | You do not. Each part has its own job.
- The CFA repairs mistakes in the EFA | It does not repair. It tests.
Q Which sentence belongs to a <b>CFA</b>?
+ "We expect that these five questions measure trust." | You say before which questions belong together.
- "Let us see which questions go together." | This is exploratory.
- "We want to find different types of customers." | This is cluster analysis.
- "We want to predict sales." | This is regression.
Q Which sentence belongs to an <b>EFA</b>?
+ "We have 25 questions and no idea about the topics behind them." | The data will show the groups.
- "The book says that there are three topics. Is this true here?" | You already have a theory. This is confirmatory.
- "Does the mean differ in four countries?" | This is ANOVA.
- "Does price change buying?" | This is regression.
Q What must you have <b>before</b> a CFA, but not before an EFA?
+ A theory about which question belongs to which factor | Without it you have nothing to confirm.
- Answers from people | You need them for both.
- Questions with numbers, for example from 1 to 7 | You need them for both.
- At least 1,000 people, so more than you need for an EFA | There is no such rule. What a CFA needs is a theory.
Q Your theory says two factors. The CFA fits badly. What does this mean?
! The theory said how the questions go together. What does a bad fit say about this?
+ The data does not support your two groups | Think again about the theory, or explore the data.
- The theory is proven | It is the opposite, the fit is bad.
- You must delete the people who do not fit | The people are not the problem. The groups do not fit.
- The questions have no numbers | Then you could not have run the CFA.
Q A student has a clear theory but runs an EFA "to see what comes out". What fits better?
+ A CFA, because the theory gives the groups | Then you test your theory directly.
- A t-test, because it is much easier to run | A t-test does not look at groups of questions.
- An EFA is the only way | With a theory, a CFA is made for this.
- A cluster analysis | This groups people and not questions.

@6-bartlett ! H0 says that the questions are not correlated. Do you want this to be true?
Q Bartlett's test gives p = 0.002. What does it mean for your factor analysis?
+ Good, the questions are correlated | You reject "not correlated". So there can be groups.
- Bad, p is too small | Here a small p is what you want.
- Bad, there are no groups | A small p speaks <b>for</b> groups.
- Good, there are exactly two factors | Bartlett does not tell you the number of factors.
Q Bartlett's test gives p = 0.48. What does it mean?
+ The questions may have nothing in common | You cannot reject "not correlated". Then a factor analysis makes no sense.
- The data is perfect for a factor analysis | For Bartlett you want a small p.
- 48% of the questions fit | p is not a share of questions.
- The factors explain 48% | You get this share from the eigenvalues.
Q What is the H0 of Bartlett's test?
! H0 always says "there is nothing". What would be "nothing" when you look for groups of questions?
+ The questions are not correlated | You hope to reject this.
- The questions are strongly correlated | H0 always says "nothing going on".
- All people gave the same answer | The test is about the questions and not about equal answers.
- The means of the groups are equal | This is the H0 of ANOVA.
Q In many tests a small p is what you hope for. And in Bartlett's test?
+ Also here you hope for a small p | A small p says that the questions do have something in common.
- Here you hope for a big p | A big p would mean that the questions may not be correlated.
- Here p does not matter | It is the result of the test. You need it.
- Here p must be exactly 0.05 | It must be below 0.05.
Q KMO is 0.82, and Bartlett gives p < 0.001. What do these two say together?
! Look at each one alone. KMO should be high. What should the p of Bartlett be?
+ The data is good enough for a factor analysis | KMO is above 0.50, and Bartlett is significant.
- KMO is fine, but the result of Bartlett is bad | p < 0.001 is just what you want.
- Bartlett is fine, but KMO is bad | 0.82 is really good. The limit is 0.50.
- Both are bad | Both are good.
Q Why does factor analysis need questions that are <b>correlated</b>?
! A factor is a shared topic. What do questions look like that share nothing?
+ A factor is what several questions share | If they share nothing, there is nothing to find.
- Correlated questions are shorter | The length does not matter.
- Then the means are higher | Means and correlations are two different things.
- Then you need no people | You always need people who answer.
Q Your Bartlett test is <b>not</b> significant. What do you do?
! A big p says that the questions may have nothing in common. Can you then find groups of questions?
+ Do not run the factor analysis with these questions | There is no sign that they belong together.
- Run it and hope for the best | You would look for groups that are probably not there.
- Turn p around, so that you report 1 − p | You may not change a result.
- Add 10 factors | More factors do not help when the questions have nothing in common.
Q Which pair do you check <b>before</b> a factor analysis?
! Two checks tell you if the questions have enough in common. The other pairs belong to other methods.
+ KMO and Bartlett | They tell you if the questions have enough in common.
- Alpha and beta | Alpha is a check at the end, or the level of a test.
- Mean and median | They show the middle of the answers.
- VIF and R² | They belong to regression.
Q "p = 0.01, so there is no correlation." What is wrong with this sentence about Bartlett's test?
+ A small p speaks against "no correlation" | You reject H0, so the questions are correlated.
- p should be compared with 1 and not with 0.05 | You compare it with 0.05.
- Bartlett is about means | It is about correlations between the questions.
- Nothing is wrong | Low p: H0 must go. And H0 is "no correlation".
Q Ten questions were filled with random numbers. What do you expect from Bartlett's test?
! Random numbers have nothing to do with each other. Is H0 then true or false?
+ A big p-value | Random numbers have nothing in common.
- A very small p-value | This would mean that the questions are correlated.
- A p-value of exactly 0 | p is never exactly 0, and here it should be big.
- An eigenvalue of 10 | Bartlett gives a p-value and not an eigenvalue.

@6-eigen ! An eigenvalue is counted in "questions".
Q A factor has an eigenvalue of 3. What does this mean?
! One question alone is worth 1. What is 3 worth then?
+ It explains as much as 3 questions together | That is a useful factor.
- It has 3 questions in it | It can have more or fewer. The number says how much it explains.
- It explains 3% of all the answers together | You must divide by the number of questions to get a percentage.
- It is the third factor | It is not its place in the list.
Q A factor has an eigenvalue of 0.6. Do you keep it with the Kaiser rule?
+ No, it explains less than one question | You want to make things simpler, and this factor does not help.
- Yes, 0.6 is above the limit of 0.5 | 0.5 is the limit for KMO. For eigenvalues it is 1.
- Yes, it is above zero | Being above zero is not enough. The limit is 1.
- No, it must be above 10 | The limit is 1.
Q Why is the limit of the Kaiser rule exactly <b>1</b>?
+ One question alone is worth 1 | A factor should be worth more than a single question.
- p can never be above 1 | This is true, but eigenvalues are not p-values.
- There is always at least one factor | There can be many. The 1 is what one question is worth.
- 1 is the highest eigenvalue | Eigenvalues can be much higher, for example 4.1.
Q You have 10 questions. How big are all eigenvalues <b>together</b>?
+ 10 | Each question brings 1. So all together are worth 10.
- 1 | One question alone is worth 1. You have 10.
- 100 | You may think of percent. Eigenvalues are counted in questions.
- 0 | Then there would be nothing to explain.
Q Eigenvalues: 3.8, 1.02, 0.97, 0.5. Which one is just <b>below</b> the Kaiser limit?
! Remember the limit. Then look for the number that just misses it.
+ 0.97 | It is close to 1, but not above it.
- 1.02 | It is just above 1, so you keep it.
- 3.8 | This is far above 1.
- 0.5 | It is below 1, but not "just" below. There is one closer to 1.
Q Which factor do you find <b>first</b> in the list?
! The list is sorted. What would you like to see first: the strong or the weak ones?
+ The one with the highest eigenvalue | The list goes from the strongest to the weakest factor.
- The one with the lowest eigenvalue | It comes last, because it explains the least.
- The one with the best name | You give the names at the end.
- The one that belongs to question 1 | The order comes from the eigenvalues.
Q The Kaiser rule says 4 factors, but the fourth has 1.01 and makes no sense. What can you do?
! 1.01 is only just above the limit. Is there a second tool that can help you to decide?
+ Look at the scree plot and the theory too | The rule is a guide. 1.01 is hardly more than one question.
- You must keep it, a rule is a rule | You may think. A factor that makes no sense does not help anybody.
- Drop all four | The first three can be very good.
- Change 1.01 to 0.99 | You may never change a result.
Q What is an <b>eigenvalue</b> good for?
! You compare it with 1 and then say yes or no. To what do you say yes or no?
+ To decide how many factors you keep | Above 1: keep. Below 1: drop.
- To decide who stays in the sample | This is data cleaning.
- To test a hypothesis with p | The eigenvalue is not a p-value.
- To see which question is the easiest | It says how much a factor explains.
Q With 8 questions, one factor has an eigenvalue of 4. How much of the variance does it explain?
+ 50% | 4 of 8 questions is one half.
- 4% | You must divide by the number of questions: 4 ÷ 8.
- 8% | 8 is the number of questions.
- 100% | Then the eigenvalue would be 8.
Q A friend keeps all 12 factors for 12 questions. What is the problem?
! Why did you start a factor analysis? Did you reach this goal?
+ Nothing has become simpler | You wanted a few topics. Now you have as many factors as questions.
- 12 factors explain too little | Together they explain everything. But this does not help you.
- You need at least 13 factors | You can never have more factors than questions.
- The factors have no names | You could name them. But 12 topics are as many as before.

@6-loading ! Look for the highest loading. Leave out the sign.
Q A question has loadings 0.77, 0.15 and 0.09. Where does it belong?
+ To factor 1 | 0.77 is by far the highest.
- To factor 2 | 0.15 is weak, below 0.40.
- To factor 3 | 0.09 is almost nothing.
- To no factor | 0.77 is a high loading. The question is clear.
Q A question has loadings 0.10, 0.22 and <b>−0.74</b>. Where does it belong?
+ To factor 3 | Leave out the sign: 0.74 is the highest. The minus only shows the direction.
- To factor 2 | 0.22 is higher than −0.74 as a number, but it is a much weaker link.
- To factor 1 | 0.10 is almost nothing.
- To no factor, one is negative | A minus is no problem. The link is strong.
Q What is a <b>loading</b>?
! It goes from −1 to 1, and it belongs to one question and one factor. Which kind of number is that?
+ The correlation between a question and a factor | It shows how strongly the question belongs to the factor.
- The share that a factor explains of all questions | This comes from the eigenvalue.
- The number of questions in a factor | A loading belongs to one question and one factor.
- The mean answer to a question | A loading is not about how high the answers are.
Q A question has loadings 0.21, 0.18 and 0.25. What do you do with it?
! The highest one is not always high enough. What is the limit for a weak loading?
+ Think about dropping it, it belongs nowhere | All three are below 0.40, so they are weak.
- Put it in factor 3, 0.25 is the highest | It is the highest, but it is still very weak.
- Put it in all three factors | It hardly belongs to any of them.
- Call it a cross-loading | For a cross-loading you need two loadings of 0.40 or more.
Q "I wait too long" has a loading of −0.70 on "good service". What does the minus say?
! A minus means: when one goes up, the other goes down. Say this for service and waiting.
+ People who find the service good do not feel that they wait long | The question is the other way round. The link is strong.
- The question does not belong to service at all, so you must delete it | 0.70 is a strong link. The minus is only the direction.
- The question is wrong | It is fine. It just asks for the bad side.
- The service is bad | The loading is not about how good the service is.
Q Which loading shows the <b>strongest</b> link?
+ −0.85 | Without the sign it is 0.85, the biggest.
- 0.62 | It is strong, but 0.85 is bigger.
- 0.40 | This is just the lower limit in this unit.
- −0.10 | This is close to 0, so there is almost no link.
Q "Nice colours" loads 0.12 on factor 1 and 0.83 on factor 2. "Looks modern" loads 0.08 and 0.79. What does this say?
+ Both belong to factor 2, maybe "design" | They load high on the same factor.
- Both belong to factor 1 | Their loadings on factor 1 are very low.
- They belong to two different factors | Both are high on factor 2.
- They have cross-loadings | Each has only one high loading.
Q Which limit do you use for a <b>weak</b> loading in a factor analysis in this unit?
! Below this limit, a question and a factor have little to do with each other. The limit is not as strict as the 0.708 in PLS-SEM.
+ Below 0.40 | Some books say 0.30.
- Below 0.95 | Then nearly every question would be weak.
- Below 0.05 | This is the limit for p-values.
- Below 1 | A loading is never above 1.
Q A question has a loading of 0.80 on factor 1. How much of this question does factor 1 explain?
! A loading is like a correlation. What do you do with it to get a share in percent?
+ 64% | Square the loading: 0.80 × 0.80 = 0.64.
- 80% | You must square the loading first.
- 20% | This is 1 − 0.80. You must square the loading.
- 8% | You must square the loading: 0.80 × 0.80 = 0.64.
Q How do you find the <b>name</b> of a factor?
! A name should fit all questions that belong to the factor. How do you see which ones belong?
+ Look at the questions with high loadings and ask what they share | The computer cannot do this for you.
- Take the name of the first question that you asked in the survey | It may not even belong to this factor.
- The program writes it | The program only writes "Factor 1".
- Take the question with the lowest loading | It has the least to do with the factor.

@6-cross ! Does the question belong to one place or to two?
Q A question loads 0.61 on "price" and 0.57 on "quality". What is the problem?
+ It belongs to both factors | This is a cross-loading. It is not clear what the question measures.
- It belongs to no factor | Both loadings are high. It belongs to too many.
- It has a negative loading | Both numbers are positive.
- It was asked only once | Every question is asked once. This is normal.
Q Which question has a <b>cross-loading</b>?
+ 0.52 and 0.49 | Two loadings of 0.40 or more.
- 0.81 and 0.10 | Only one is high. This question is clear.
- 0.22 and 0.17 | Both are weak. It belongs nowhere, and that is another problem.
- 0.05 and 0.76 | Only one is high. This question is clear.
Q What can you do with a question that has a strong cross-loading?
! The question is unclear: it sits on two chairs. What is the simplest way to a clear table?
+ Drop it | Then each factor has only clear questions.
- Count it two times | Then the two factors get mixed even more.
- Ask it only in one country | It would still belong to two factors.
- Give it a new name | The name does not change what it measures.
Q "Good value for the quality" loads high on price <b>and</b> on quality. Why?
+ The sentence is about both things | People think of price and quality when they answer.
- The sample is too small | You cannot see this from the loadings. Read the sentence.
- The scale is wrong | The scale is not the problem. Read the sentence.
- The factors have no names | They have names here: price and quality.
Q Before the rotation, many questions load on two factors. After it, only one question does. What do you do?
! Which table do you use to decide: the one before or the one after the rotation?
+ Look only at this one question | Rotation made the picture clear. This one is still unclear.
- Drop all the questions that were unclear before | After the rotation they are clear. Keep them.
- Turn the rotation off | It helped you.
- Drop both factors | Most questions are clear now.
Q Loadings 0.71 and 0.38. Is this a cross-loading with the limit 0.40?
! Check both numbers with the limit in the question.
+ No, only one is 0.40 or higher | The question belongs to the first factor.
- Yes, both are above 0.30 | Some books use 0.30. In this course the limit is 0.40.
- Yes, every question has one | A clear question has only one high loading.
- No, for this one must be negative | The sign does not matter.
Q Why are cross-loadings a problem when you <b>name</b> the factors?
! You want one name for each group. What if a question stands in two groups?
+ The same question would describe two topics | Then the topics are not clearly different.
- A name may stand only one time in the table | A name is only a label. The problem is what the question measures.
- The computer needs one name per question | You name factors and not questions.
- Two factors may not have a name | Every factor gets a name.
Q A question loads −0.55 on factor 1 and 0.48 on factor 2. What is this?
! Leave out the minus. How many of the two numbers are 0.40 or higher?
+ A cross-loading | Leave out the sign: 0.55 and 0.48 are both above 0.40.
- A clear question for factor 2 | Without the sign, the link with factor 1 is even stronger.
- A weak question | Both links are above 0.40, so they are not weak.
- A typing mistake | A minus is normal. It shows the direction.
Q You have only 4 questions, and one has a cross-loading. What do you think about before you drop it?
! You will have fewer questions after it. What else could be gone?
+ If something important is lost | With few questions, each one counts. Maybe you can write it more clearly next time.
- If its p-value is above 0.05 | A loading table has no p-values. It is about what the question measures.
- If its mean is high | The mean does not matter for this.
- Nothing, you must always drop it | You <b>may</b> drop it. Think first.
Q What do you want to see in a <b>good</b> loading table?
! You want to see at once where each question belongs.
+ Each question high on one factor and low on the others | Then it is clear what belongs where.
- Each question high on all of the factors at the same time | Then all questions have cross-loadings.
- Each question low on all factors | Then the questions belong nowhere.
- All loadings the same | Then you cannot see any groups.

@6-rotation ! What changes: the total, or how you see it?
Q You rotate three factors that explain 60% together. How much do they explain after the rotation?
! You turn a photo. Is there more to see on it than before?
+ 60% | Rotation does not change the total. It only makes the loadings clearer.
- 90% | Rotation does not explain more.
- 20% | You divided by 3. All three together still explain 60%.
- 0% | Nothing gets lost.
Q What does a table look like <b>after</b> a good rotation?
! You rotate to see quickly where each question belongs. Which table shows this best?
+ One high loading per question, the others low | Then you can see at once what belongs where.
- All loadings are the same | Then you could not see any groups.
- All loadings are above 1 | A loading is a correlation. It is never above 1.
- There are more factors than before the rotation | The number of factors stays the same.
Q Rotation is like turning a photo that hangs crooked. What stays the same?
+ The picture itself | You only see it better. In the same way the total explained stays the same.
- How easy it is to look at | This is what gets better.
- Nothing | The picture is still the same. You only turned it.
- The angle of the photo | This is what you change.
Q When do you rotate?
! You turn the factors. So what must you know about the factors first?
+ After you have chosen the number of factors | You only rotate the factors that you keep.
- Before you check KMO | First you must know if the data is good enough.
- After you have named all of the factors | You need the clear loadings to find the names.
- Before you ask people | You need the answers first.
Q Before the rotation: 0.55 and 0.50. After it: 0.74 and 0.07. What happened to this question?
! Compare the two pairs of numbers. In which one do you see the place of the question at once?
+ It is clear now where it belongs | It has one high loading and one low one.
- It explains more people | A question does not explain people.
- It now measures something else than before | It is the same question with the same answers.
- It has a cross-loading now | It had one before. Now only one loading is high.
Q What does rotation <b>not</b> do?
+ Change how much is explained in total | It only shares it in another way between the factors.
- Make the loadings clearer | This is what it does. You had to find what it does <b>not</b> do.
- Help you to name the factors | It does help, because the groups are clearer. You had to find what it does <b>not</b> do.
- Turn the factors so that they fit better | This is what it does. You had to find what it does <b>not</b> do.
Q Two students have the same data. One rotates, the other does not. What is different?
+ The loadings in their tables | One table is much easier to read.
- The number of people | They have the same data.
- The answers of the people in the data | They have the same data.
- The total that is explained | Rotation does not change the total.
Q Which two families of rotation are there?
! Think of varimax and of promax. What is different between them?
+ Factors stay uncorrelated, or factors may correlate | Orthogonal (varimax) and oblique (promax, oblimin).
- For few questions, or for many questions | The number of questions does not decide this.
- Before the survey, or after it | You always do it after you have the data.
- Rotations with people, or rotations with questions | It always works with the loadings of the questions.
Q Your unrotated table is messy: everything loads a bit on factor 1. What do you do?
! A messy table is normal at this point. Which tool makes loadings easier to read?
+ Rotate and look again | This is normal before a rotation.
- Stop, the data is bad | A messy first table is normal.
- Keep only factor 1 | You would lose the other topics.
- Ask new people | The data can be fine. Rotate first.
Q Why do you rotate <b>before</b> you name the factors?
! You find a name from the questions with high loadings. When can you see these well?
+ Names come from clear groups | Only after the rotation do you see which questions belong together.
- The program asks for the names first | The program does not need names.
- Names change the loadings | A name changes nothing in the numbers.
- You could also name them first | Before the rotation you would not know which questions belong to them.

@6-varimax ! May the factors be correlated, or not?
Q Which rotation keeps the factors <b>uncorrelated</b>?
+ Varimax | It is an orthogonal rotation.
- Promax |
- Oblimin | Oblimin is oblique, so it lets the factors correlate.
- All of them | Some rotations let the factors correlate. That is the difference.
Q "Price" and "quality" are linked in people's heads. Which rotation do you take?
+ Promax or oblimin | They let the factors correlate.
- Varimax |
- None, linked topics cannot be rotated | They can. You just need an oblique rotation.
- It does not matter at all | It does. One kind forces the factors to be uncorrelated.
Q What does <b>oblique</b> mean for a rotation?
+ The factors may correlate | Promax and oblimin are of this kind.
- The factors must not correlate | This is orthogonal, like varimax.
- The factors are deleted | Rotation does not delete factors.
- The factors have no names | You give the names later. This has nothing to do with it.
Q You want to use the factors as predictors in a regression <b>without any overlap</b>. Which rotation helps?
+ Varimax | Its factors are uncorrelated, so they do not get in each other's way.
- Promax |
- Oblimin | Its factors may correlate. Then they can overlap in the regression.
- No rotation can do this | One kind keeps the factors uncorrelated.
Q You used promax. The two factors have a correlation of 0.02. What does this tell you?
! Promax allows a correlation. It does not force one. How big is it here?
+ The topics are nearly not linked, varimax would give almost the same | Promax allows a link, but it does not force one.
- You made a mistake, promax must give a high correlation | It only <b>allows</b> a correlation.
- The factors are the same | Then the correlation would be close to 1.
- You must delete one factor | Two topics that are not linked are perfectly fine.
Q Why is an oblique rotation often closer to real life?
! Think of price and quality in your own head. Do they have nothing to do with each other?
+ Topics in people's heads are often linked | People who like the service often trust the firm too.
- It always explains 100% of the answers | No rotation changes how much is explained.
- It finds more factors | You choose the number of factors before you rotate.
- It needs fewer people | It needs the same people.
Q Orthogonal means "at a right angle". What does this mean for the factors?
+ They are not correlated | Like two streets that go in totally different directions.
- They are the same | The same would mean that they go in one direction.
- They are negative | It is not about plus or minus.
- They are very strong | It says nothing about how strong they are.
Q Your two factors have a correlation of 0.55 after oblimin. A friend wants to use varimax. What do you say?
! Is 0.55 close to zero? What would varimax do with it?
+ Varimax would force them to be uncorrelated, and they are not | The oblique rotation fits better here.
- Good idea, because then the correlation of the factors becomes real | Varimax hides the link. It does not make anything more real.
- You need no rotation then | You need one that lets the factors correlate.
- 0.55 is not a correlation | It is one, and quite a strong one.
Q Match: varimax and promax.
+ Varimax: no correlation. Promax: correlation allowed | Orthogonal and oblique.
- Varimax: correlation allowed. Promax: no correlation | You turned it around.
- Both: no correlation | Promax is oblique, so it allows correlation.
- Both: only for two factors | Both work with any number of factors.
Q You do <b>not know</b> if your factors are correlated. What is a safe way?
! One kind lets you see if there is a correlation. The other kind sets it to zero. Which one can answer your question?
+ Start with an oblique rotation and look at the correlation | If it is close to 0, you can still use varimax.
- Start with varimax and look at the correlation of the factors there | Varimax always gives 0. So you would never find out.
- Ask new people first | You can find it out with the data that you have.
- Do not rotate | Then the loadings stay messy.

@6-pca ! One wants to shrink the data, the other looks for what questions share.
Q You only want to turn 40 questions into a few numbers. You do not care about hidden topics. What fits best?
+ PCA | It is made to make the data smaller.
- Confirmatory factor analysis |
- A t-test | It compares two means. It does not make data smaller.
- Cluster analysis |
Q You want to find the hidden topic <b>behind</b> the answers. What fits best?
+ Factor analysis | It uses only the part that the questions share.
- PCA | PCA wants to make the data smaller. It uses all the variance, also what is not shared.
- A chi-square test | This is for two variables that are names.
- Mean replacement | This fills gaps in the data.
Q Which part of the variance does <b>PCA</b> use?
! PCA wants to lose as little as possible. Does it leave a part out?
+ All of it | Also the part that only one question has.
- Only the shared part | This is what factor analysis uses.
- Only the part that is not shared | Then you would never find groups.
- None | Without variance there is nothing to look at.
Q "Fast repair" also depends on a missing spare part. Which method uses this special part of the question too?
! One method looks only at what questions share. The spare part is not shared.
+ PCA | It uses everything, shared or not.
- Factor analysis | It uses only what "fast repair" shares with the other questions.
- Both | Factor analysis leaves this part out.
- None of the two | One of them uses all the variance.
Q Your friend writes: "We did a PCA, also called factor analysis." What do you say?
! Compare their goals: are they really the same thing?
+ They are close, but not the same, so write which one you used | People often mix the names. A report should be clear.
- This is right, there is no difference, so you can use both names | PCA uses all variance, factor analysis only the shared part.
- PCA is a survey method | PCA is a way to analyse data that you already have.
- Factor analysis is only for people | It groups questions.
Q What do PCA and factor analysis have in common?
! What do you put in, and what do you get out, in both?
+ Both turn many questions into fewer numbers | And the results are often close to each other.
- Both put the people into groups that are alike | None of them does. This is cluster analysis.
- Both explain one outcome | None of them has an outcome.
- Both use only the shared part | PCA uses all the variance.
Q What is the goal of PCA in one sentence?
+ Keep as much of the data as possible in fewer numbers | It makes the data smaller.
- Test a theory about groups | This is confirmatory factor analysis.
- Find the hidden reason that stands behind the answers | This is closer to factor analysis.
- Compare three or more means | This is ANOVA.
Q A question has a lot of variance that <b>no other</b> question shares. Which method hardly uses this question?
+ Factor analysis | It looks only at what is shared.
- PCA | PCA uses all the variance, so also this part.
- Both use it fully | Factor analysis leaves out what is not shared.
- Both leave the question out | PCA uses it.
Q PCA and factor analysis on the same data give nearly the same groups. Is this strange?
! Both start with the same correlations. How different can the groups be?
+ No, this happens often | If questions share a lot, both see the same groups.
- Yes, one of them must be wrong | They are close to each other in many cases.
- Yes, PCA gives groups of people | PCA works with questions, like factor analysis.
- No, they are the same method | They are different: all variance or only the shared part.
Q Which sentence is about <b>factor analysis</b> and not PCA?
+ "A hidden topic makes people answer in this way." | It looks for the reason behind the answers.
- "We squeeze 30 columns into 4." | Making the data smaller is the goal of PCA.
- "We use all the variance of each question." | This is PCA.
- "We put customers into 4 groups." | This is cluster analysis.
`;
