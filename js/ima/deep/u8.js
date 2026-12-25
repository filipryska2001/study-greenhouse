// Unit 8: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    l708: ['Why the limit for a loading is 0.708', `
A <b>loading</b> says how strongly one question is linked to its construct. You can read it like a correlation: 0 means no link, 1 means a perfect link.

To know <b>how much</b> of the question the construct explains, you square the loading. This is the same idea as R² in regression. So a loading of 0.60 explains only 0.36, which is 36%. The rest, 64%, is error: how this person reads the words, their mood, or something else the question also asks about.

Now the limit is easy to understand. You want more construct than error in the question. The border is exactly half and half. And the number that gives 0.50 when you square it is <b>0.708</b>.

> <b>Example:</b> with a loading of 0.90 the construct explains 81% of the question. With 0.80 it is 64%, with 0.70 it is 49%, and with 0.50 only 25%. So a loading of 0.50 sounds like "half", but it is only a quarter.

In the output you will often see 0.70 as the limit. This is only rounded, to make life easier.

You also need the loading to be <b>significant</b>. Bootstrapping tells you this (unit 9). In practice this is the easy part: a loading above 0.70 is almost always significant.

<b>Watch out:</b> 0.708 is for <b>reflective</b> questions. In a formative construct you look at the weights first, and a loading of 0.50 can be enough.`],
    low: ['What to do with a weak loading', `
A loading under 0.708 is not a reason to press "delete" at once. There are three zones. Only in the middle one you must think.

- <b>Below 0.40:</b> always delete. The construct explains less than 16% of the question. It measures something else.
- <b>From 0.40, but below 0.708:</b> stop and think.
- <b>0.708 or higher:</b> keep.

In the middle zone you ask two questions. <b>First:</b> are the AVE and the reliability of the construct already OK? If yes, keep the question, because you have no problem to solve. If no, try what happens without it. Delete it only if this lifts the AVE or the reliability above the limit. <b>Second:</b> do you lose an important part of the meaning?

> <b>Example:</b> trust has the loadings 0.85, 0.80 and 0.55. The AVE is 0.56 and passes. So you keep all three. In another construct the loadings are 0.78, 0.74 and 0.45, and the AVE is 0.45. Without the weak question it is 0.58. Here you delete it.

Why not always delete? Every question brings a bit of meaning. If you delete until everything looks perfect, you may end up with two sentences that are nearly the same. The numbers are nice, but the construct got very narrow. Also, weak loadings are normal when a scale is new.

<b>Watch out:</b> delete one question at a time and run the model again. All the other numbers change a little.`],
    indrel: ['Indicator reliability: the squared loading', `
The squared loading has its own name: <b>indicator reliability</b>. Indicator is another word for question. It says which share of the differences in the answers comes from the construct.

Why square? A correlation of 0.80 does not mean "80% the same". It is a number for the strength of a link. Only the square can be read as a share. You have seen this before: in a regression with one predictor, R² is exactly the squared correlation.

So every question is split into two parts that add up to 1:

- <b>loading²</b>: the part that comes from the construct
- <b>1 − loading²</b>: the error, the part that comes from everything else

> <b>Example:</b> the loading is 0.75. Squared: 0.5625. So about 56% of the differences in this answer come from the construct, and about 44% are error.

A number between 0 and 1 always gets <b>smaller</b> when you square it. If your result is bigger than the loading, you took the root or multiplied by 2.

You need this small calculation again and again:

- The average of the squared loadings of a construct is the <b>AVE</b>.
- The errors go into the <b>composite reliability</b>.
- In factor analysis the squared loadings of a row give the <b>communality</b>.

So if you understand this one, you understand half of the unit.`],
    ave: ['AVE: average variance extracted', `
The squared loading tells you about <b>one</b> question. The <b>AVE</b> tells you about the whole construct: on average, how much of its questions does the construct explain?

The name says how to do it. "Variance extracted" is the explained share, so the squared loading. "Average" means that you add them up and divide by the number of questions.

