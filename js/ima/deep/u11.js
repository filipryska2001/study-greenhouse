// Unit 11: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    which: ['Mediator or moderator: how to tell them apart', `
Both words start with M, and both are about a third construct. But they answer different questions.

A <b>mediator</b> answers <b>why</b> or <b>how</b>. X changes M, and M changes Y. It is a link in a chain. If you take it out, the chain is broken.

A <b>moderator</b> answers <b>when</b> or <b>for whom</b>. X changes Y, but how much depends on M. X does not have to change M at all.

The best test: ask <b>"does X change this third thing?"</b> If yes, it can be a mediator. If no, and it only makes the effect stronger or weaker, it is a moderator.

> <b>Example 1:</b> a loyalty card gives people a feeling of being special, and this feeling makes them buy more. The card creates the feeling, so the feeling is a mediator.
> <b>Example 2:</b> a loyalty card works better for people who live near the shop. The card does not change where people live. So the distance is a moderator.

In the drawing you also see the difference. A mediator is a circle <b>between</b> X and Y. A moderator has an arrow that points at <b>another arrow</b>.

Things that people cannot change, like age, gender or country, are often moderators. Feelings and thoughts are often mediators. But this is only a tendency. Trust, for example, can be both. It depends on your theory.

<b>Memory trick:</b> a mediator is in the <b>middle</b>. A moderator <b>modifies</b> (changes) the arrow.`],
    indirect: ['The indirect effect', `
An <b>indirect effect</b> goes from X to Y with a stop on the way. You calculate it by multiplying the two paths: <b>a × b</b>. a is the path from X to the mediator, and b is the path from the mediator to Y.

Why multiply and not add? Think of a message that you pass on. Anna tells Ben 60% of the story, and Ben tells Clara half of what he heard. Clara knows 50% of 60%, so 30% of the story. At each step a part gets lost.

> <b>Example:</b> service → trust is 0.60 and trust → loyalty is 0.50. The indirect effect is 0.30. If service goes up by one standard deviation, loyalty goes up by 0.30 standard deviations <b>because of trust</b>.

What follows from this?

- If one of the two paths is zero, the indirect effect is zero. The chain is broken.
- Two medium paths give a small indirect effect: 0.30 × 0.30 = 0.09. So you often need many people to find it.
- The signs count too. A higher price lowers trust (−0.40), and trust raises loyalty (0.50): −0.40 × 0.50 = −0.20. So a higher price lowers loyalty through trust. If both paths are minus, the result is plus.

You must <b>test</b> the indirect effect as one number, with bootstrapping. It is not enough that a and b are both significant.

<b>Watch out:</b> the direct path does not belong here. You need it only for the total effect.`],
    vaf: ['How much of the effect goes through the mediator', `
You know that service works on loyalty in two ways: directly and through trust. A manager asks: "How much of it is trust?" The share gives the answer:

<b>share = indirect effect ÷ total effect × 100</b>

In articles it is called <b>VAF</b> (variance accounted for).

> <b>Example:</b> the indirect effect is 0.12 and the direct effect is 0.28. The total is 0.40. 0.12 ÷ 0.40 = 30%. So 30% of the effect goes through trust and 70% goes directly.

It is a nice number to explain mediation to people who do not know statistics. But it has limits:

- <b>Only when both effects have the same sign.</b> With +0.30 and −0.20 the total is 0.10, and the share would be 300%. This makes no sense.
- <b>Only when the total is not tiny.</b> If you divide by a very small number, the result jumps around a lot.
- <b>It does not test anything.</b> First show with bootstrapping that the indirect effect is significant.

Some older articles use the share to name the type: above 80% full, 20% to 80% partial, below 20% no mediation. The newer way is better. You look at which effects are <b>significant</b> and which sign they have.

<b>Watch out:</b> you divide by the <b>total</b>, not by the direct effect. The parts and the whole: indirect plus direct is the whole.`],
    types: ['The five types of mediation', `
You need two answers: is the indirect effect significant? Is the direct effect significant? If both are, you also need the signs.

