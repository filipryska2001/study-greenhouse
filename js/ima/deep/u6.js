// Unit 6: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    why: ['What factor analysis does', `
A doctor sees fever, cough and a sore throat. The doctor does not treat three things. Behind them is one thing: a cold. Factor analysis does the same with survey questions. It looks for the few hidden topics behind many answers.

How does it find them? It looks at the <b>correlations</b> between the questions. If people who like the delivery also like the repairs and the hotline, these three answers go up and down together. Factor analysis puts them in one group, called a <b>factor</b>.

What is it good for?

- <b>Make things simpler.</b> 3 topics are easier to explain than 20 questions.
- <b>Avoid overlap.</b> 20 questions that are alike would give high VIF values in a regression. 3 factors do not.
- <b>Check your survey.</b> Do your trust questions really belong together, or do some of them measure something else?

> <b>Example:</b> Solsikke Bikes asks 12 questions. The analysis finds three groups: service, design and price. In the next step the firm uses these three as predictors of loyalty.

<b>Watch out:</b> three methods sound alike. <b>Factor analysis</b> groups questions. <b>Cluster analysis</b> groups people. <b>Regression</b> explains an outcome. In factor analysis there is no outcome. All questions are equal.`],
    efacfa: ['Exploratory or confirmatory', `
The difference is what you know before you start.

<b>Exploratory factor analysis (EFA)</b> is like walking in a new city without a map. You do not say which question belongs where. Every question may load on every factor, and the data shows you the groups. You use it when a topic is new, or when you wrote new questions.

<b>Confirmatory factor analysis (CFA)</b> is like checking if a map is right. You already have a theory: questions 1 to 3 measure trust, questions 4 to 6 measure quality. You fix this before, and then you test how well the data fits. If it does not fit, the map was wrong.

> <b>Example:</b> a student group invents 15 questions about "joy of riding". Nobody has studied it before, so they use EFA. Later another group uses the same questions with new people and tests the structure from the first study with CFA.

In a good project you do not use both on the <b>same</b> people. If the data gave you the groups, the same data will of course agree with them. This is like marking your own exam. Take new people, or split the sample into two halves.

How does this fit with PLS-SEM? There you also say before which question belongs to which construct. So it is closer to the confirmatory way of thinking. The step "check the measurement model" (unit 8) does this job.`],
    kmo: ['KMO: do the questions have enough in common?', `
Factor analysis looks for groups of questions that move together. If nothing moves together, there are no groups. So first you check if it is worth starting.

The <b>KMO</b> (Kaiser-Meyer-Olkin) is a number between 0 and 1. It compares two things: how strongly the questions are linked, and how much of this is only between <b>two single</b> questions. If many questions share something, KMO is high. If there are only links between single pairs, KMO is low, because a pair alone is not a topic.

- Below 0.50: do not do it.
- 0.50 to 0.70: possible, but not great.
- 0.70 to 0.80: good.
- Above 0.80: very good.

> <b>Example:</b> you mix questions about shoe size, favourite music and the weather. KMO would be very low, because there is no common topic. With 12 questions about one shop you will often see values around 0.80.

What if KMO is too low? Look at the value for <b>each question</b>, called <b>MSA</b>. Take out the question with the lowest MSA and calculate again. Often one or two strange questions pull everything down. More people can also help.

<b>Watch out:</b> KMO is not a p-value, and it is not explained variance. High is good, and it can never be above 1.`],
    bartlett: ["Bartlett's test", `
Bartlett's test asks a very simple question: is there <b>any</b> correlation between the questions at all? Its H0 says no: every question stands alone, and all correlations are zero.

Here you <b>want</b> to reject H0. A small p-value is good news, because then you know that there is something to group.

> <b>Example:</b> p < 0.001. If the questions really had nothing to do with each other, you would almost never see a table of correlations like yours. So you go on. With p = 0.40 you would stop.

Many students get this wrong, because they learned "small p means a difference, and a difference is bad". But a small p is never good or bad by itself. It only says that H0 does not fit. So always ask: <b>what does H0 say here?</b> Then you know if you want to reject it.

Why do you need KMO too? Bartlett is very easy to pass. With many people, even tiny correlations give a small p. So it only tells you that the questions are not <b>completely</b> unrelated. KMO tells you if they have <b>enough</b> in common. You need both, and KMO is the stricter one.

In a report: "The KMO was 0.84, and Bartlett's test was significant (p < 0.001), so the data is suitable for a factor analysis."`],
    eigen: ['The eigenvalue and the Kaiser rule', `
Imagine that every question brings one coin. With 12 questions there are 12 coins on the table. The factors share these coins. The <b>eigenvalue</b> says how many coins a factor gets, so how much of all the answers it can explain.

The first factor always gets the most, the second one gets the most of what is left, and so on. All the eigenvalues together always give the number of questions.