> <b>Example:</b> the loadings are 0.90, 0.70 and 0.60. Squared: 0.81 + 0.49 + 0.36 = 1.66. Divided by 3: 0.553. The construct explains 55% of its questions on average. This is above 0.50, so it passes.

The limit <b>0.50</b> has a clear reason. Below it, the questions contain more error than construct. Then you cannot really say that they measure this idea.

In the example, one loading (0.60) is weak and the AVE still passes. The strong questions carry the weak one. That is why you do not delete a question only because its own loading is below 0.708.

This check is called <b>convergent validity</b>. To converge means to come together: the questions should come together in one point, the construct.

Order of the steps: <b>square, add, divide</b>. If you take the average first and square it after, you get another number.

<b>Watch out:</b> the AVE looks only inside one construct. It does not tell you if this construct is different from the others. For that you need HTMT.`],
    aveneg: ['What it means when the AVE is too low', `
An AVE below 0.50 says: in the questions of this construct there is more error than construct. If the AVE is 0.40, the idea behind the questions explains only 40% of the answers. 60% come from other things.

Why does this happen?

- One question is about something slightly different.
- One question is hard to understand or asked in a negative way ("I do not dislike ...").
- The idea has several sides, and you put them all into one construct.

What do you do? Look at the loadings. Often one of them is much lower than the others. If you take out this question, the AVE goes up. Before you do it, read the question and ask if you lose something important.

> <b>Example:</b> loyalty has the loadings 0.82, 0.79 and 0.38. The AVE is 0.48. The weak question is "I have the app of the firm". This is about technology, not about loyalty. Without it, the AVE is 0.65.

Can the reliability be good while the AVE is too low? Yes. Reliability grows when you have more questions, even when each one is only so-so. The AVE does not grow, because it is an average. So always look at both.

If no question stands out and all loadings are around 0.65, deleting will not help much. Then the scale is weak. Say it openly in the report and use a better scale next time.`],
    cr: ['Composite reliability ρc', `
Reliability asks: if you measured again, would you get nearly the same result? With several questions you can estimate this without asking again. You compare what the questions <b>share</b> with what is only <b>noise</b>.

<b>Composite reliability (ρc)</b> uses the loadings. The idea is a simple share: good part ÷ (good part + error part).

- <b>Good part:</b> add the loadings, then square the sum.
- <b>Error part:</b> for each question 1 − loading², then add them up.

Why do you square the <b>sum</b> and not each loading? The questions all pull in the same direction, so together they get stronger than one by one. Think of three people who push a car at the same time. The errors go in different directions, so they do not help each other. You only add them.

> <b>Example:</b> the loadings are 0.80, 0.80 and 0.70. The sum is 2.30, squared 5.29. The errors are 0.36 + 0.36 + 0.51 = 1.23. ρc = 5.29 ÷ 6.52 = 0.811. This is good.

Because of the square, every extra question lifts ρc. So 10 weak questions can reach a high reliability. This is why you also need the AVE.

Good is 0.70 to 0.90. From 0.60 it is OK in exploratory research. Above 0.90 is not wanted, and from 0.95 it is too high.

<b>Watch out:</b> AVE and ρc use the same loadings. AVE: square first, then add. ρc: add first, then square.`],
    alpha: ["Cronbach's alpha", `
<b>Cronbach's alpha</b> is the oldest and most famous number for reliability. It asks if the questions of one construct go up and down together.

The trick is to compare two things. First, the variance of each single question, added up. Second, the variance of the <b>sum</b> of all answers. If the questions agree, some people have high numbers everywhere and others have low numbers everywhere. Then the sums are very different, and their variance is big. If the questions do not agree, high and low answers cancel out inside each person. Then the sums are all alike, and their variance is small.

> <b>Example:</b> three questions have the variances 1.0, 1.4 and 1.6, together 4.0. The variance of the sum is 10. Then 1 − 4 ÷ 10 = 0.60, and 3 ÷ 2 × 0.60 = 0.90. The questions agree a lot.