- <b>Indirect yes, direct no: indirect-only (full).</b> Everything goes through the mediator. You found the whole reason.
- <b>Both yes, same sign: complementary (partial).</b> The mediator explains a part. There is more, maybe a second mediator that you did not think of.
- <b>Both yes, opposite signs: competitive (partial).</b> Two forces pull against each other.
- <b>Indirect no, direct yes: direct-only.</b> There is an effect, but this data does not show a way through this mediator.
- <b>Both no: no effect.</b>

> <b>Example:</b> service → trust → loyalty. Indirect 0.24 (p = 0.002), direct 0.05 (p = 0.41). Only the indirect one is significant, so it is indirect-only. In words: good service makes people loyal <b>because</b> it makes them trust the firm.

Why does the indirect effect come first? Because mediation <b>is</b> the indirect effect. The direct effect only tells you if there is something else next to it.

What is each type good for? "Full" sounds best, but no type is better than another one. Partial mediation is a hint for the next study: look for more mediators.

<b>Watch out:</b> older books say that the total effect must be significant first. This is outdated. In a competitive case the total can be close to zero, and there is still mediation.`],
    full: ['Full mediation: everything goes through the middle', `
In a <b>full</b> mediation (indirect-only) the indirect effect is significant and the direct effect is not. Imagine a bridge between two sides of a river. Everybody who wants to cross uses this bridge. There is no other way.

What does this mean for theory? You found the mechanism. The mediator explains why X works, and the data gives no sign of another way.

What does it mean for a firm? The mediator is the point to watch. If service works only through trust, better service is wasted when something else destroys the trust.

> <b>Example:</b> a shop gives people a free check of the bike. It makes people trust the shop, and trust makes them loyal. If the shop has a scandal in the news, trust stays low. Then the free check does not make people loyal any more, because its only way is blocked.

Be a bit careful with the word "full". "Not significant" does not mean "exactly zero". Maybe there is a small direct effect, and your sample was too small to see it. With 100 people you will find "full" mediation more often than with 1,000. This is one reason why newer texts prefer the name <b>indirect-only</b>.

<b>Watch out:</b> some students think that a direct effect that is not significant means "no effect of X". But X does have an effect. It just takes the way through the mediator.`],
    comp: ['Competitive mediation: two ways that pull against each other', `
Normally the direct and the indirect way push in the same direction. In a <b>competitive</b> mediation one is plus and the other is minus. The two work against each other.

> <b>Example:</b> a discount. The direct effect on loyalty is plus: people like to save money and come back. The indirect effect goes through quality: a discount makes people think "maybe the bike is not so good", and this lowers loyalty. So you have +0.25 directly and −0.20 through quality. The total is only 0.05.

If you only looked at the total, you would say: "Discounts do nothing." This would be wrong. They do two strong things at once.

This is very useful for a firm. If you find a way to stop the bad side, the good side wins. For example, the firm can explain <b>why</b> there is a discount ("last year's model"), so that people do not doubt the quality.

How do you see it in a table? Look at the signs of the direct and the indirect effect. Different signs and both significant: competitive. You can also multiply the two: if the result is minus, the signs are different.

<b>Watch out:</b> do not calculate the share (VAF) in this case. And a total effect close to zero is never a proof that nothing is going on.

Other books call it "inconsistent mediation" or "suppression".`],
    sobel: ['How to test an indirect effect', `
The indirect effect is two paths multiplied. This small fact makes the test difficult.

When you multiply two numbers that jump around, the result does not follow a normal curve. It leans to one side, with a long tail. The old <b>Sobel test</b> acts as if the curve was normal. So its limits are in the wrong place, and it often says "not significant" although the effect is real. It has too little <b>power</b>.

<b>Bootstrapping</b> does not need any shape. It draws thousands of samples, multiplies a × b in each one, and looks at what comes out. Then it takes the middle 95%.

> <b>Example:</b> a × b = 0.15. The bootstrap interval is [0.04; 0.29]. Zero is not inside, so the indirect effect is significant. Look at the interval: from 0.15 it is 0.11 down and 0.14 up. It is not the same on both sides. A normal curve could not show this.

