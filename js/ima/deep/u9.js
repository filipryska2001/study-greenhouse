// Unit 9: the longer explanations after an answer. How to write them: see ../deep.js
export default {
  texts: {
    boot: ['How bootstrapping works', `
You have one sample, and it gives you one path, for example 0.32. Would another sample give 0.30 or 0.10? You would love to repeat the study 10,000 times, but you cannot. <b>Bootstrapping</b> does the next best thing: it uses your own sample as a small copy of the world and draws new samples from it.

Step by step:

- Draw one person from your data, write the answers down and <b>put the person back</b>.
- Repeat this until you have as many people as in your real sample.
- Run the whole model on this new sample and save all the numbers.
- Do all of this 10,000 times.

Now you have 10,000 values for each path. Some are a bit higher, some a bit lower. How much they spread is the <b>standard error</b>.

> <b>Example:</b> think of a bag with 200 names. You draw a name, write it down, put it back and shake the bag. After 200 draws some names came up three times and others never. On average about 63% of the people are in each sample at least once.

What do you get from it? A standard error, a t-value, a p-value and a confidence interval for every number in the model: paths, loadings, weights, HTMT and indirect effects.

<b>Watch out:</b> bootstrapping does not make your sample better. If you only asked your friends, you get 10,000 copies of your friends. It shows the noise, not the mistakes in how you chose the people.`],
    why: ['Why PLS-SEM needs bootstrapping', `
In a normal regression the p-values come from a formula. The formula works because it assumes something: the errors follow the <b>normal curve</b> (the bell shape). Then mathematicians can work out how much a coefficient jumps around, without trying it.

PLS-SEM does not assume a normal curve. This is an advantage, because survey answers are often not normal. Many people click 6 or 7, and only a few click 1. But it also has a price: there is no ready formula for the standard error. So the computer has to <b>try it out</b>. This is bootstrapping.

> <b>Example:</b> how often do you get more than 60 heads in 100 throws? One way is a formula. The other way is to throw 100 coins again and again and count. Both give the same answer. Bootstrapping is the second way.

What does PLS-SEM give you <b>without</b> bootstrapping? Paths, loadings, weights, R² and f². So you already know how strong everything is. What is missing is how <b>sure</b> you can be: t-values, p-values and intervals.

This is why you click two buttons in SmartPLS. The first one runs the PLS algorithm (the size of the numbers). The second one runs the bootstrapping (are they significant?).

There is one more reason. Some numbers have a strange shape even when the data is normal. An indirect effect is two paths multiplied, and its curve leans to one side. Bootstrapping handles this too (unit 11).`],
    size: ['Two numbers you must not mix up: how many samples, how big each one', `
In bootstrapping there are two sizes, and they answer different questions.

<b>How big is each sample?</b> Always as big as your real sample. If you have 250 people, each bootstrap sample has 250. The reason: you want to know how much a study <b>of your size</b> jumps around. Smaller samples jump more, bigger ones less. With another size you would answer another question.

<b>How many samples?</b> As many as you like, but enough. The advice today is <b>10,000</b> for the final results.

> <b>Example:</b> 250 people and 10,000 samples. The computer draws 250 people, runs the model, and does this 10,000 times. In total it draws 2.5 million people from the same 250.

What happens with more samples? The p-values get more <b>stable</b>. If you press the button twice, you get nearly the same result. What does <b>not</b> happen: the effects do not get more significant. The noise in your study depends on the number of real people, and this number stays the same.

So "I will take 50,000 bootstrap samples to get a better p-value" does not work. To get a smaller standard error you need more real answers.

<b>Watch out:</b> some people take away 1, because they remember n − 1 from the variance. Here you do not take anything away.`],
    tenk: ['How many bootstrap samples, and why the advice changed', `
Every bootstrap run uses luck, because the people are drawn at random. If you take only a few samples, the luck does not balance out. You press the button and get p = 0.046. You press it again and get p = 0.058. Which one do you write in the report?

With many samples this problem gets very small. That is why the advice is now <b>10,000</b>.

Why did the older books say 5,000? Computers were slower. A big model with 5,000 samples could take a long time. Today 10,000 samples often take less than a minute, so there is no reason to save.

> <b>Example:</b> you want to know the average height in a city. After 10 people your number still jumps a lot when you add one more. After 10,000 people one more person changes nothing. It is the same with bootstrap samples.

A good way to work:

- While you build and test your model: 500 or 1,000 samples, because it is fast.
- For the numbers in your report: 10,000.

You can also set a <b>seed</b>. This is a start number for the random draws. With the same seed you get exactly the same results each time. This helps your group: everybody sees the same table.

In the report you write for example: "We used bootstrapping with 10,000 samples and percentile confidence intervals."

<b>Watch out:</b> older books also name the number 300. It was the highest number of rounds for the PLS algorithm. SmartPLS 4 uses 3,000. It has nothing to do with bootstrap samples.`],
    t: ['From the bootstrap to the t-value and the p-value', `
After bootstrapping you have thousands of values for one weight. The computer takes their standard deviation. This is the <b>bootstrap standard error</b>: the normal jump from one sample to the next.

Then you do what you know from unit 4: <b>t = value ÷ standard error</b>. The value comes from your <b>real</b> sample, not from the bootstrap samples.

> <b>Example:</b> a weight of 0.24 with a standard error of 0.08 gives t = 3.0. The weight is three times as big as its normal jump. This is above 1.96, so it is significant at 5%. If the standard error was 0.16, t would be 1.5, and the same weight would not be significant.

In the output you see these columns: original sample (your value), sample mean (the average of the bootstrap values), standard deviation (this is the standard error), t-value and p-value. The first two should be close to each other.

You can also look at the <b>percentile interval</b>. The computer sorts the 10,000 values from low to high. It cuts off the lowest 2.5% and the highest 2.5%. The rest is the 95% interval. If zero is not inside, the value is significant.

t-value and interval normally tell the same story. If they do not, trust the interval, because it does not need a bell shape.

<b>Watch out:</b> for formative questions you test the <b>weights</b> like this. For reflective ones you test the loadings.`],
    replace: ['Drawing with putting back', `
Why does the computer put each person back before it draws the next one? Try to think it through without this step.

You have 200 people and draw 200 of them, but nobody goes back. Then you always end up with exactly the same 200 people, only in another order. Every sample gives the same path. You learn nothing about the noise.

With putting back, every sample is a new mix. One person comes twice, another one three times, and some do not come at all.

> <b>Example:</b> your data has only five people: A, B, C, D and E. A bootstrap sample could be A, C, C, D, E. The next one could be B, B, B, D, E. The averages of these samples are different. This is exactly what you want to see.

Why is this allowed? Your sample stands for a big population. If Anna is in your sample, there are probably many people like Anna out there. In a new real survey you might meet two people like her. Drawing Anna twice copies this.

So a person who comes three times is <b>not</b> a mistake, and not a double answer in your survey. In your real data you still delete double answers. In the bootstrap samples they are part of the plan.

The English term is "sampling <b>with replacement</b>". This is what you will read in books and in the exam. Replacement means "put back", not "take another one".`],
    redund: ['Redundancy analysis', `
For a reflective construct you check with the AVE if the questions come together in one idea. In a formative construct the parts do not have to agree, so this does not work. You need another way to ask: <b>do my parts together really catch the idea?</b>

The solution is simple. In the survey you also ask <b>one overall question</b>, for example "All in all, how good is our service?". Then you draw a small model with two circles: the formative construct (built from the parts) and the overall question. The arrow goes from the first to the second.

If the parts are chosen well, a person with high scores on the parts will also give a high overall answer. Then the path is strong.

> <b>Example:</b> service is built from delivery, returns and staff. The path to the overall question is 0.52. This is only 27% explained (0.52²). Something is missing. Maybe people also think of the repair shop when they hear "service", and you did not ask about it.

The limit is 0.708, because 0.708² = 0.50: the parts explain at least half of the overall answer. You will also see 0.70.

Why the name? You measure the same idea <b>twice</b>, in two ways. One of them is "redundant" (more than you need).

<b>Watch out:</b> you need the overall question <b>in the survey</b>. If you forget it, you cannot do this check later. So plan it when you write the questions.`],
    redval: ['What to do after a redundancy analysis', `
The result is one path between your formative construct and the overall question.

<b>0.708 or higher:</b> convergent validity is OK. Your parts cover at least half of what people mean by the idea. You go on to the VIF.

<b>Below 0.708:</b> the parts do not catch enough. Think about the reason:

- <b>An important part is missing.</b> This is the most common reason. Look at the literature again: which sides does the idea have?
- <b>The overall question is not good.</b> Maybe people understood it in another way than you meant.
- <b>The construct is not formative.</b> Maybe the parts are really effects of the idea.

> <b>Example:</b> "working conditions" is built from salary and holidays, with a path of 0.55. Interviews show that people also think of their boss and their colleagues. In the next survey these two parts are added, and the path goes up to 0.79.

Can you fix it after the survey? Mostly not, because you cannot ask new questions. Then you report the number honestly, name it as a limit, and are careful when you talk about this construct.

<b>Watch out:</b> do not mix up two words. <b>Convergent</b> validity asks: does my measure agree with another measure of the <b>same</b> idea? <b>Discriminant</b> validity asks: is it different from <b>other</b> ideas? This check is about the first one.`],
    vif: ['Why overlap is a problem for formative questions', `
In unit 5 you met the VIF for predictors in a regression. A formative construct is really a small regression too: the questions are the predictors, and the construct is the outcome. The <b>weights</b> are the coefficients. So the same problem comes back. If two questions say nearly the same, the program cannot decide which one gets the weight.

What you see then: strange weights. One question gets a big weight and its twin gets nothing, or even a minus. In the next sample it may be the other way round. You could then delete the wrong one.

> <b>Example:</b> "The delivery is fast" and "I do not wait long for my order" have VIFs of 6. Their weights are 0.70 and −0.15. A minus would mean that a short wait makes the service <b>worse</b>. This makes no sense. It only comes from the overlap.

The limits: below 3 is fine, from 3 be careful, 5 or more is a real problem.

What can you do?

- Drop one of the twins, if the other one covers the same meaning.
- Join the two into one question (for example the average).
- Build a bigger construct from smaller ones (a higher-order construct, unit 12).

Look at the VIF <b>before</b> you read the weights, because high overlap makes the weights unsafe.

<b>Remember the difference:</b> for reflective questions high correlations are good. For formative questions they are a problem.`],
    weights: ['Weights and loadings of a formative question', `
Every formative question has two numbers, and they answer two different questions.

The <b>weight</b> asks: what does this part <b>add</b>, when all the other parts are already there? It is like a coefficient in a regression. This is called the <b>relative</b> importance.

The <b>loading</b> asks: how strongly is this part linked to the construct when you look at it <b>alone</b>? It is a simple correlation. This is called the <b>absolute</b> importance.

> <b>Example:</b> a band with a singer, a guitar player and a second guitar player. Alone, the second guitar player is quite good (high loading). But the first one already plays nearly the same notes, so the second one adds little (low weight). You would not say that this person cannot play.

So a small weight can have two reasons. The part is really not important, or another part already does its job. The loading helps you to see which one it is.

There is one more point. The more questions a formative construct has, the <b>smaller</b> the weights must get, because they share the work. With 10 parts, many weights will not be significant. This is normal and not a mistake.

The sign matters too. A weight with a minus often comes from overlap, so go back to the VIF.

<b>Memory trick:</b> weight = in the team. Loading = alone.`],
    keep: ['Keep or delete: the decision rule for formative questions', `
You go through each question with at most three steps.

- <b>Step 1: is the weight significant?</b> Yes: keep it. You are done with this question.
- <b>Step 2: if not, is the loading 0.50 or higher?</b> Yes: keep it. It is important alone, but other parts already do some of its work.
- <b>Step 3: if the loading is below 0.50, is it at least significant?</b> Yes: you can choose. Think about the theory. No: nothing speaks for it, so think about deleting it.

> <b>Example 1:</b> weight 0.12 (p = 0.21), loading 0.72. Step 1 no, step 2 yes: keep.
> <b>Example 2:</b> weight 0.05 (p = 0.60), loading 0.18 (p = 0.33). All three steps no: think about deleting it.
> <b>Example 3:</b> weight 0.30 (p = 0.01), loading 0.42. Step 1 yes: keep. The low loading does not matter any more.

Why so friendly? Because each question is a piece of the construct. If you delete a piece, you change the meaning. With reflective questions you lose little, because the others say nearly the same.

And also: deleting a formative question changes the numbers of the others only a little. So you do not win much by deleting.

<b>Watch out:</b> do not use 0.708 here. This limit is for the loadings of <b>reflective</b> questions. For formative questions it is 0.50, and only in step 2.`],
    content: ['Content validity: does the measure cover the whole idea?', `
Think of an exam about this course that only asks about unit 5. All the questions could be very good, but the exam does not show if you know the course. It lacks <b>content validity</b>. The questions do not cover the whole idea.

For a formative construct this is the most important point, because the parts <b>are</b> the construct. What you do not ask is not in it.

No number can show you this. You need your head and the literature:

- Look at how other researchers divide the idea into parts.
- Talk to a few customers or experts. Which sides do they name?
- Write a clear definition first. Then check if every part of the definition has a question.

> <b>Example:</b> "Service is everything the shop does for the customer before, during and after buying." You have questions about advice (before) and payment (during). There is nothing about repairs (after). So a piece is missing.

This is why you think twice before you delete a formative question with a weak weight. The number says "it adds little". The meaning may say "without it, a whole side is missing". If theory says that the part belongs to the idea, you can keep it, and explain this in the report.

For a reflective construct content validity matters too, but there you have more freedom. The questions show the same idea, so one less does not leave such a big hole.`],
    mix: ['Two types of constructs, two lists of checks', `
Do not learn the two lists by heart like phone numbers. Everything follows from one question: <b>must the questions agree?</b>

<b>Reflective: yes, they must agree</b>, because the same idea causes all the answers. So you check the agreement:

- Is each question close to the idea? Loadings, 0.708 or higher.
- Do the questions agree with each other? Alpha, ρA, ρc: 0.70 to 0.90.
- Does the idea explain at least half of them? AVE, 0.50 or higher.
- Is the idea different from the others? HTMT, below 0.85 or 0.90.

<b>Formative: no, they are different parts.</b> So you check if the parts do their job:

- Do they catch the whole idea together? Redundancy analysis, 0.708 or higher.
- Do they repeat each other? VIF, below 3 (or at least below 5).
- Does each one add something? Weights: significant, or a loading of 0.50 or higher.

> <b>Try it:</b> somebody tells you "I checked alpha for my formative construct, it is only 0.30, so it is bad." What do you say? Alpha asks if the questions agree. These do not have to. So 0.30 means nothing here.

<b>Correlations</b> show the difference best. High correlations between the questions are what you want in a reflective construct, and a warning in a formative one.

If a question in the exam names a check, first ask: does it test <b>agreement</b>? Then it is reflective.`],
    order: ['The order of the formative checks', `
Each step makes sure that you can trust the next one.

- <b>1. Redundancy analysis.</b> Do the parts together catch the idea? If not, the construct is not what you think, and the details do not matter yet.
- <b>2. VIF.</b> Do the parts overlap? If yes, the weights cannot be trusted. So this must come before them.
- <b>3. Weights.</b> Bootstrapping shows which parts add something.
- <b>4. Loadings.</b> Only for the parts with a weight that is not significant.
- <b>5. Decide.</b> Keep or delete, and think about the meaning.

> <b>Think of a cooking show.</b> First the judges taste the whole soup. Is it what it should be? Then they check if the cook put in the same thing twice. Then they ask what each ingredient adds. For an ingredient they do not notice in the soup, they taste it alone. Only then they say what to leave out next time.

What is easy to forget: step 1 needs an extra question in the survey, so you must plan it months before.

If you delete or join questions in step 2, run the model again before you go on. The weights will be different.

Compare it with the reflective order: loadings, reliability, AVE, HTMT. There you start with the single question. Here you start with the <b>whole</b>, because the parts only make sense together.`],
  },
  of: {
    '9-boot': 'boot replace', '9-whyboot': 'why boot', '9-size': 'size tenk', '9-10000': 'tenk size', '9-t': 't boot', '9-replace': 'replace boot', '9-redund': 'redund redval', '9-redval': 'redval redund', '9-vif': 'vif weights', '9-weights': 'weights keep',
    '9-keep': 'keep weights', '9-keepmc': 'keep weights', '9-content': 'content keep', '9-mix': 'mix redund', '9-order': 'order mix',
  },
};