The part M ÷ (M − 1) makes sure that the best possible value is 1.

Two weak points of alpha:

- It treats all questions as <b>equally good</b>. In real life some have a higher loading. So alpha is often a bit too low.
- It gets higher when you <b>add questions</b>. A high alpha with 15 questions is nothing special.

Because alpha is careful and ρc is a bit too friendly, the truth often lies between them. That is why the PLS-SEM book also likes ρA.

<b>Watch out:</b> never use alpha for a formative construct.`],
    rel: ['How to judge a reliability number', `
For alpha, ρA and ρc you use the same scale. It is not "the higher the better". There is a good zone with a problem on both sides.

- <b>Below 0.60: too low.</b> The answers do not go together. The score is mostly noise.
- <b>0.60 to 0.70: only for exploratory research.</b> If you study something new, with new questions, this is still OK. In a normal study it is not.
- <b>0.70 to 0.90: good.</b>
- <b>0.90 to 0.95: not wanted.</b> Check if some questions are nearly the same. If each one has its own meaning, you can keep them and say why.
- <b>0.95 or more: too high.</b> The questions are copies of each other, or people clicked the same number everywhere.

> <b>Example:</b> think of three friends who tell you about a film. If they all say something different, you know nothing (too low). If they use exactly the same words, they probably copied from each other, and you have only one opinion (too high). If they say the same thing in their own words, you can trust it (good).

What do you do when it is too low? Look for the question with the lowest loading and check what it asks. Sometimes a question was asked in a negative way and somebody forgot to turn the numbers around. Then reliability falls a lot.

Which of the three do you report? All three, in one table. If they do not agree, look at ρA first, because it normally lies between the other two.`],
    rel95: ['When reliability is too high', `
It feels strange that a number can be too good. But think about why you ask several questions. Each one should show the idea from a slightly different side. Together they catch the whole idea.

If the reliability is 0.95 or more, the questions no longer do this. There are two usual reasons:

- <b>The questions are nearly the same sentence.</b> "I am satisfied", "I am very satisfied" and "I am happy with it" give you one piece of information three times.
- <b>People did not read.</b> One person clicks 5, 5, 5, 5 and another one 2, 2, 2, 2 (straight-lining). Each of them agrees perfectly with themselves. If many people do this, all the reliabilities go up.

> <b>Example:</b> a survey has one page with 12 questions about trust, and the reliability is 0.97. You look at the data and find 40 people who gave the same number 12 times. Without them it is 0.88.

What is so bad about it? The construct gets very narrow. It measures one sentence exactly and misses the rest of the idea. This is a problem for the <b>meaning</b>, although the numbers look great. And your survey is longer than it has to be, so more people stop in the middle.

What do you do? First clean the data. If the number is still too high, take out questions that repeat the others.

In the exam, "the higher, the better" is a typical wrong answer for reliability.`],
    three: ['Alpha, ρA and ρc: three numbers for one question', `
All three numbers ask the same thing: do the questions of a construct agree? They differ in how they treat the questions.

<b>Cronbach's alpha</b> acts as if all questions were equally good. When they are not, it gives a number that is a bit too low. It is the careful one.

<b>Composite reliability ρc</b> uses the loading of each question. Good questions count more. But in PLS-SEM the loadings are often a bit too high, so ρc is a bit too high as well. It is the friendly one.

<b>ρA</b> uses the weights that PLS gives the questions. It normally lies between the two, and it is the best guess for the true value.

> <b>Example:</b> alpha = 0.78, ρA = 0.80, ρc = 0.86. You can say: the true reliability is somewhere between 0.78 and 0.86, and all three pass 0.70. If alpha is 0.68, ρA 0.71 and ρc 0.80, you say: it is just OK.

Why report all three? If all three pass, the reader is sure. If only ρc passes, the reader knows that it is close. A report that shows only the best number looks like it hides something.