The <b>Kaiser rule</b> says: keep the factors with an eigenvalue <b>above 1</b>. One coin is what a single question brings. A factor with 0.8 explains less than one question. Then you could just use the question itself, so the factor does not make anything simpler.

> <b>Example:</b> 10 questions with the eigenvalues 3.8, 2.1, 1.3, 0.8, 0.6 and five smaller ones. Three are above 1, so you keep three factors. Together they explain (3.8 + 2.1 + 1.3) ÷ 10 = 72%.

Is the rule perfect? No. 1.02 stays and 0.98 goes, although they are nearly the same. With many questions the rule often keeps too many factors. So look at the scree plot too, and ask if the groups make sense. A newer method, <b>parallel analysis</b>, compares your eigenvalues with those from random data. It is often better.

<b>Watch out:</b> the limit is 1, not 0.05 and not 0.50. An eigenvalue is counted in questions.`],
    scree: ['The scree plot', `
"Scree" is the pile of loose stones at the foot of a mountain. A <b>scree plot</b> looks like this: first a steep mountain, then a flat field of small stones. You want to keep the mountain and leave the stones.

The plot shows the factors from left to right and their eigenvalues as height. The first factors are high, because they catch real topics. At some point the line bends and gets flat. The factors after the bend only catch bits of luck, and they are all about equally small.

How to read it: find the <b>bend</b> (the elbow). Keep the factors <b>before</b> the line gets flat. The first dot on the flat part does not count.

> <b>Example:</b> the heights are 4.0, 2.5, 0.8, 0.7, 0.6 and 0.5. From 2.5 to 0.8 there is a big fall. After that the steps are tiny. So you keep two factors.

Sometimes there is no clear bend, or there are two. Then two people can read the same plot in two ways. That is its weak point. So use more than one sign:

- the Kaiser rule (above 1)
- the scree plot
- the explained variance (in business research people often want about 60% in total)
- your theory: can you give each factor a clear name?

If the signs do not agree, try both solutions and take the one that makes more sense. Say in your report how you decided.`],
    explained: ['Explained variance of a factor', `
Every question that you put in brings the same amount of difference to explain. So the whole is the <b>number of questions</b>. The eigenvalue is the piece that one factor explains, also counted in questions. The piece divided by the whole gives the share.

<b>Explained variance = eigenvalue ÷ number of questions</b> (times 100 for percent)

> <b>Example:</b> you have 20 questions, and the first factor has an eigenvalue of 5. It explains as much as 5 questions together: 5 ÷ 20 = 25%. If the second one has 3, it adds 15%. Together they explain 40%.

The same eigenvalue can be a lot or a little. An eigenvalue of 3 with 6 questions is 50%, but with 30 questions it is only 10%. That is why you must divide.

How much should all the kept factors explain together? There is no hard limit. In business research, about 60% is often seen as good, and sometimes less is accepted. The rest is what you give up to make things simpler. If you kept all the factors, you would explain 100%, but nothing would be simpler.

<b>Watch out:</b> after a rotation, the program shows a new share for each factor. The single shares change, because the factors turn and take over a bit from each other. After <b>varimax</b>, the total of the shares stays the same. After <b>promax</b> or <b>oblimin</b> the shares overlap, so do not add them. Use the total from before the rotation.`],
    comm: ['Communality', `
Now look at the table from the other side. The explained variance asks how much one <b>factor</b> explains in total. The <b>communality</b> asks how much of one <b>question</b> all the kept factors explain together.

How to get it: take the row of the question, <b>square</b> each loading and add them up. Why square? A loading is like a correlation. The square of a correlation is the shared part. You know this from R².

> <b>Example:</b> "The bike is comfortable" has the loadings 0.70, 0.30 and 0.10. Squared: 0.49 + 0.09 + 0.01 = 0.59. So the three factors explain 59% of the differences in this answer. The other 41% is special to this question, or it is noise.

What do you do with it? A communality below 0.50 means that the factors know less than half of the question. Maybe the question is not clear, or it is about a topic that no other question asks about. Look at it and think about dropping it.

Two directions in one table of loadings:

- Square and add along a <b>row</b>: the communality of a question.
- Square and add down a <b>column</b> (before rotation): the eigenvalue of a factor.

<b>Watch out:</b> square first, then add. If you add first and then square, you get a number that means nothing here. And this works only before the rotation or after varimax. After promax or oblimin the factors overlap, so you cannot get the communality this way. Read it in the table Communalities.`],
    loading: ['Loadings: which question belongs to which factor', `
A <b>loading</b> is the correlation between one question and one factor. It goes from −1 to 1. Close to 0 means that they have nothing to do with each other. Close to 1 or −1 means that they are strongly linked.

You read a loading table <b>row by row</b>. For each question, find the highest number and leave out the sign. That is the factor it belongs to.