You will also read about the <b>Baron and Kenny steps</b> from 1986. There you test each path one by one. It is a famous article, but the method is outdated, because it never tests the indirect effect itself.

What do you write? "The indirect effect of service on loyalty through trust is 0.15, 95% interval [0.04; 0.29], based on 10,000 bootstrap samples."

In SmartPLS you find it in the bootstrapping results under "specific indirect effects".`],
    multi: ['Several mediators at the same time', `
Quality can make people loyal because they are satisfied, and also because they trust the firm. So there are two bridges over the river. How much goes over each one?

If you build two models, each with only one bridge, you get a wrong picture. Trust and satisfaction are linked. In the model with only trust, trust also gets the credit for the work of satisfaction. So both look stronger than they are.

Put both into <b>one</b> model. Then each path shows what one mediator does while the other one is there too.

- <b>Specific indirect effect:</b> one way, for example quality → trust → loyalty.
- <b>Total indirect effect:</b> all the specific ones added up.
- <b>Total effect:</b> the total indirect effect plus the direct effect.

> <b>Example:</b> through satisfaction 0.20, through trust 0.06, direct 0.10. Total indirect: 0.26. Total: 0.36. Satisfaction is the main bridge. If only the way through satisfaction is significant, trust is not a mediator in this model.

Mediators can also stand <b>in a row</b>: quality → satisfaction → trust → loyalty. This is called serial mediation. You multiply all three paths.

A strange case: one way is plus and the other one is minus. Then the total indirect effect can be close to zero although both ways are real. So always look at the specific ones, not only at the total.`],
    modmean: ['What an interaction term means', `
You think that satisfaction makes people loyal, but not equally for everybody. If it is hard to change the brand, satisfaction may count more or less. To test this, the model gets an extra predictor: the <b>interaction term</b>, satisfaction × switching costs.

Its path answers one question: <b>how much does the effect of satisfaction change</b> when switching costs go up by one standard deviation?

- <b>Plus:</b> the effect gets bigger (when the normal effect is positive).
- <b>Minus:</b> the effect gets smaller.
- <b>Not significant:</b> you found no moderation. Maybe the effect is the same for everybody, or the difference is too small to see in this sample.

> <b>Example:</b> advertising → buying is 0.30. The interaction advertising × age is −0.10. So advertising works for people of average age with 0.30, for older people less, and for younger people more.

The interaction is <b>not</b> the effect of the moderator on Y. In the example, −0.10 does not mean that older people buy less. That would be the direct arrow from age to buying. There are three different numbers: the effect of X, the effect of the moderator, and how they work together.

Moderation is very useful for a manager. It tells you <b>where</b> to spend the money. The same campaign can be great for one group and useless for another.

<b>Watch out:</b> watch the sign of the normal effect. If the effect of X is negative, a negative interaction makes it even more negative, so stronger.`],
    simple: ['The simple effect, and the effect at other values', `
When there is a moderator in the model, X does not have <b>one</b> effect any more. It has a different effect for each value of the moderator. So what does the number on the arrow from X to Y mean? It is the effect for an <b>average</b> value of the moderator. This is called the <b>simple effect</b>.

Why the average? The data is standardized, so the average is 0. The effect of X is: <b>simple effect + interaction × value of the moderator</b>. With the value 0 the second part disappears.

For other values you put in how many standard deviations you are away from the average:

- one above average (+1): simple effect + interaction
- one below average (−1): simple effect − interaction

> <b>Example:</b> the simple effect is 0.35 and the interaction is −0.15. High moderator: 0.35 − 0.15 = 0.20. Low moderator: 0.35 + 0.15 = 0.50. So the effect is more than twice as strong when the moderator is low.

Taking away a minus means adding. This is where most mistakes happen. Ask yourself first: should the effect get bigger or smaller? A minus interaction means smaller when you go up, and bigger when you go down.

If the moderator has only two groups (for example members and non-members), you can calculate the effect for each group.