All three grow when you add more questions. So they do not tell you if a single question is good. For this you look at the loadings.

<b>Memory trick:</b> from low to high it is alpha, ρA, ρc. In the alphabet A also comes before C.`],
    htmt: ['HTMT: how to calculate it and what it compares', `
You have questions about trust and questions about price. If the two ideas are really different, a trust question should go together with the <b>other trust questions</b> much more than with the price questions. HTMT turns this into one number.

- <b>On top:</b> the average correlation <b>between</b> the two constructs (each trust question with each price question).
- <b>At the bottom:</b> the average correlations <b>inside</b> trust and <b>inside</b> price, joined into one number (multiply them, then take the square root).

A low result means that the questions stay in their own group. A result close to 1 means that people answer the two sets of questions as if they were one.

> <b>Example:</b> between: 0.40. Inside the first: 0.70. Inside the second: 0.60. 0.70 × 0.60 = 0.42, and the root is 0.648. 0.40 ÷ 0.648 = 0.617. This is far below 0.85, so the two are different.

Why the square root of the product and not the normal average? It is called the <b>geometric mean</b>, and it is used when you compare correlations. The normal average would be 0.65 here, so the two are often close. But the formula uses the root.

You can also read HTMT as the correlation that the two constructs <b>would have</b> if you could measure them without any error. This is why 1 means "the same thing".

The name is long: heterotrait-monotrait ratio. Hetero = different, mono = one, trait = idea.`],
    limits: ['The limits for HTMT, and discriminant validity', `
<b>Discriminant validity</b> means that two constructs are really two different things. If it fails, you have one idea with two names. Then the model cannot say which of the two has the effect.

HTMT has two limits. Which one you use depends on the <b>meaning</b> of the two constructs, and you decide before you look at the number.

- <b>0.85</b> when the ideas are clearly different, like price and design.
- <b>0.90</b> when they are close to each other, like trust and satisfaction. People who are satisfied often trust the firm too. So a higher value is normal here.

> <b>Example:</b> HTMT = 0.88. For service and price this is too high. For satisfaction and loyalty it still passes, because these two are close in meaning.

What do you do when HTMT is too high?

- Look for a question that is linked to both constructs, and think about taking it out.
- Ask if the two constructs are perhaps really one. Then join them.
- Check the survey: did the questions of the two constructs use nearly the same words?

<b>Watch out:</b> this is one of the few numbers where <b>low is good</b>. For loadings, reliability and AVE you want high numbers. For HTMT and VIF you want low ones.

Check every pair. With 5 constructs there are 10 pairs, so in the output you see a triangle of numbers.`],
    htmtci: ['Why you also bootstrap the HTMT', `
Your HTMT comes from one sample. With other people it would be a bit higher or lower. So an HTMT of 0.83 looks fine, but the true value could be 0.88. To be careful, you ask: how high could it still be?

<b>Bootstrapping</b> gives the answer. The computer draws thousands of new samples from your own data and calculates HTMT each time. This gives a range of likely values, the confidence interval. You look at the <b>upper end</b>, because high is the bad side.

The rule: the upper end must be <b>below the limit</b> you chose (0.85 or 0.90).

> <b>Example:</b> trust and price have an HTMT of 0.78, and the interval goes from 0.69 to 0.84. The upper end is below 0.85, so you can be quite sure that they are different. If the interval went up to 0.91, you would say: in this sample it looks fine, but it is not certain.

Compare this with the interval of a path. There you ask if <b>zero</b> is inside, because zero means "no effect". For HTMT you ask if the <b>limit</b> is inside, because the limit means "too much alike". The tool is the same, but the question is different.

Older texts only check if <b>1</b> is inside the interval. This is a very weak test, because an HTMT of 0.97 would pass. The newer advice is to use 0.85 or 0.90.

For the program: choose a one-sided interval at the 5% level, because only the upper end matters.`],
    fl: ['The Fornell-Larcker check', `