How strong is strong?

- Below 0.40: weak. The question has little to do with the factor.
- 0.40 to 0.70: OK.
- Above 0.70: strong. The factor explains about half of the question or more, because 0.70² is 0.49.

> <b>Example:</b> "I often think about changing the shop" has loadings 0.10, −0.78 and 0.15. It belongs to factor 2, where the other questions are about loyalty. The minus shows that people who are high on factor 2 say no to this sentence. This often happens with questions that are asked in a negative way.

When you know which questions belong to a factor, read them together and find a name. "Fast repair", "friendly staff" and "good hotline" could be called "service". The name is your own interpretation, so choose it with care.

<b>Watch out:</b> if a question has no loading of 0.40 or more on any factor, it belongs nowhere. Take it out and run the analysis again, because the other numbers will change a little.`],
    cross: ['Cross-loadings', `
A good question measures one thing. A question with a <b>cross-loading</b> has a high loading (0.40 or more) on two or more factors. So it stands with one foot in each group.

Why is this a problem? You want to say "these questions measure service" and "these measure price". If one question belongs to both, the two topics get mixed. When you calculate a score for service, you also get a bit of price into it.

> <b>Example:</b> "I get a lot for my money when I bring my bike to the repair shop" is about price <b>and</b> about service. It is no surprise that it loads on both factors. The sentence asks two things at once.

What can you do?

- <b>Read the question.</b> Often you see at once why it loads on two factors.
- <b>Rotate</b> the factors, if you have not done it yet. Before rotation cross-loadings are normal.
- <b>Drop the question</b> if the two loadings are close, for example 0.55 and 0.52. Then run the analysis again.
- <b>Keep it</b> if one loading is clearly higher, for example 0.75 and 0.41, and the question is important for the meaning.

Do not drop too much. Each factor should have at least three good questions in the end.

<b>Watch out:</b> a high communality does not save the question. The factors can explain a lot of it, and it can still be unclear which one it belongs to.`],
    rotation: ['Why you rotate the factors', `
Think of taking a photo of a house. From one corner you see two walls at the same time, and the picture is confusing. You walk around until you look straight at one wall. The house did not change, only your view did. This is <b>rotation</b>.

The first solution of a factor analysis wants the first factor to explain as much as possible. So almost all questions load on factor 1, and it is hard to give it a name. Rotation turns the factors until each question loads <b>high on one</b> and <b>low on the others</b>. This is called a simple structure.

> <b>Example:</b> before rotation, "fast repair" has 0.60 and 0.55. After rotation it has 0.80 and 0.15. Now you see where it belongs.

What changes and what stays?

- The <b>loadings</b> change. That is the goal.
- The share that <b>each</b> factor explains changes.
- The <b>total</b> explained variance stays the same.
- The <b>communality</b> of each question stays the same.

So rotation does not make your data better. It only makes it easier to read. It is not cheating, because no information is added or lost.

<b>Watch out:</b> rotate after you have decided how many factors you keep. If you keep only one factor, there is nothing to rotate.`],
    varimax: ['Orthogonal or oblique rotation', `
There are two families of rotation. The question behind them is: may the factors be <b>linked</b> with each other?

<b>Orthogonal</b> (for example <b>varimax</b>): the factors stay at a right angle, so their correlation is zero. The result is easy to read. And there is no overlap when you use the factors in a regression.

<b>Oblique</b> (for example <b>promax</b> or <b>oblimin</b>): the angle may change, so the factors may correlate. You also get a table that shows how strongly the factors are linked. SPSS then shows two loading tables. Read the <b>Pattern Matrix</b> to see which question belongs where.

> <b>Example:</b> service and trust. A shop with good service will often be trusted more. It would be strange to force these two to have a correlation of zero. So an oblique rotation fits better.

How do you choose? In marketing most topics are linked a little. So many researchers start with an oblique rotation and look at the correlations between the factors. If they are all very small (below about 0.3), they switch to varimax, because it is easier to read. Often both show the same groups.

Many older articles use varimax, also when it does not fit well. If you use it, say why.

<b>Memory trick:</b> <b>o</b>rthogonal means at a right angle, like the corner of a room. <b>Ob</b>lique means leaning. Things that lean can lean towards each other, so they may correlate.`],
    pca: ['Principal component analysis and factor analysis', `
Both methods turn many questions into a few new variables. But they start from a different idea.

<b>PCA</b> is like packing a suitcase. You want to keep as much as possible in less space. It uses <b>all</b> the variance of the questions, also the part that only belongs to one question. The new variables are called <b>components</b>. They are only a summary, built from the questions.

<b>Factor analysis</b> is like being a detective. It asks what hidden cause makes the answers move together. It uses only the <b>shared</b> variance. The special part of each question and the noise are left out. The new variables are called <b>factors</b>.

