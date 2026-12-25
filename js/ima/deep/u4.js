// Unit 4: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    h0: ['The null hypothesis and the alternative hypothesis', `
A hypothesis test works like a court. The judge starts with "not guilty" and only changes this when the evidence is strong. In statistics, "not guilty" is the <b>null hypothesis (H0)</b>: nothing is going on. There is no difference between the groups, or no link between two things.

The <b>alternative hypothesis (H1)</b> is the opposite: something is going on. This is normally the idea you are interested in. You do not test H1 directly. You look at how badly the data fits H0. If it fits very badly, you reject H0, and this supports H1.

Why start with H0 and not with H1? Because H0 is exact. "The difference is zero" tells the computer what to expect, so it can work out which results would be normal. "There is some difference" could mean 0.1 or 3 points, so nobody can calculate with it.

> <b>Example:</b> Solsikke Bikes asks if a test ride changes trust. H0: trust is the same with and without a test ride. H1: trust is different.

Both statements are about <b>all</b> customers (the population), not about your sample. In your sample the two means are almost never exactly equal. The question is if the gap is too big to be just luck.

<b>Watch out:</b> you say "reject H0" or "do not reject H0". You never say "H0 is proven". A court that says "not guilty" has not proven that the person is innocent. There was just not enough evidence.`],
    pvalue: ['What the p-value tells you, and what it does not', `
Imagine a world where H0 is true, so there is really no difference. You do the same survey in this world 1,000 times. Even here the two group means are never exactly the same, because each time you ask other people. Most gaps are small, and a few are big, only by luck.

The <b>p-value</b> says how often a gap as big as yours, or even bigger, would come up in this world. With p = 0.02 this happens in about 20 of the 1,000 surveys. So your result would be rare if nothing was going on.

> <b>Example:</b> a friend says that a coin is fair. You throw it 10 times and get heads 10 times. With a fair coin this happens in only about 1 of 1,000 tries. So you stop believing that the coin is fair. This is how a p-value works.

Four things p does <b>not</b> tell you:

- It is not the chance that H0 is true. p starts from the idea that H0 is true.
- It is not the chance that your own idea is right.
- It does not say how big the effect is. A tiny effect can have a very small p.
- It does not say if the effect is important for the firm.

A good sentence for the exam: "p is the chance of a result this strong or stronger, if H0 is true."`],
    alpha: ['The significance level, and how you decide', `
The <b>significance level</b> (alpha, α) is the line you draw before you look at the data. In business research it is normally 5%. It says how much risk of a false alarm you accept.

The decision has only two results:

- <b>p is below alpha:</b> reject H0. The result is called <b>significant</b>.
- <b>p is alpha or higher:</b> do not reject H0. The result is not significant.

> <b>Example:</b> with a 5% level, p = 0.049 is significant and p = 0.051 is not. The two results are nearly the same, but a rule needs a line somewhere. So always report the exact p, not only "significant". Then the reader can judge.

Why 5%? It is a tradition, not a law of nature. When a false alarm would be very expensive, people use 1%. In a first study of a new topic, some use 10%.

Why must you choose it <b>before</b>? If you look at p first and then move the line, you will always "find" something. This is like drawing the target around the arrow after you have shot.

<b>Watch out:</b> "not significant" does not mean "there is no effect". Maybe the effect is there, but your sample was too small to see it. That is why you do not write "accept H0". You write "H0 is not rejected".`],
    ci: ['The confidence interval', `
One sample gives you one number, for example a difference of 0.3 points. But another sample would give a slightly different number. A <b>95% confidence interval</b> shows this uncertainty. It gives a range of values that fit well with your data.

You can work it out for big samples: <b>result ± 1.96 × standard error</b>.

> <b>Example:</b> the difference is 0.30 and the standard error is 0.10. 1.96 × 0.10 is about 0.20. So the interval goes from 0.10 to 0.50.

What does the 95% mean? If you did the study again and again and made an interval each time, about 95 of 100 intervals would catch the true value. Yours is one of them, and you hope it is one of the good ones.

How to read it:

- <b>Is zero inside?</b> Zero means "no effect". If it is inside, you cannot rule out "no effect", so the result is not significant at 5%.
- <b>Is it narrow or wide?</b> A narrow interval means that you know the value quite exactly. A wide one means that you need more people.
- <b>What is the lowest value?</b> Ask if even this value would still matter for the firm.

For the tests in this unit, the interval and the p-value go together. If the 95% interval does not include zero, p is below 0.05. But the interval tells you more, because you also see the possible size. With <b>bootstrapping</b> (unit 9) the two can disagree a little when the result is close to the limit. Then say so in your report.

<b>Watch out:</b> an interval that is fully below zero, like [−0.5; −0.1], is significant too. The effect is just negative.`],
    tvalue: ['The t-value: signal divided by noise', `
A difference of 0.3 points: is this a lot? You cannot say before you know how much such numbers jump around by luck. The <b>standard error</b> tells you this. It is the normal size of the jump from one sample to the next.

The <b>t-value</b> puts the two together: <b>t = result ÷ standard error</b>. It counts how many standard errors your result is away from zero. Think of a radio: the result is the music, the standard error is the noise. A high t means that you hear the music clearly.

> <b>Example:</b> an effect of 0.40 with a standard error of 0.10 gives t = 4. The same effect with a standard error of 0.30 gives t = 1.33. The effect is equally big, but in the second study you cannot trust it.

What makes t bigger?

- A bigger effect.
- More people, because more people give a smaller standard error. With 4 times as many people, the standard error is about half as big.
- People who answer in a similar way, so less spread.

t and p say the same thing in two ways. When t goes up, p goes down. A t of 1.96 belongs to p = 0.05 in a big sample.

<b>Watch out:</b> you divide by the standard error, not by the standard deviation. The standard deviation shows how different the <b>people</b> are. The standard error shows how uncertain the <b>result</b> is.`],
    limits: ['The limits 1.65, 1.96 and 2.58', `
If nothing is going on, t-values gather around zero in a bell shape. Most of them lie close to zero. The further out you go, the rarer they get. The limits mark the places where it gets really rare:

- Only <b>10%</b> of the t-values are further out than <b>1.65</b> (plus or minus).
- Only <b>5%</b> are further out than <b>1.96</b>.
- Only <b>1%</b> are further out than <b>2.58</b>.

So if your t is 2.3, it is in the outer 5%, but not in the outer 1%. It is significant at 5% and not at 1%.

> <b>Example:</b> t = 1.80 is above 1.65 and below 1.96. In an article you would read "significant at the 10% level". With the normal 5% level, you say "not significant".

A stricter level has a <b>higher</b> limit. This is logical: if you want to be more sure, the result must stand out more.

These three numbers are for big samples. In a small sample the limit is a bit higher. With about 30 people it is around 2.04 for the 5% level, because a small sample is less certain. In normal survey studies with 100 or more people, 1.96 is close enough.

<b>Watch out:</b> compare without the minus sign. t = −2.8 is as strong as t = 2.8. The minus only says that the effect goes down and not up.`],
    errors: ['Type I and Type II errors', `
A test can only say "effect" or "no effect". The truth can also be "effect" or "no effect". So there are four cases, two good ones and two bad ones:

- There is an effect and you find it: right.
- There is no effect and you find none: right.
- There is no effect but you find one: <b>Type I error</b>, a false alarm.
- There is an effect but you do not find it: <b>Type II error</b>, a miss.

> <b>Example:</b> a doctor tells a healthy person "you are sick": Type I. A doctor tells a sick person "you are healthy": Type II.

What does it cost a firm? After a Type I error, Solsikke Bikes pays for a campaign that does nothing. After a Type II error, it throws away a campaign that would have worked. Both cost money, but you only notice the first one later. Nobody sees the chance that was missed.

The risk of a Type I error is <b>alpha</b>, the level that you choose (often 5%). The risk of a Type II error is <b>beta</b>. You do not choose beta directly. It depends on how many people you ask and how big the effect is.

