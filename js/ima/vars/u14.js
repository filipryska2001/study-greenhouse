// Other versions of the questions in unit 14. How to write them: see parse() in ../variations.js
export default String.raw`
%Introduction = The introduction shows the problem, why it matters and what is new. This sentence does something else.
%Theory = The theory part explains earlier research and gives the hypotheses. This sentence does something else.
%Method = The method part says who you asked, how, and which analysis you used. This sentence does something else.
%Results = The results part shows only the facts that came out of your own analysis. This sentence does something else.
%Discussion = The discussion says what the results mean, gives advice and names the limits. This sentence does something else.

@14-exam ! Part 1 is the test. Part 2 is the report and the oral.
Q Which help may you use for the <b>report</b> (part 2)?
+ All kinds of help | Only part 1 is without help.
- None | This is the rule for part 1.
- Only a pocket calculator | For part 2 all help is allowed.
- Only the book | For part 2 all help is allowed.
Q How long is the <b>multiple-choice test</b> (part 1)?
! It is much shorter than a school day, but longer than the oral.
+ 1 hour | It is on campus, during the semester.
- 10 minutes | This is the oral.
- 4 hours | It is much shorter.
- 16 days | You may think of the report with its 16 pages.
Q Who is in the room with you at the <b>oral</b>?
! The report is from the group. The oral mark is only for you.
+ You go in alone, without your group | So you must be able to explain every part.
- Your full group | You wrote the report together, but the oral is alone.
- All students of the course | The oral is alone.
- Nobody, you hand in your answers on paper | An oral exam is spoken.
Q How is <b>part 1</b> graded?
! Think of a driving test. What do you get at the end?
+ Pass or fail | There is no number.
- On the 7-point scale | This is part 2.
- With 1 to 10 points | It is only pass or fail.
- It is not graded at all | You must pass it.
Q How is <b>part 2</b> graded?
! Pass or fail is used for only one of the two parts. What is the normal way to give marks in Denmark?
+ On the 7-point scale | Report and oral together.
- Pass or fail | This is part 1.
- By the other groups | The examiner decides.
- It is not graded | It counts 9 ECTS.
Q Which part counts <b>more</b> ECTS?
! Think of how much work each part is.
+ Part 2, the report with the oral | It counts 9 ECTS.
- Part 1, the multiple-choice test | It counts 1 ECTS.
- Both the same | It is 1 and 9.
- None | Together they count 10.
Q How long is the <b>report</b> about?
! A group writes it together. It is not a book, and it is not a letter.
+ 16 pages plus appendix | It is like an article in a journal.
- 1 page | This is only long enough for a summary.
- 160 pages | This would be a book.
- As many as you like | There is a limit. Check the course page.
Q You are writing the test (part 1) and forgot the limit for AVE. What can you do?
! Which part is this, and which help is allowed there?
+ Think, because you may not look it up | No help is allowed. So learn the numbers before.
- Open the course book and find it | No help is allowed in part 1.
- Ask your group | You write it alone and without help.
- Use this app | No help is allowed in part 1.
Q What does the <b>oral</b> look like?
! What did your group hand in before the oral?
+ 10 minutes, about your report | You must be able to explain every part.
- 1 hour, with multiple choice | This is part 1.
- 4 hours, with calculations | The oral is short.
- A talk of the full group | You are alone in the room.
Q Where do you check the <b>newest</b> exam rules?
! Rules can change. Who makes them?
+ On the course page of SDU | Rules can change from year to year.
- In an old report of another group | The rules may have changed since then.
- In this app only | The app can be out of date.
- In the PLS-SEM book | A book does not know your exam.

@14-must ! Look for numbers and for a careful word.
Q The path is 0.04 with p = 0.52. How do you write this about <b>H2</b>?
+ "H2 is not supported (β = 0.04, p = 0.52)." | A careful word and the numbers.
- "H2 is proven to be wrong." | A big p does not prove that H2 is wrong.
- "H2 is supported, because 0.04 is above 0." | p is far above 0.05. This can be luck.
- "H2 did not work." | This has no numbers, so nobody can check it.
Q What must a <b>good</b> sentence about a hypothesis have?
! The reader wants to check what you say. What does the reader need for this?
+ The word "supported" or "not supported", the path and the p-value | Then the reader can check it.
- The word "proven", the path and the name of the program you used | "Proven" is too strong.
- Only the p-value | The reader also wants to know how strong the effect is.
- Only the word "significant" | The reader needs the numbers.
Q Which one belongs in the report for a <b>formative</b> construct?
! Must the parts of a formative construct agree? Then which checks fit?
+ Redundancy analysis, VIF and weights | These are the three checks.
- Alpha and AVE | They are for reflective constructs.
- HTMT, composite reliability and alpha | They are for reflective constructs.
- Nothing | Every construct needs a check.
Q Which one belongs in the report for a <b>reflective</b> construct?
! The questions should agree here. Which checks belong to unit 8?
+ Loadings, reliability, AVE and HTMT | These are the four checks.
- Redundancy analysis, VIF and the weights | They are for formative constructs.
- The bottleneck table | This belongs to NCA.
- Only the number of questions | The reader wants to know if they measure well.
Q "Trust has an effect on loyalty (p = 0.001)." What is <b>missing</b>?
! The p-value only says that it is more than luck.
+ How strong the effect is | Give the path, for example β = 0.38.
- The word "proven" | You should never write this.
- The R² of the model | R² is about the whole model. The sentence is about one effect.
- A picture | A picture is nice, but the number is what is missing.
Q What do you say about your sample in the report?
! What does a reader need to know to judge if your people are the right ones?
+ How many people, how you found them, and what you did with missing answers | Then the reader can judge it.
- Only that it was big | Give the number.
- The names of the people, where they live and what they said to you | You must protect the people.
- Nothing, the results are enough | The reader must know who answered.
Q Which sentence about the size of an effect is good?
! The p-value is about luck. Which number is about size?
+ "The effect is medium (f² = 0.19)." | It gives the name and the number.
- "The effect is really huge!" | Give a number and no feelings.
- "The effect is medium, because p = 0.03." | p does not tell you the size.
- "The effect is 19% of the people." | f² is not a share of people.
Q What does <b>β</b> mean in "β = 0.38"?
! It is the Greek letter b. Where did you meet b before: at the people or at the arrows?
+ The path coefficient | It shows how strong the link is.
- The p-value | This is p.
- The number of people | This is n.
- The second hypothesis | This is H2.
Q Which word should you <b>never</b> use about a hypothesis?
! One study can support an idea. What can it never do?
+ Proven | A study can support a hypothesis, but never prove it.
- Supported | This is a good word. You had to find the one to avoid.
- Not supported | This is a good word. You had to find the one to avoid.
- Tested | This is a good word. You had to find the one to avoid.
Q Which sentence helps the reader to understand <b>why</b> you chose the method?
! A good reason links the method to what you want to find out.
+ "We used PLS-SEM, because we want to predict loyalty." | It links the method to the goal.
- "We used PLS-SEM." | This does not say why.
- "We used PLS-SEM, because it is the best and newest method." | This does not say why it fits you.
- "PLS-SEM was in the lecture." | This is not a reason from research.

@14-limit ! What would a good researcher do?
Q You asked only students. What do you write?
+ "Our results may not be true for all customers." | You name the weak point and what it means.
- Nothing, nobody will notice | The examiner will.
- "Students are like all other people." | You do not know this.
- "We asked all kinds of people in the country." | This is not true.
Q p = <b>0.06</b>. Your level was 5%. What do you do?
+ Write "not supported" and give the p-value | You stay with the level that you chose before.
- Change the level to 10%, so that it fits | You must choose the level before you see the numbers.
- Write p = 0.05 | You may never change a result.
- Leave the hypothesis out | This is dishonest.
Q Why does it make you <b>stronger</b> to name your own weak points?
! The examiner will find the weak points anyway. What does it show when you find them first?
+ It shows that you understand your study | And the examiner will see them anyway.
- The report gets longer | Length is not a goal.
- The weak points go away when you name them | They stay, but the reader can judge them.
- It does not, hide them | The examiner will ask about them.
Q Four of your five hypotheses are supported. What do you do with the <b>fifth</b>?
+ Report it like the others and think about reasons | A result that is not significant is still a result.
- Put it in a drawer | This is dishonest.
- Write that you had only four | This is not true.
- Turn it into the opposite, so that it is supported | You may not change a hypothesis after you saw the result.
Q You had one survey at <b>one time</b>. Which limit do you name?
! One survey sees everything at the same moment. What can you not see then?
+ "We cannot show what causes what." | You do not know what came first.
- "We had too many people." | This is not a limit.
- "The p-values are too small." | A small p is not a weak point.
- "The survey was too cheap." | This does not tell the reader what it means.
Q You asked people in <b>two countries</b> only. What do you write?
! Two countries are not the world.
+ "It may be different in other cultures." | You say how far the results go.
- "It is the same in all countries." | You do not know this.
- "Two countries are enough to speak for all." | Two countries cannot speak for all. Say how far your results go.
- Nothing | The reader should know how far the results go.
Q A group writes: "Our study has no limits." What does the examiner think?
! Is there a study without a weak point?
+ They did not think about it enough | Every study has weak points.
- This is a perfect study without any problem | There is no perfect study.
- This is honest | Every study has weak points.
- This is the rule | It is normal to name limits.
Q What is a good limit sentence <b>made of</b>?
! The reader knows the weak point now. What does the reader ask next?
+ The weak point and what it means for the results | "Convenience sample, so maybe not true for all."
- The weak point and an excuse for why it happened | "We had no time" does not help the reader.
- Only the weak point | Also say what it means.
- A promise that all is fine | The reader wants to know the weak point.
Q After you saw the data, you find a <b>new</b> surprising link. What do you do?
! Did you expect this link before you saw the data?
+ Report it as something new to test in a later study | You did not expect it before.
- Write it as H1, as if you had known it from the start | This is dishonest.
- Delete it | It can be interesting. Just say that it was not planned.
- Say that it is proven | One surprise can be luck.
Q Which one is <b>dishonest</b>?
! Careful: this time you look for the thing that a good researcher never does.
+ To drop people until a result is significant | You choose the data to fit your wish.
- To report a result that is not significant | This is honest. You had to find the dishonest one.
- To name a weak point | This is honest. You had to find the dishonest one.
- To say which people you removed and why | This is honest. You had to find the dishonest one.

@14-first ! It is the same order as in the analysis.
Q In the results part you have shown that the questions measure well. What comes <b>next</b>?
+ The paths between the constructs | First measurement, then structure.
- The advice for firms | This belongs to the discussion.
- The hypotheses for the first time | They belong to the theory part.
- How you found the people | This belongs to the method part.
Q What does <b>not</b> belong in the results part?
! The results part tells what you found. What comes later in the report?
+ "We think that firms should lower prices." | This is advice. It belongs to the discussion.
- "The AVE of trust is 0.61." | This is a fact. You had to find what does <b>not</b> belong there.
- "The path is 0.38, and it is significant (p = 0.001)." | This is a fact. You had to find what does <b>not</b> belong there.
- "R² of loyalty is 0.52." | This is a fact. You had to find what does <b>not</b> belong there.
Q Where do you put the table with loadings, reliability and AVE?
+ At the start of the results | It shows that the questions work.
- At the end of the discussion | Then the reader sees the arrows before knowing if the questions work.
- In the introduction | There you show the problem.
- Nowhere | The reader must see it.
Q Which order in the <b>results</b> part is right?
+ Measurement model, structural model, then mediation or NCA | From the base to the extra questions.
- NCA, structural model, measurement model | You need good measures before all others.
- Structural model, measurement model, then mediation or NCA | First show that the questions work.
- Limits, advice, structural model | Limits and advice belong to the discussion.
Q Why does the reader want to see the <b>measurement</b> before the arrows?
! Think of the broken ruler.
+ Bad questions make the arrows useless | First show that the ruler is good.
- The program shows this table first | The order in the program is not the reason. Think of what goes wrong with bad questions.
- The arrows are less important | The arrows test your hypotheses, so they are very important. But they need good questions.
- The tables of this part are smaller | The size is not the reason.
Q What comes <b>before</b> the results part?
! The reader wants to know what you did before reading what you found.
+ The method | First how you did it, then what you found.
- The discussion | It comes after the results.
- The references | They come at the end.
- The advice for firms | It belongs to the discussion.
Q What is the <b>first</b> thing a reader sees in an article?
! It is very short, and it tells the full story in a few lines.
+ The abstract | It is the whole story in a few lines.
- The results | They come much later.
- The references | They come at the end.
- The method | It comes after the theory.
Q A group shows a big path of 0.70 on the first line of the results. HTMT comes ten pages later. What is the problem?
! What must the reader know before a path means anything?
+ The reader cannot trust the 0.70 yet | First show that the constructs are different.
- 0.70 is too small | It is a strong path.
- HTMT belongs to the introduction | It belongs to the results, but before the path.
- There is no problem | The measurement must come first.
Q In the <b>structural</b> part of the results, what do you show first?
! Something can make the paths wrong. In unit 10 it was the first check.
+ The VIF of the predictors | With strong overlap you cannot trust the paths.
- The advice for firms | It belongs to the discussion.
- The loadings | They belong to the measurement part.
- The number of invited people | It belongs to the method.
Q You have a <b>formative</b> construct too. Where do you report its checks?
! "Formative" is about how you measure.
+ In the measurement part, before the paths | Redundancy analysis, VIF and weights.
- After the paths | You need good measures first.
- In the discussion | The checks are facts, so they belong to the results.
- Nowhere, because it does not need a check | It needs other checks, not none.

@14-causal ! What can one survey at one time show?
Q Which word is <b>too strong</b> for one survey at one time?
+ "causes" | You do not see what came first.
- "is linked to" | This is a careful word. You had to find the one that is too strong.
- "goes together with" | This is a careful word. You had to find the one that is too strong.
- "is related to" | This is a careful word. You had to find the one that is too strong.
Q "Our survey shows that ads make people happy." How do you write it more carefully?
+ "People who see more ads are also happier." | You only say that the two go together.
- "Ads always make all people happy." | This is even stronger.
- "Happy people cause ads." | This is a cause too, just the other way.
- "Ads are one of the main reasons for being happy." | "Reason" is another word for cause. One survey cannot show this.
Q Which study can say <b>most</b> about a cause?
! A cause comes first, and no third thing may be behind it. In which study do you control this?
+ An experiment with two random groups | Chance makes the groups alike. So a clear difference at the end most likely comes from X.
- One survey at one time | You do not see what came first.
- One interview | One person cannot show it.
- A survey with 10,000 people at one time | More people do not show what came first.
Q In a hypothesis you write "Trust has a positive <b>effect</b> on loyalty". Is this OK?
! A hypothesis comes from theory. You say what you expect, not what you have proven.
+ Yes, "effect" is the normal word for an arrow in the model | Be careful when you speak about the real world.
- No, this word is never allowed in a report on a survey | For a path it is the normal word.
- Yes, because the survey proves it | A survey does not prove a cause.
- No, you must write "causes", because an arrow is a cause | "Causes" is even stronger. The arrow only shows what you expect from theory.
Q You asked the same people in <b>March and in June</b>. Trust was measured first. What is better now?
! Think of the three rules for a cause. One of them is about time.
+ You know what came first | This helps, but a third thing can still be behind it.
- Now it is proven | A third thing can still be behind both.
- Nothing | The time order helps you.
- You have twice as many people | They are the same people.
Q "Loyal customers trust us more." Your friend reads: "Trust makes them loyal." Could it also be the <b>other way</b>?
! Turn the sentence around. Does it also make sense?
+ Yes, maybe loyal customers learn to trust the firm | One survey cannot tell you the direction.
- No, arrows never lie | You drew the arrow yourself.
- No, because trust always comes first in life | You did not measure this.
- Yes, and this is now proven | One survey cannot prove this either.
Q Which sentence belongs in the <b>limits</b> of a study with one survey?
+ "We cannot say what came first." | This is the weak point of one point in time.
- "We found the cause of loyalty." | This is not a limit, and it is too strong.
- "All hypotheses are true." | This is not a limit, and it is too strong.
- "The survey was online." | This alone does not say what it means for the result.
Q Why does a <b>theory</b> help you to speak about the direction?
! The numbers do not show what comes first. Where else can a reason come from?
+ It gives a good reason why X should come first | But it is still not a proof.
- It replaces the data, so you need fewer answers | You need both.
- It proves the direction | It only gives a good reason.
- It makes the p-value of the arrow smaller | It does not change the numbers.
Q A newspaper writes: "Study proves: loyal customers live longer." What is wrong?
! Think of a third thing. And remember which word one study can never use.
+ "Proves" is too strong, and maybe health explains both | They are only linked.
- Nothing | One study does not prove a cause.
- "Loyal" is a wrong word | The problem is the word "proves".
- The study needs a higher R² before it can prove this | R² does not show a cause.
Q Your path is 0.55 with p < 0.001. Does this change what you can say about the <b>cause</b>?
! A strong link and a small p: do they say anything about time or about a third thing?
+ No, a strong link is still only a link | How you collected the data decides this.
- Yes, above 0.50 it is a cause | There is no such limit.
- Yes, p < 0.001 is a proof that X causes Y | It only makes luck unlikely.
- No, because 0.55 is weak | It is strong. But this is not the point.

@14-oral ! What, why, and what is the weak point?
Q "Why did you use <b>10,000</b> bootstrap samples?" What is the best answer?
+ "So that the p-values stay nearly the same when you run it again." | This is a reason.
- "The program had this number, and its makers surely know what is best." | This is not a reason. Say what the number does for your study.
- "Because we had 10,000 people who answered our survey." | The number of samples is not the number of people.
- "Because more is more." | Say what it is good for.
Q "Why is <b>service</b> formative in your model?" What is the best answer?
+ "Delivery, returns and staff are different parts that build service." | You explain it with the meaning.
- "The alpha was too low, so we changed it to formative after the analysis." | You decide it from the meaning, before you see the numbers.
- "Because we have seen it in other reports." | This is not a reason from research.
- "All constructs are formative." | Trust, for example, is normally reflective.
Q They ask about a part that <b>another student</b> in your group wrote. What do you do?
! The mark is only for you, but the report is from all of you.
+ Explain it, you prepared all parts | You are alone in the room, but the full report is yours.
- Say politely that another student wrote this part | You must be able to explain every part.
- Call the other student | You are alone in the room.
- Talk about your own part | Answer the question that they ask.
Q "What is the <b>weak point</b> of your sample?" What is the best answer?
+ "We asked people online, so older people are probably missing." | You name it and say what it means.
- "There is none, because we asked a lot of people." | Every sample has a weak point.
- "It was too much work." | This is not a weak point of the sample.
- "We had 180 people, and this is more than the 10-times rule asks for." | This is about the size, and it is a strong point. They ask for a weak point, for example who is missing.
Q Which <b>three steps</b> make a good answer?
! The examiner wants to understand your choice, not to hear the report again.
+ What you did, why you did it, what the weak point is | Short and complete.
- What you did, what you found, and what firms should do now | This is the report again. The reason and the weak point are missing.
- The problem, the theory and the hypotheses of your study | This is the start of the report. They want to know why you chose something.
- The result, the p-value and the name of the program | These are facts. The reason and the weak point are missing.
Q You do <b>not know</b> the answer. What is the best thing to do?
! Silence gives no points, and wrong numbers cost points. What is left?
+ Say what you do know, and think out loud | The examiner sees how you think.
- Say nothing until the ten minutes are over | You lose all the time.
- Make up a number | Made-up numbers are dishonest.
- Say that the program did it like this | The program only does what you choose. They want to know if you understand it.
Q "Why did you use <b>HTMT</b>?" What is the best answer?
+ "It finds constructs that are too much alike better than the old check." | This is a real reason.
- "SmartPLS shows it next to the other numbers." | This is not a reason. Say what HTMT is good for.
- "HTMT must be as high as possible, and in our model it was high for every pair." | Low is good for HTMT.
- "For our formative construct." | HTMT is for reflective constructs.
Q How do you best <b>train</b> for the oral?
! The oral is a talk. What do you have to train then?
+ Say the answers out loud before you look at the model answer | In the exam you must speak too.
- Read the report and the model answers ten times without speaking | You must be able to say it in your own words.
- Learn only your own part | They can ask about every part.
- Learn the page numbers | They ask about reasons and not about pages.
Q "Is your result <b>true for all</b> customers in Europe?" What is the best answer?
! Whom did you ask? Can they speak for all of Europe?
+ "No, we asked only Danish students. It may be different for others." | Honest and clear.
- "Yes, of course." | Your sample cannot show this.
- "Yes, because the p-value of our main path is far below the 5% level." | A small p does not make a sample better.
- "No, our study is worthless." | It is useful, but it has a limit.
Q "Why did you keep a question with a <b>loading of 0.65</b>?" What is the best answer?
+ "AVE and reliability were fine, and the question is important for the meaning." | This is the rule for 0.40 to 0.708.
- "0.65 is above the limit of 0.708, so there was no reason to delete this question." | It is below.
- "We forgot to delete it." | Give a reason from the rules.
- "Loadings do not matter." | They do.

@14-repro ! What would you need to copy a study?
Q What does it mean that a study can be <b>repeated</b>?
+ Others can do the same steps and check the result | For this they need all your settings.
- You send the survey to the same people every year | It is about others who want to check it.
- You write the report twice | It is about the study and not about the report.
- The result is always significant | A repeated study can show another result.
Q Which detail helps others <b>most</b> to repeat your analysis?
+ The program with its version and the settings | Then they can do the same steps.
- The p-values of all the paths in the final model | These are the results. To repeat the study, others must know how you got them.
- The number of pages in the method part | The length does not help. What counts is what stands in it.
- How many hours you have worked on it | This does not help them.
Q Why do you put all your <b>survey questions</b> in the appendix?
+ Others can see and use what you asked | And they can judge your measures.
- The report must have a certain number of pages | Length is not a goal, and the appendix does not count.
- They are not important enough for anybody to read | They are important. They only take too much space in the text.
- The people who answered want to see them again | It is for the readers of the study.
Q "We cleaned the data." What is <b>missing</b> in this sentence?
+ How you did it, for example whom you removed and why | Otherwise nobody can do the same.
- The name of the person in your group who did it | This is not needed.
- How long it took | This is not needed.
- Nothing, because every reader knows how this is normally done | There are many ways to clean data. Nobody can copy this step.
Q Two groups use the same data and get <b>different</b> results. What should they compare first?
! The data is the same. What did each group do with it before the result came out?
+ Their settings and how they cleaned the data | A small difference here can change the result.
- Their R² values and p-values, one by one | These are the different results. You are looking for the reason.
- The length of their reports | This does not explain it.
- The names of their hypotheses, like H1 and H2 | A name does not change any number.
Q Which sentence belongs to a report that can be <b>repeated</b>?
+ "We used 10,000 bootstrap samples and percentile intervals." | Clear settings.
- "We used the normal settings that everybody uses for this method." | Nobody knows what "normal" means.
- "We used many samples." | How many?
- "The computer did the rest of the work for us." | Say what it did.
Q Why do you name the <b>version</b> of the program?
! A cook uses the same recipe in a new oven. Is the cake always the same?
+ Another version can calculate in a slightly different way | Then others can get other numbers.
- The newest version is always right, the old ones are wrong | Older ones can be right too.
- The firm pays you for it | Nobody pays you for it.
- It makes the p-value smaller | It does not change the numbers.
Q Your data is private. How can others still <b>follow</b> your study?
! You cannot give away the cake. Can you give away the recipe?
+ You describe every step very clearly | They can do the same with their own data.
- They cannot, so write nothing | A clear description still helps a lot.
- You publish the names of the people | You must protect the people.
- You invent other data | Made-up data is cheating.
Q Which one is <b>not</b> a good reason to report your settings?
! Three of these help the reader. One of them only helps you.
+ "Then nobody asks about the weak points" | They will ask, and this is OK.
- "Then others can check us" | This is a good reason. You had to find the bad one.
- "Then others can do the same study" | This is a good reason. You had to find the bad one.
- "Then the reader understands how we got the numbers" | This is a good reason. You had to find the bad one.
Q Who is happy about a very clear <b>method</b> part?
! What stands in the method part? Think of who needs exactly this.
+ A researcher who wants to do the same study in another country | All the steps are there.
- A manager who only wants to read the advice for firms at the end | The advice is in the discussion.
- Nobody, because all readers skip it | It is one of the most important parts. Examiners read it closely.
- A reader who only wants to know if H1 is supported | This stands in the results.

@14-where
* "We used SmartPLS 4 with 10,000 bootstrap samples." | 2 | It says which program and settings you used: method.
* "R² of loyalty is 0.52." | 3 | It is a number from your analysis: results.
* "Earlier studies show that good service builds trust." | 1 | It says what we already know from research: theory.
* "One in three customers leaves a shop after one bad experience, and nobody knows how to stop this." | 0 | It shows a problem and why it matters: introduction.
* "This may be because Danish customers trust most firms already." | 4 | It gives a possible reason for a result: discussion.
* "All loadings are above 0.708." | 3 | It is a fact from your check of the questions: results.
* "People answered on a scale from 1 to 7." | 2 | It says how you measured: method.
* "Future studies should ask customers in more countries." | 4 | It gives a next step: discussion.
* "H3: Price has a negative effect on satisfaction." | 1 | It is a hypothesis: theory.
* "This study is the first to look at e-bike rental in small towns." | 0 | It says what is new: introduction.
* "The HTMT of trust and joy is 0.71." | 3 | It is a number from your analysis: results.
* "We removed 14 people who gave the same answer to every question." | 2 | It says how you cleaned the data: method.
`;