> <b>Example:</b> "fast repair" and "friendly staff" are both high when somebody likes the service. This is the shared part. But "fast repair" also depends on spare parts, and this has nothing to do with friendly staff. PCA packs it in too. Factor analysis leaves it out.

When do you use which one?

- You want fewer variables for a next step, and you do not care what is behind them: PCA.
- You want to understand a hidden topic like trust: factor analysis.

With many questions and high loadings, the results are often nearly the same. SPSS uses PCA as its standard setting, so many articles say "factor analysis" when they did a PCA. Write clearly which one you used.`],
    loadtable: ['How to work through a loading table', `
A loading table has the questions in the rows and the factors in the columns. Work through it in three rounds.

<b>Round 1: row by row.</b> Mark the highest loading in each row (leave out the sign). Now you know where each question belongs.

<b>Round 2: look for trouble.</b> Is there a row with two high numbers (0.40 or more)? That is a cross-loading. Is there a row with no high number? That question belongs nowhere. Both may have to go.

<b>Round 3: column by column.</b> For each factor, read all the questions that you marked in this column. What do they have in common? That is the name.

> <b>Example:</b> factor 2 has high loadings for "good value" (0.81), "fair price" (0.78) and "many discounts" (0.66). A good name is "price". "Discounts" would be too narrow, because only one question is about discounts.

The numbers of the factors mean nothing. Factor 1 is not better than factor 3. It only explains more. In another sample the same topic could be factor 2.

After you drop a question, run the analysis <b>again</b>. All the loadings change a little, and sometimes another question becomes unclear. Drop one question at a time.

<b>Watch out:</b> do not name a factor after only one question. So check that at least two, better three, questions load high on it. A factor with one question is not a group.`],
    steps: ['The way through a factor analysis', `
The steps build on each other, like building a house. If you skip one, the next one stands on nothing.

- <b>Check the data</b> (KMO, Bartlett, enough people). If the questions have nothing in common, you stop here and save time.
- <b>Choose the number of factors</b> (Kaiser rule, scree plot, theory).
- <b>Rotate</b> these factors. The result of a rotation depends on how many factors you keep. So the number must come first.
- <b>Read the loadings and name the factors.</b> Drop unclear questions and run it again.
- <b>Check the reliability</b> of each group with Cronbach's alpha (0.70 or higher).

> <b>Example:</b> a group starts with 15 questions. KMO is 0.82. Four eigenvalues are above 1, and the scree plot agrees. After the rotation one question loads on two factors, so it goes out. With 14 questions the picture is clear. The four alphas are 0.84, 0.79, 0.73 and 0.58. The last group is weak, so they look at its questions again.

What comes after? You can take the average of the questions in each group. This gives one score per person and topic. You can use these scores in a regression or a t-test.

In your report, say at least: how many people and questions, KMO and Bartlett, how you chose the number of factors, which rotation, the loading table, the explained variance and the alphas. Then others can follow what you did.`],
    spss: ['How to read the output of a factor analysis in SPSS', `
SPSS gives you many tables. Start with two of them.

The first one is <b>KMO and Bartlett's Test</b>. It tells you if you may go on. You want a KMO of 0.50 or higher and a Sig. below 0.05. If this goes wrong, stop. SPSS still prints all the other tables, also for answers that have nothing to do with each other. So a table with factors does not prove that there are factors.

The second one is <b>Total Variance Explained</b>. It has one row for each possible component, the strongest first. At the start there are as many components as questions.

- <b>Total</b> is the eigenvalue. Count the rows above 1: this is the Kaiser rule.
- <b>% of Variance</b> is the share of this component: Total ÷ number of questions.
- <b>Cumulative %</b> adds up the shares from the top. Read it in the row of the last factor that you keep.

> <b>Example:</b> 10 questions, and the first totals are 3.0, 2.0 and 0.8. Two rows are above 1. The shares are 30% and 20%, so Cumulative % in row 2 shows 50%. The two factors explain half of the variance.

You can check the table: all totals together give the number of questions, and the last row always shows 100%.

<b>Watch out:</b> do not take the Cumulative % from the first row below 1. This factor is not one of yours.`],
  },
  of: {
    '6-why': 'why pca', '6-efacfa': 'efacfa why', '6-kmo': 'kmo bartlett', '6-bartlett': 'bartlett kmo', '6-kaiser': 'eigen scree', '6-eigen': 'eigen explained', '6-scree': 'scree eigen', '6-explained': 'explained eigen',
    '6-comm': 'comm loading', '6-loading': 'loading cross', '6-cross': 'cross loading', '6-rotation': 'rotation varimax', '6-varimax': 'varimax rotation', '6-pca': 'pca why', '6-table': 'loadtable cross', '6-steps': 'steps kmo', '6-output': 'spss explained eigen',
  },
};