This is the classic check for discriminant validity from 1981. The idea is nice and simple: a construct should share more with <b>its own</b> questions than with any <b>other construct</b>.

What it shares with its own questions is the AVE. What it shares with another construct is their squared correlation. So the AVE must be bigger than all the squared correlations. In the table people use the other form: the <b>square root of the AVE</b> must be bigger than the correlations themselves. This is the same rule.

How to read the table: the roots stand on the <b>diagonal</b>, the correlations stand under it. For each construct look at its diagonal number, then look <b>left</b> in the row and <b>down</b> in the column. If one number is higher than the diagonal, the construct fails.

> <b>Example:</b> trust has 0.80 on the diagonal. Its correlations are 0.55 with price and 0.83 with satisfaction. 0.83 is higher than 0.80, so trust fails. It shares more with satisfaction than with its own questions.

Why do we use HTMT today? Researchers made data where two constructs were nearly the same and tested both checks. Fornell-Larcker often said "everything is fine". HTMT found the problem. The reason: in PLS-SEM loadings are a bit too high, so the AVE is too high, and the check gets too easy to pass.

You still need to understand it, because you will see it in many articles.`],
    cross: ['Cross-loadings: one name, two rules', `
A <b>cross-loading</b> is the loading of a question on a construct that is <b>not</b> its own. You meet this word twice in the course, and the rule is not the same.

- <b>Factor analysis (unit 6):</b> the computer looks for the groups. A question with 0.40 or more on two factors belongs to both, and this is a problem.
- <b>PLS-SEM (unit 8):</b> you already said which question belongs to which construct. The constructs are linked by arrows, so a question on trust also goes together with loyalty. High cross-loadings are normal. You only compare: the loading on the <b>own</b> construct must be the highest one in the line.

> <b>Example:</b> trust_1 has 0.85 on trust and 0.60 on loyalty. It passes, because 0.85 is higher. trust_2 has 0.64 on trust and 0.71 on loyalty. It fails: people answer it more like a question on loyalty.

What do you do with a question that fails? Read it again. Maybe it uses a word that belongs to the other construct. Often you take it out and run the model again.

This check is old and weak. Two constructs can be nearly the same, and every question still passes by a tiny bit. So you use <b>HTMT</b> to decide, and cross-loadings to find the question that makes the trouble.

<b>Watch out:</b> passing this check does not mean that the loading is high enough. For this you still need 0.708.`],
    flroot: ['Why the root of the AVE stands on the diagonal', `
The Fornell-Larcker table wants to compare two numbers: how much a construct has in common with its own questions, and how much with other constructs. But you can only compare numbers that are made in the same way.

The <b>AVE</b> is an average of <b>squared</b> loadings. The <b>correlations</b> between constructs are <b>not squared</b>. It would be like comparing square metres with metres. So you must bring them to the same form. You undo the square with the square root.

> <b>Example:</b> the AVE is 0.49 and the correlation with another construct is 0.60. If you compare them directly, 0.49 is lower, and it looks like the construct fails. But the root of 0.49 is 0.70. This is higher than 0.60, so it passes.

You could also square the correlation: 0.60² = 0.36, and this is lower than 0.49. You get the same answer. The root is only more common.

What does the root mean? It is a bit like a "typical loading" of the construct. If all the loadings were equal, the root of the AVE would be exactly this loading.

The root of a number between 0 and 1 is always <b>bigger</b> than the number. So the diagonal number must be higher than the AVE. If yours is lower, you squared it.

A good AVE is at least 0.50. So on the diagonal you want to see 0.71 or more.`],
    table: ['How to judge a full measurement table', `
In every PLS-SEM article there is a table with one row for each construct and columns for alpha, ρA, ρc and AVE. Read it <b>column by column</b>, because every column has its own limit.

- <b>Alpha, ρA, ρc:</b> 0.70 to 0.90 is good. From 0.60 only in exploratory research. 0.95 or more is too high.
- <b>AVE:</b> 0.50 or more.