The two pull against each other. If you make the level stricter, you get fewer false alarms but more misses. The only way to make both small is to ask more people.

<b>Memory trick:</b> think of the smoke alarm. Type I comes first: it rings too early, without a fire. Type II comes second: it is too late, because the fire is there and the alarm stays quiet.`],
    miss: ['Why a small study misses real effects', `
A result that is not significant can have two reasons. Either there is no effect, or there is one and your study was too weak to see it. From the p-value alone you cannot tell which one it is.

Think of looking for a small bird with bad binoculars. You see nothing. This does not mean that there is no bird. A small sample is like bad binoculars: the noise (the standard error) is so big that a real effect disappears in it.

> <b>Example:</b> the true effect is 0.20. In a study with few people the standard error is 0.16, so t is about 1.25: not significant. With a lot more people the standard error falls to 0.06. The same effect now gives t = 3.3: clearly significant. The world did not change, only your binoculars did.

So when a result is not significant, look at the <b>confidence interval</b>. If it is wide, for example from −0.10 to 0.50, the study does not know much. The effect could be zero, or quite big. If it is narrow around zero, for example from −0.03 to 0.04, you can say that a big effect is unlikely.

<b>Watch out:</b> do not write "the ad does not work" when p is high. Write "we did not find a significant effect", and say if the sample may have been too small. In the oral exam this shows that you understand the Type II error.`],
    power: ['Statistical power', `
<b>Power</b> is the chance that your study finds an effect that is really there. It is 1 − beta, where beta is the risk of missing the effect (Type II error). With a power of 80%, you find a real effect in 8 of 10 studies like yours, and you miss it in 2.

Power depends on four things:

- <b>The size of the effect.</b> A big effect is easy to see, a small one is hard.
- <b>The number of people.</b> More people means less noise.
- <b>The level (alpha).</b> A less strict level makes it easier to call something significant, but you also get more false alarms.
- <b>The spread of the answers.</b> Clear questions that people understand in the same way give less noise.

> <b>Example:</b> you compare two groups and want 80% power at the 5% level. For a medium difference (half a standard deviation) you need about 64 people in each group. For a small difference (0.2 standard deviations) you need almost 400 in each group.

You use power <b>before</b> the study, to plan how many people to ask. You decide which effect is the smallest one that would still matter, and then you work out the sample size. In unit 7 you do exactly this for PLS-SEM.

<b>Watch out:</b> do not mix up power and alpha. Alpha is about effects that are <b>not</b> there (you want few false alarms). Power is about effects that <b>are</b> there (you want to find many of them).`],
    big: ['Significant or important? The effect size', `
<b>Significant</b> means: this is probably not just luck. <b>Important</b> means: this is big enough to care about. These are two different questions, and a test only answers the first one.

Why can a tiny effect be significant? Look at the t-value: result ÷ standard error. With a huge sample, the standard error gets very small. Then even a very small result, divided by it, gives a high t. If you ask enough people, almost every difference becomes significant.

That is why you also report an <b>effect size</b>. It shows how big the effect is, and it does not grow only because you ask more people. Some that you meet in this course:

- <b>Cohen's d</b> for two means: the difference in standard deviations. About 0.2 is small, 0.5 medium and 0.8 large.
- <b>R²</b> for a regression: the explained share (unit 5).
- <b>f²</b> for one arrow in PLS-SEM (unit 10).

> <b>Example:</b> a new website raises satisfaction from 5.38 to 5.41, with p = 0.001. It is real, but nobody will notice 0.03 points. Another idea raises it from 4.8 to 5.5, with p = 0.04. For a manager the second one is much more interesting, although its p is higher.

There are four cases: real and big (act on it), real but tiny (say so), big but not significant (promising, ask more people), and small and not significant (leave it).

<b>Watch out:</b> "highly significant" does not mean "very strong effect". Use the word "significant" only for the p-value.`],
    which: ['How to choose the right test', `
You do not have to learn the tests one by one. Ask three questions in this order:

- <b>What kind of answers do I have?</b> Numbers (like satisfaction from 1 to 7) have a mean. Names (like country or brand) do not.
- <b>How many groups do I compare?</b> Two, or three and more.
- <b>Are they the same people?</b> Different people in each group, or the same people measured twice.

Then the test follows:

- Names and names: <b>chi-square test</b>. It counts how many people are in each box of a table and compares this with what you would expect if the two had nothing to do with each other.
- Numbers, two groups with different people: <b>independent t-test</b>.
- Numbers, the same people twice: <b>paired t-test</b>. It looks at the change of each person. So it does not matter that some people always give high numbers.
- Numbers, three or more groups: <b>ANOVA</b>. (With only two groups it gives the same p as the normal t-test. So people take the simpler t-test there.)
- Numbers and numbers: <b>correlation or regression</b>.

> <b>Example:</b> "Do men and women choose different bike colours?" Gender and colour are both names, so it is chi-square. "Do men and women spend different amounts?" Spending is a number and there are two groups, so it is an independent t-test. The groups are the same, but the kind of answer is different.

<b>Watch out:</b> "same people" can also be the same shops or the same firms. If each number in the first list has a partner in the second list, the data is paired.`],
    anova: ['ANOVA and the post hoc test', `
<b>ANOVA</b> compares the means of three or more groups in one test. H0 says that all the means are the same.

Why not do many t-tests? With four countries there are 6 pairs. Each test has a 5% risk of a false alarm. With 6 tests the risk of at least one false alarm grows to about 20%. ANOVA does everything in one test, so the risk stays at 5%.

How does it work? ANOVA compares two kinds of differences:

- the differences <b>between</b> the groups (how far the country means are from each other)
- the differences <b>inside</b> the groups (how different the people in one country are)

It divides the first by the second. The result is the <b>F-value</b>. If the countries differ much more than the people inside a country, F is high and p is small.

> <b>Example:</b> the means are Denmark 5.6, Spain 5.5, Poland 5.6 and Germany 4.7. ANOVA gives p = 0.004. You know that not all four are the same. It looks like Germany is different, but ANOVA itself does not tell you this.

To find out which groups differ, you do a <b>post hoc test</b>, for example Tukey or Bonferroni. It compares all the pairs and makes each comparison a bit stricter, so that the total risk stays at 5%.

<b>Watch out:</b> if the ANOVA is not significant, you normally stop. A post hoc test comes only after a significant ANOVA.`],
    sided: ['One-sided and two-sided tests', `
A <b>two-sided</b> test asks: is there a difference, up or down? A <b>one-sided</b> test asks only about one direction, for example: is it higher?

At the 5% level, the two-sided test splits its 5% into two halves: 2.5% for very high results and 2.5% for very low ones. That gives the limit 1.96. The one-sided test puts all 5% on one side. So its limit is lower: 1.65. If your result goes in the direction you expected, the p-value of the one-sided test is half as big.

> <b>Example:</b> t = 1.80. Two-sided: not significant, because 1.80 is below 1.96. One-sided: significant, because 1.80 is above 1.65. The data is the same, only the question is different.

This is exactly why there is a strict rule. You may use the one-sided test only when theory or earlier studies give you the direction, and you must decide this <b>before</b> you see the data. If you switch after you see t = 1.80, your real risk of a false alarm is higher than 5%.

There is also a price. If the effect goes strongly in the <b>other</b> direction, a one-sided test must say "not significant". You would miss a surprise.

In PLS-SEM articles you will see both. Many hypotheses have a direction ("trust has a <b>positive</b> effect"), so some authors use one-sided tests. Just say in your report which one you used. If you are not sure, use two-sided. Nobody will complain about being careful.`],
    table: ['How to read a table with group means', `
A table with two means and a p-value answers two questions. Always ask them in the same order.

<b>First: is there a difference?</b> Look at the p-value. If it is 0.05 or higher, stop here. You say "no clear difference", even if one mean is higher in your sample. The gap can be luck.

<b>Second: which way?</b> Only when p is below 0.05, you look at which mean is higher.

Why not look at the means first? Our eyes always find a "winner", because two means are almost never exactly the same. The p-value protects you from telling a story about luck.