<b>Watch out:</b> do not call the simple effect "the main effect". It is only true for people with an average moderator. So test a hypothesis about the direct effect of X on Y in a model <b>without</b> the moderator, and the moderation in a second model with it.`],
    twostage: ['The two-stage approach', `
To test a moderation you need a new column in your data: X multiplied by the moderator. But X and the moderator are constructs, and each one has several questions. What do you multiply?

The <b>two-stage approach</b> solves this in two steps:

- <b>Stage 1:</b> run the model without the interaction. The program calculates one <b>score</b> for each person and construct. Save these scores.
- <b>Stage 2:</b> multiply the score of X with the score of the moderator, person by person. This product is the interaction term. Put it in the model and run it again.

> <b>Example:</b> Anna has a satisfaction score of 1.2 and a switching cost score of 0.5. Her interaction value is 0.60. Ben has −0.8 and 1.0, so −0.80. This is done for everybody.

An older way is the <b>product indicator</b> approach. There you multiply every question of X with every question of the moderator. With 4 and 3 questions you get 12 new columns. It gets big and full of overlap. And it does not work for formative constructs, because there the single questions are not copies of the same idea.

The two-stage approach always works, for reflective and formative constructs. Studies showed that it finds real moderation more often. That is why it is the standard choice, and SmartPLS uses it when you draw a moderator.

In your report one sentence is enough: "We used the two-stage approach to create the interaction term."`],
    slopes: ['How to read a slope plot', `
A <b>slope plot</b> makes a moderation visible. X is on the bottom (from low to high), Y is on the side. There is one line for a <b>high</b> moderator and one for a <b>low</b> moderator, normally one standard deviation above and below the average. Often there is a third line for the average.

You look only at one thing: do the lines have the same <b>steepness</b>?

- <b>Parallel lines:</b> X works in the same way for both groups. The plot shows no moderation.
- <b>One line is steeper:</b> X works more strongly there. Moderation.
- <b>The lines cross:</b> this alone does not tell you how strong the moderation is. Look at the difference in steepness. If one line goes up and the other one goes down, X helps one group and harms the other.

> <b>Example:</b> the line for young people goes from 3 to 6. The line for old people goes from 4 to 4.5. Advertising helps a lot with young people and hardly with old people.

What about the <b>height</b>? If two parallel lines lie far apart, the moderator itself has an effect on Y. This is not a moderation. The gap between the lines is the direct effect, and the difference in steepness is the interaction.

A plot helps a lot with the interpretation, because a number like −0.10 is hard to imagine. But a plot is not a test. Two lines are almost never exactly parallel. The p-value of the interaction tells you if the difference is more than luck.

<b>Watch out:</b> check the numbers on the side of the plot. If the scale is very short, small differences look huge.`],
    direct: ['Why the moderator also needs its own arrow', `
When you test a moderator M, three arrows must point at Y: from X, from <b>M itself</b>, and from the interaction X × M. Many beginners forget the second one, because their hypothesis is only about the third one.

Why do you need it? M may change Y directly, no matter what X does. If there is no arrow for this, the model has to put this effect somewhere. It goes into the interaction term. Then you "find" a moderation that is really only a direct effect.

> <b>Example:</b> switching costs. People with high switching costs stay with the firm anyway, because leaving is hard. This is a direct effect on loyalty. You want to know something else: does satisfaction count more for them? You can only see this when the direct effect has its own arrow.

It is like two people who cook together. If you want to know what the teamwork adds, you must first know what each one can do alone.

Does this arrow have to be significant? No. You leave it in the model even if it is not. It is there to keep the interaction clean.

SmartPLS does this for you when you draw the moderator in the normal way. But if you build the model by yourself, for example in R, you must think of it.

The rule is the same in every regression with an interaction: never put X × M in the model without X and without M.`],
    modtable: ['How to read a moderation table', `
A model with a moderator has <b>three lines</b> for the outcome. Each line answers its own question.