A construct can fail in one part and pass in the other. The two parts ask different things. Reliability asks if the questions <b>agree</b>. The AVE asks if the construct <b>explains enough</b> of them.

> <b>Example 1:</b> alpha 0.75, ρc 0.82, AVE 0.44. The reliability is fine but the AVE is too low. This is typical for a construct with many questions that are all so-so.
> <b>Example 2:</b> alpha 0.25, ρc 0.66, AVE 0.54. The AVE passes but the reliability does not. This is typical for a construct with only two or three questions, where one is strong and another is weak.

What to do next? Go back to the loadings of the construct with the problem and look for the weakest question.

A good sentence for the report: "All constructs show good reliability (ρc between 0.81 and 0.89) and convergent validity (AVE between 0.56 and 0.71)." Then name the exceptions openly.

<b>Watch out:</b> HTMT is not in this table. It compares pairs, so it needs its own table.`],
    formno: ['Why these checks do not work for formative constructs', `
All the numbers in this unit are built on one idea: the construct causes the answers, so the answers must <b>agree</b>. Alpha, ρA, ρc and AVE all measure agreement in some way.

In a formative construct the parts build the construct. Nobody says that they must agree. So a low alpha is not a sign of bad quality. It says nothing at all.

> <b>Example:</b> how busy is a student? You ask about hours of work, number of courses and number of children. Together they show how busy the person is. But a student with three children may take only one course. The correlations are low, alpha is maybe 0.15, and still the measure is good.

If you used the rules of this unit here, you would do real damage. You would delete "number of children", because it does not fit with the others. Then alpha goes up, but you have lost an important part of the idea.

So the first question is always: <b>reflective or formative?</b> Only then you choose the checks.

- <b>Reflective:</b> loadings, reliability, AVE, HTMT.
- <b>Formative:</b> redundancy analysis, VIF, weights (unit 9).

The program shows you all numbers for all constructs, even when they make no sense. It does not think for you. In your report, leave the cells for AVE and reliability empty for formative constructs, or write "n/a" (not applicable). This shows that you understood it.`],
    order: ['The order of the four checks', `
You go from small to big: first one question, then the group, then the whole construct, and at last a comparison between constructs.

- <b>1. Loadings:</b> is each question strongly linked to its construct? (0.708 or higher)
- <b>2. Reliability:</b> do the questions agree with each other? (0.70 to 0.90)
- <b>3. AVE:</b> does the construct explain at least half of its questions? (0.50 or higher)
- <b>4. HTMT:</b> is it different from the other constructs? (below 0.85 or 0.90)

> <b>Think of a football team.</b> First you look at each player. Then you look if they play well together. Then you ask if the team is good as a whole. And only then you compare it with other teams.

Why does the order matter? Every step can change the numbers of the steps after it. If you delete a question in step 1, reliability, AVE and HTMT all change. If you started with HTMT, you would have to do everything twice.

If something fails, go back to the loadings, because this is where the reason usually is. Change one thing, run it again and check all four once more.

<b>For the exam</b> it helps to learn each check as a pair: the question it asks and its limit. The two long names are also a pair. <b>Convergent</b> validity (AVE): the questions come together. <b>Discriminant</b> validity (HTMT): the constructs stay apart.`],
  },
  of: {
    '8-708': 'l708 indrel', '8-low': 'low l708', '8-indrel': 'indrel l708', '8-ave': 'ave indrel', '8-cr': 'cr ave', '8-alpha': 'alpha three', '8-rel': 'rel three', '8-rel95': 'rel95 rel', '8-three': 'three alpha', '8-avewhat': 'aveneg ave',
    '8-htmtcalc': 'htmt limits', '8-htmt-read': 'limits htmt', '8-htmt': 'limits htmt', '8-ci': 'htmtci limits', '8-fl': 'fl flroot', '8-flroot': 'flroot fl', '8-cross': 'cross limits', '8-table': 'table rel ave', '8-formno': 'formno order', '8-order': 'order formno',
  },
};