> <b>Example:</b> Germany 5.18, Poland 5.04, p = 0.29. Say: "We find no significant difference between the countries." Do not say: "Germans are a bit more satisfied."

Can a small gap be significant and a bigger gap not? Yes. The p-value also depends on how many people answered and how different their answers are. A gap of 0.3 with many people who answer alike can be clear. A gap of 0.5 with few people who are very different can be luck.

A good sentence for a report names all the parts: "German customers trust the firm more (M = 5.41) than Polish customers (M = 4.88), p = 0.004." M stands for mean.

<b>Watch out:</b> if you test many rows, for example 20 questions, about one of them will be "significant" only by luck. So decide before which comparisons matter for your hypotheses.`],
    steps: ['Why the steps of a test have a fixed order', `
Every test in this course follows the same way: hypotheses, level, test, calculation, comparison, meaning. The order protects you from fooling yourself.

- <b>Hypotheses first.</b> If you look at the data first, you will find some pattern, and then you write a hypothesis that fits it. Of course the test then "works". This mistake has a name: HARKing (hypothesizing after the results are known).
- <b>Then the level.</b> You fix the rule before the game starts.
- <b>Then the test.</b> The kind of answers and the number of groups decide which one fits.
- <b>Then you calculate</b> the test value and the p-value. The computer does this part.
- <b>Then you compare</b> p with your level: reject H0 or not.
- <b>Then the meaning.</b> Say it in normal words, for the firm.

> <b>Example of the last step:</b> not "H0 is rejected, p = 0.01", but "Customers who had a test ride trust the firm more. The difference is 0.6 points on a 7-point scale. So the firm should offer more test rides."

Trying many tests until one gives p below 0.05 is called <b>p-hacking</b>. If you try 20 tests where nothing is going on, the chance to get at least one false alarm is about 64%.

In your group report you can follow the same order: theory and hypotheses, then method (level and test), then results, then discussion.`],
    spss: ['How to read a t-test in SPSS', `
SPSS gives you two tables for a t-test with two groups. The first one, <b>Group Statistics</b>, shows for each group the number of people, the mean and the standard deviation. The second one, <b>Independent Samples Test</b>, has the test itself. It has two lines, and you need only one of them.

Why two lines? The simple t-test starts from the idea that the answers spread equally in both groups. If this is not true, its p-value can be wrong. The second line repairs this. It is also called <b>Welch's t-test</b>.

Read the output in this order:

- <b>Levene's test.</b> Its H0 says: the spread is the same in both groups. Is its Sig. below 0.05? Then read the line <b>Equal variances not assumed</b>. If not, read the first line.
- <b>Sig. (2-tailed)</b> in this line. This is the p-value of the t-test.
- <b>The means.</b> Only when p is below 0.05, say which group is higher.

> <b>Example:</b> Levene's Sig. is 0.300, so you read the first line. There Sig. (2-tailed) is 0.020. The difference is significant, so you may say that one group is higher. The two means show which one.

The degrees of freedom (df) belong to the size of the sample. In the first line df is the number of people minus 2. In the second line df often has decimals. This is normal.

SPSS often writes <b>.000</b>. This does not mean zero. It means that p is smaller than 0.0005. Write p < 0.001.

<b>Watch out:</b> there are two columns with "Sig.". One belongs to Levene's test, the other one to the t-test. A small Sig. of Levene's test does not say that the means are different. It only says that the spread is different.`],
  },
  of: {
    '4-h0': 'h0 pvalue', '4-pmean': 'pvalue alpha', '4-pread': 'alpha pvalue', '4-ci': 'ci tvalue', '4-t': 'tvalue limits', '4-tread': 'limits tvalue',
    '4-type1': 'errors alpha', '4-type2': 'miss errors', '4-power': 'power errors', '4-morepower': 'power miss', '4-big': 'big pvalue', '4-which': 'which anova',
    '4-anova': 'anova which', '4-onesided': 'sided limits', '4-ttable': 'table which', '4-steps': 'steps h0 alpha', '4-spss': 'spss table which',
  },
};