- <b>X × moderator (the interaction):</b> does the effect of X change? This is the moderation. Look at its p first.
- <b>X:</b> how strong is the effect for people with an <b>average</b> moderator? (the simple effect)
- <b>The moderator:</b> does it also change the outcome by itself? This is not the moderation.

> <b>Example:</b> ads → buying 0.30 (p < 0.001), age → buying 0.05 (p = 0.31), ads × age −0.12 (p = 0.004). The last line is significant and minus. So ads work less well when people get older. One standard deviation above the average age the effect is 0.30 − 0.12 = 0.18, and one below it is 0.42. Age alone does not show an effect on buying. This does not matter for the moderation.

Go through the table in this order:

- Is the interaction significant? If not, write "we found no moderation". Do not write that there is none.
- Which sign does it have? With a positive effect of X, plus means stronger and minus means weaker.
- How big is its f²? Use the special limits: 0.005 small, 0.01 medium, 0.025 large.
- Draw the slope plot, so that the reader can see it.

<b>Watch out:</b> many people read the line of the moderator and call it the moderation. The moderation is always the line with the ×.`],
    modf2: ['Why the f² limits are so small for moderation', `
f² shows how much R² falls when you take out one arrow. For an interaction term it is almost always tiny. Why?

X and the moderator already explain the biggest part. The interaction only adds a <b>correction</b>: a bit more here, a bit less there. For most people, who are close to the average, the correction is nearly zero.

Also, the interaction is made by multiplying two measures. The errors of both get multiplied too. So there is more noise in it.

Researchers looked at many published studies and found that the average f² of an interaction is only about 0.009. With the normal guide (0.02, 0.15, 0.35) almost every moderation would count as "no effect". So there is a special guide for moderation: <b>0.005 small, 0.01 medium, 0.025 large</b>.

> <b>Example:</b> f² = 0.012. With the normal guide you would say "no effect". With the guide for moderation it is a medium effect.

Small does not mean unimportant. If the effect of satisfaction is 0.50 for one group and 0.20 for another, a manager wants to know this, even when f² is only 0.02.

What follows for your study: a small effect needs many people. In a sample of 100 you will often miss a moderation that is real. So be careful when you write "there is no moderation".

<b>Watch out:</b> look at the zeros after the point. 0.005 and 0.05 are very different here.`],
    steps: ['The order of the steps in a mediation test', `
Mediation is a claim about <b>why</b> something happens. Statistics alone cannot show this. That is why the first step has no numbers.

- <b>1. Theory.</b> Explain why X changes M, and why M changes Y. Without a good reason, any third variable that is linked to both would look like a mediator.
- <b>2. Measurement.</b> The mediator must be measured very well. If its reliability is low, the paths through it look too small, and the direct effect looks too big.
- <b>3. Indirect effect.</b> Test it with bootstrapping. Is zero outside of the interval?
- <b>4. Direct effect.</b> Is it significant, and which sign does it have?
- <b>5. Name the type.</b> One of the five.

> <b>Example:</b> a group finds a significant indirect effect of price through trust. In the oral exam they are asked: "Why should price change trust?" If they have no answer, the number does not help them.

Remember that the direction comes from you. If you turn the arrows around, the program will often find a "mediation" too. With one survey at one time you cannot see what came first. So say honestly: "Our data fits with a mediation." You cannot say that it proves the chain.

In the report give one line for each mediation: indirect effect, its interval, direct effect, its interval, type.`],
  },
  of: {
    '11-which': 'which indirect modmean', '11-indirect': 'indirect types', '11-vaf': 'vaf indirect', '11-type': 'types comp', '11-full': 'full types', '11-comp': 'comp types', '11-sobel': 'sobel indirect', '11-multi': 'multi indirect',
    '11-modmean': 'modmean simple', '11-simple': 'simple modmean', '11-simpleeff': 'simple modmean', '11-twostage': 'twostage direct', '11-slopes': 'slopes simple', '11-direct': 'direct modmean', '11-modf2': 'modf2 modmean', '11-steps': 'steps types', '11-modtable': 'modtable simple modf2',
  },
};
