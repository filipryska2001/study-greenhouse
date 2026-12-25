// Other versions of the questions in unit 3. How to write them: see parse() in ../variations.js
export default String.raw`
%Nominal = Nominal means only names, without an order. That does not fit here.
%Ordinal = Ordinal means that there is an order, but no equal steps. That does not fit here.
%Interval = Interval means an order with equal steps, but no true zero. That does not fit here.
%Ratio = Ratio means equal steps and a true zero, so 0 is "nothing". That does not fit here.
%The mean = For the mean you add all numbers and divide by how many there are. Think about whether this fits here.
%The median = The median is the number in the middle when you sort them. Think about whether this fits here.
%The mode = The mode is the most common answer. Think about whether this fits here.
%The range = The range is the highest minus the lowest number. It shows the spread and not the middle.

@3-likert ! Is the scale really made of equal steps? When may you treat it that way?
Q Which kind of scale is a Likert scale from 1 to 5, if you are very strict?
+ Ordinal | 4 is more than 3. But you do not know if all steps are equally big for people.
- Nominal | Nominal has only names. Here 5 means more agreement than 4, so there is an order.
- Ratio | Ratio needs a true zero. This scale starts at 1.
- None, it has no order | It has a clear order: 1 is the lowest and 5 is the highest.
Q When do researchers take the mean of a Likert scale?
! A mean needs a scale that is made well. Think of the good and the bad answers on both sides of the middle.
+ When it is balanced and the steps look equal | Then they treat it like an interval scale. This is normal in business research.
- When most people pick the highest number | What people pick does not change the kind of scale.
- When the sample has more than 1,000 people | The size of the sample does not change the kind of scale.
- Never, it is always wrong | It is common and accepted, if the scale is well made.
Q Which scale is <b>balanced</b>?
! Find the middle answer. Count the good and the bad answers around it.
+ Very bad, bad, in the middle, good, very good | Two steps below the middle and two above it.
- Bad, good, very good, great, perfect | One bad answer and four good ones. This pushes people up.
- In the middle, good, very good | There is no way to say that something is bad.
- Terrible, very bad, bad, good | Three bad answers and one good one. This pushes people down.
Q A scale goes: bad, OK, good, very good, great. Why should you <b>not</b> take the mean?
! Count the answers that are bad and the answers that are good.
+ It is not balanced | Only one answer is bad and three are good. So the middle of the scale is not a real middle.
- It has five steps | Five steps are fine. The problem is which steps they are.
- It has words and not numbers | You can give each word a number. The problem is that most answers are positive.
- It is nominal | There is an order from bad to great. The problem is that the steps are not even.
Q You report the mean of a 1 to 7 satisfaction scale. What do you <b>assume</b>?
! To calculate a mean, you treat the distance from 2 to 3 like the distance from 5 to 6.
+ That the steps are about equally big | From 2 to 3 should be as much as from 5 to 6. Only then does a mean make sense.
- That 0 means no satisfaction | The scale has no 0, and you do not need one for a mean.
- That everybody is satisfied | The mean can be low. You do not assume anything about the result.
- That 6 is twice as much as 3 | This needs a true zero, and this scale has none. You do not need it for a mean.
Q A guest rates the room with 6, another with 3. What can you say for sure?
! The order is clear. Are you also sure about the distance between the numbers?
+ The first guest is more satisfied | The order is clear: 6 is more than 3.
- The first guest is twice as satisfied | "Twice" needs a true zero. This scale has none.
- The first guest is 3 euro more satisfied | The scale has points and not euro.
- Nothing, the numbers are only names | They are more than names, because 6 means more than 3.
Q What makes a 1 to 7 scale better for taking a mean?
! Think of what you need for a mean: equal steps, and as many good as bad answers.
+ Clear labels and the same distance on both sides of the middle | Then people see it as equal steps.
- Labels that only praise the product | Then the scale is not balanced, and people are pushed up.
- A different scale for each person, so that everybody feels fine | Then you cannot put the answers together.
- No middle and no labels at all | Then each person understands the numbers in another way.
Q Is the step from 1 to 2 on an agree scale <b>surely</b> as big as the step from 6 to 7?
! Is "fully disagree" as far from "disagree" as "agree" is from "fully agree"? Can anybody measure that?
+ No, we only treat it like that | Strictly you know only the order. With a well-made scale, researchers treat the steps as equal.
- Yes, both steps are one point | On paper yes. But in the head of a person one step can feel bigger than another.
- Yes, because it is a ratio scale | It has no true zero, so it is not a ratio scale.
- No, and so nobody may use the numbers | People do use them, and it is accepted if the scale is well made.
Q You have answers from 1 (not at all) to 7 (fully), well made and balanced. Which number may you use for the middle?
! The scale is well made, so you may treat the steps as equal. What does this allow?
+ The mean or the median | The median always works with an order. The mean is fine too, because the scale is well made.
- Only the mode | The mode works, but you may use more here. Only names (nominal) leave you with the mode alone.
- Only the range | The range shows the spread and not the middle.
- None, it is not a number | The answers have an order and nearly equal steps. So you can use them.
Q Somebody says: "A Likert scale is nominal, so no mean!" What is wrong with this?
! Is there an order from 1 to 7? What does nominal say about order?
+ It has an order, so it is at least ordinal | 7 means more agreement than 1. Nominal would be only names.
- Nothing, it is right | Nominal means names without an order. Here the numbers have an order.
- It has a true zero, so it must be a ratio scale | It starts at 1. There is no zero that means "nothing".
- Nominal scales always have a mean | It is the opposite. You cannot add up names.

@3-ratio ! When can you say "twice as much"?
Q Which of these is a <b>ratio</b> scale?
+ Age in years | 0 years means "no age yet". So 40 is twice as old as 20.
- Temperature in °C | 0 °C does not mean "no temperature". So this is interval.
- Place in a race | There is an order, but no equal steps. So this is ordinal.
- Name of a city | This is only a name. So this is nominal.
Q Why can you say "40 euro is twice as much as 20 euro"?
! What do you have when you have 0 euro? Compare it with 0 °C.
+ Because 0 euro means no money | This is a true zero. Only then does "twice" make sense.
- Because euro is written with numbers | °C is also written with numbers, but 20 °C is not twice as warm as 10 °C.
- Because euro has an order | An order is not enough. 2nd place is not "twice" 1st place.
- Because the steps are equal | °C also has equal steps, but no "twice". You also need a true zero.
Q It is 20 °C today and it was 10 °C yesterday. Why is "twice as warm" wrong?
! Is there no warmth at all at 0 °C?
+ 0 °C is not the point of "no warmth" | People chose this zero, it is where water freezes. So you may not say "twice".
- 20 is not twice 10 | The number 20 is twice 10. But the warmth is not twice as much.
- The steps in °C are not equal | They are equal. What is missing is a true zero.
- °C is only a name | °C has an order and equal steps. It is much more than a name.
Q What is a <b>true zero</b>?
! Think of 0 euro and of 0 °C. What is the difference between them?
+ A zero that means "nothing at all" | 0 euro is no money, and 0 customers are no customers.
- A zero that stands in the middle of the scale | This is a middle point. A true zero is the lowest possible value: nothing.
- A zero that people can click in a survey | You can put a 0 on any scale. It is only true if it means "nothing".
- A zero that comes from a typing mistake | This is a wrong value in the data.
Q Which one has <b>no</b> true zero?
+ The year on the calendar | The year 0 does not mean "no time". People chose where to start counting.
- The number of shops | 0 shops means no shops. That is a true zero.
- The weight of a bag | 0 kg means no weight. That is a true zero.
- The waiting time in minutes | 0 minutes means no waiting. That is a true zero.
Q Which sentence needs a <b>ratio</b> scale to be right?
+ "This firm sells three times as much as that one." | "Three times as much" only works with a true zero, like in sales.
- "This firm is in first place, and that one is second." | A place needs only an order. Ordinal is enough.
- "This firm is from Spain." | A country is only a name. Nominal is enough.
- "It is 5 °C warmer than yesterday." | For a difference you need equal steps. Interval is enough.
Q Interval and ratio have one thing in common. Which one?
! Think of °C and of euro. What is the same when you go from 10 to 20 and from 20 to 30?
+ Equal steps | From 3 to 4 is as much as from 8 to 9 in both.
- A true zero | Only ratio has a true zero. That is the difference between them.
- Only names | This is nominal, the simplest scale.
- No order | Both have an order.
Q You can turn an answer on a ratio scale into groups like low, middle, high. What do you lose?
! Two people are 31 and 49 years old, and both are now "middle". What do you no longer know?
+ The exact steps between the numbers | "High" can be 100 or 1,000. Now you only have an order.
- The order of the groups from low to high | Low, middle and high still have an order.
- Nothing | You do lose something. Two people in the same group can have very different numbers.
- The names | You even get names now: low, middle and high. You lose the exact numbers.
Q Which question gives you a <b>ratio</b> scale?
+ "How many times did you fly last year?" | 0 means never, and 6 times is twice 3 times.
- "Did you like the flight: bad, OK, good?" | The answers have an order, but no equal steps. This is ordinal.
- "Which airline did you fly with?" | The answers are only names. This is nominal.
- "How much do you agree, from 1 to 7?" | This scale has no true zero, so you cannot say "twice as much".
Q A firm has 0 complaints this week. What kind of zero is this?
! How many complaints are there when the number is 0?
+ A true zero | It means "no complaints at all". So the number of complaints is a ratio scale.
- A zero that people chose, like 0 °C | 0 °C does not mean "nothing". 0 complaints does.
- A missing answer | You know the answer: there were none.
- The middle of a scale | It is the lowest possible value and not the middle.

@3-mode ! Can you add the answers? Can you sort them?
Q You ask 80 people for the <b>country</b> they come from. Which number tells you the typical answer?
+ The mode | Countries are only names. So you can only say which one comes most often.
- The mean | For a mean you add the answers. You cannot add up countries.
- The median | For a median you must sort the answers first. Countries have no order from low to high.
- The standard deviation | This shows how far numbers are from the mean. Countries have no mean.
Q The answers are: blue, blue, red, green, blue. What is the mode?
! Count how often each answer comes.
+ Blue | It comes three times, more than every other colour.
- Red | It comes only once. The mode is the most common answer.
- Green | It comes only once. The mode is the most common answer.
- 3 | This is how many times blue comes. The mode is the answer itself: blue.
Q For which data is the mode the <b>only</b> choice?
+ Names, like the favourite hotel | You cannot add names and you cannot sort them from low to high.
- Age in years | Age is a number. You can also use the mean and the median.
- Places like 1st, 2nd, 3rd | They have an order, so the median works too.
- Income in euro | Income is a number. You can also use the mean and the median.
Q Why can you <b>not</b> take the median of favourite brands?
+ Brands have no order from low to high | For the median you must sort the answers first.
- There are too many brands | Also with two brands you could not sort them.
- The median is only for money | The median works for everything that you can sort.
- You can, it is the first brand in the ABC | The ABC is an order of letters. It does not say that one brand is "more" than another.
Q The answers are 2, 5, 5, 5, 6, 7. Which number is the <b>mode</b>?
! Count how often each number comes. Do not add and do not sort.
+ 5 | It comes three times. No other number comes so often.
- 7 | This is the highest answer. The mode is the most common one.
- 6 | It comes only once. The mode is the most common answer.
- 3 | This is how many times 5 comes. The mode is the answer itself.
Q A shop wants to know which payment people use most: card, cash or phone. Which number does it need?
! "Use most" is the important part of the question.
+ The mode | "Most used" is exactly what the mode tells you.
- The mean | For a mean you add the answers. You cannot add up card, cash and phone.
- The range | The range is the highest minus the lowest number. Card, cash and phone are not numbers.
- The median | For a median you must sort the answers first. Card, cash and phone have no order from low to high.
Q You coded the answers: 1 = bus, 2 = train, 3 = car. The program says: mean 2.1. What do you do with it?
+ Ignore it, these numbers are only names | 2.1 would be "a bit more than a train". That makes no sense.
- Write that most people take the train | 2.1 does not tell you this. Half could take the bus and half the car.
- Round it to 2, so train | You cannot take a mean of names, also not when you round it.
- Take the median in its place | You cannot sort bus, train and car from low to high.
Q What does the mode tell you about 200 people who named their favourite app?
! Think of 200 names on paper. What can you count?
+ Which app was named most often | This is the typical answer when you only have names.
- How many apps there are in all | This is only a count of the different answers.
- How different the people are | This would be a number for the spread.
- Which app is best | The most common one is not always the best.
Q Which data fits this rule? "Only the mode works, no mean and no median."
+ Job titles | They are only names. You cannot add or sort them.
- Marks from 1 to 10 | These are numbers with an order. You can use more than the mode.
- Small, medium, large | These have an order, so the median works too.
- Number of children | This is a real number. You can use all three.
Q In a survey on favourite sport: football 40, tennis 40, running 20. What is special here?
! Which answer comes most often? Look at the first two numbers.
+ There are two modes | Football and tennis come equally often. Both are the most common answer.
- There is no mode | There is a most common answer. Here two answers share this place.
- The mode is 40 | 40 is how often they come. The mode is the answer itself.
- The mode is running | It comes only 20 times. That is the smallest number.

@3-outmean ! Which number is not moved by one very high or very low value?
Q Five hotel guests paid 80, 85, 90, 95 and 900 euro. Which number describes the normal guest best?
+ The median, 90 | The 900 does not move the middle guest.
- The mean, 250 | The 900 pulls it up. Four of five guests paid less than 100.
- The highest value, 900 | This is the one guest who is very different.
- The range, 820 | The range shows the spread and not the middle.
Q One very rich person walks into a small café. What happens to the income of the guests?
+ The mean jumps up, the median hardly moves | The mean adds all numbers. The median only looks at the middle person.
- The median jumps up, the mean hardly moves | You turned it around. The mean is pulled by very high numbers.
- Both jump up in the same way | Only the mean uses the size of every number. The middle person stays nearly the same.
- Both stay the same | The mean goes up a lot, because one very high number is added.
Q The numbers are 2, 3 and 10. What are the median and the mean?
! For the median, take the number in the middle. For the mean, add all three and divide by 3.
+ Median 3, mean 5 | 3 is in the middle. The sum is 15, and 15 ÷ 3 = 5. The 10 pulls the mean up.
- Median 5, mean 3 | You turned it around. 3 stands in the middle of the sorted list.
- Median 3, mean 3 | The median is right. For the mean you add 2 + 3 + 10 = 15 and divide by 3.
- Median 10, mean 5 | The mean is right. The median is the number in the middle, and not the last one.
Q Flight delays in minutes: 5, 5, 10, 10, 15 and 300. A newspaper writes "average delay about 58 minutes". Why is this a bit unfair?
! Look at the six delays. How many of them are near 58?
+ One flight pulls the average up | Five of six flights were at most 15 minutes late. The median, 10, tells you more.
- The average is wrong | It is right: 345 ÷ 6 = 57.5. It just does not describe a normal flight.
- Delays cannot be averaged | They can, minutes are real numbers. But one flight is very different.
- The average should be 300 | 300 is the one flight that was very late.
Q When are the mean and the median <b>about the same</b>?
! One very low or very high number pulls the mean away. When does nothing pull it?
+ When the numbers lie evenly around the middle | Then nothing pulls the mean to one side.
- When there is one very high number in the data | Then the mean goes up and the median stays.
- When there is one very low number | Then the mean goes down and the median stays.
- Never | They are often close, for example for 4, 5 and 6: both are 5.
Q House prices in a town: most cost about 300, and three cost over 5,000 (thousand euro). What should a normal buyer look at?
+ The median | The three very expensive houses do not move it.
- The mean | The three expensive houses pull it up. A normal house is much cheaper.
- The highest price | A normal buyer does not buy this house.
- The range | It only shows the gap between the cheapest and the most expensive house.
Q You take the one very high number out of your data. Which number changes most?
! Which number uses the size of every value? Which ones only use the place in the row?
+ The mean | It used this high number in the sum. Now it drops.
- The median | It only looks at the middle, so it hardly changes.
- The mode | The most common answer stays the same.
- None | One very high number does change something. Think about which one uses the size of every number.
Q Salaries in a firm: nine people get 30, the boss gets 530. The mean is 80. How many people get 80?
! Look at the pay of each person. Do not calculate anything.
+ Nobody | Nine get 30 and one gets 530. The mean does not describe anybody here.
- Everybody | They get 30 or 530. 80 is only the sum (800) divided by 10.
- Nine people | Nine people get 30.
- One person | The one other person gets 530.
Q What is a <b>plus</b> of the median?
! Think of the row 30, 32, 33, 35, 400. Change the 400 to 40. What stays the same?
+ One strange value hardly changes it | It only looks at the middle of the sorted list.
- It uses the size of every number | This is what the mean does. That is why one strange value can pull it.
- It works for names like brands | You must be able to sort the answers. Names have no order.
- It shows how different people are | This is the spread. The median shows the middle.
Q Ratings of a café: 1, 5, 5, 5, 5. The mean is 4.2. What does the median say?
! Sort the five ratings and take the one in the middle.
+ 5 | Sorted, the third of five numbers is 5. One angry guest does not move it.
- 1 | This is the lowest number. The median is the one in the middle.
- 4.2 | This is the mean. The 1 pulled it down.
- 3 | You may have taken the middle of 1 and 5. The median is the middle of the sorted list: 1, 5, <b>5</b>, 5, 5.

@3-missing ! Which limit do you know for one question, and which for one person?
Q In a question on price, 2% of the answers are missing. How can you fill the gaps and keep all people?
+ Put in the mean of this question | Below 5% missing, this is simple and accepted.
- Delete all the people with a gap | This fills nothing, and it does not keep all people. You would also lose their other good answers.
- Put in the number 1 | You would say that these people gave the lowest answer. They gave none.
- Delete the question | You would lose a good question for a gap of only 2%.
Q 18% of the answers to one question are missing. Why is mean replacement <b>not</b> good here?
+ Too much is missing, the limit is 5% | You would invent nearly one fifth of the answers, all with the same number.
- The mean cannot be calculated | You can calculate it from the 82% who answered. But too much is missing.
- 18% is below the limit | The limit for one question is 5%. 18% is far above it.
- Mean replacement is never allowed | It is allowed when less than 5% is missing.
Q One person skipped 9 of 30 questions. What do you do?
+ Take the person out | 9 of 30 is 30%. The limit for one person is about 15%.
- Fill all 9 gaps with the mean | Then nearly one third of this person would be invented.
- Keep the person with a zero for each gap | Zero is not on the scale and pulls the results down.
- Take out the 9 questions for everybody | You would lose the answers of all other people because of one person.
Q One person skipped 2 of 40 questions. For both questions, only 1% of all people have a gap. What do you do?
+ Keep the person and fill in the means | 5% missing for the person is below 15%, and 1% per question is below 5%.
- Take the person out | You would lose 38 good answers. The limit for one person is 15%.
- Take out both questions for all people | Nearly everybody has answered them. They are good questions.
- Ask the person's friend | You cannot take the answers of another person.
Q Which two things do you check when answers are missing?
! In the data table, people are the rows and questions are the columns. Where can there be many gaps?
+ How much is missing for each person and for each question | The limits are about 15% for a person and 5% for a question.
- How old and how rich the people are who left some questions open | This can be useful, but it does not tell you how much is missing.
- The mean and the median of the full data | They show the middle and not the gaps.
- The name and the address of each person who has a gap | People should be anonymous. And this does not tell you how much is missing.
Q What does <b>casewise deletion</b> mean?
! What is one "case" in your data table: a row or a column?
+ You leave out the full person | One case is one person. All answers of this person go.
- You leave out the full question | "Case" means person and not question.
- You put in the mean | This is mean replacement. Nobody is deleted there.
- You delete all high answers | You never delete answers because of their size alone.
Q You have 200 people. 4 of them did not answer the question about service. How much is missing?
+ 2%, so the mean is fine | 4 ÷ 200 = 0.02 = 2%. This is below 5%.
- 4%, so the mean is not allowed | 4 is the number of people. 4 ÷ 200 is 2%. And 4% would also be below 5%.
- 20%, so delete the question | 20% of 200 would be 40 people. Here only 4 are missing.
- 50%, so stop the study | 50% of 200 would be 100 people. Here only 4 are missing.
Q Many <b>rich</b> people skipped the question on income. Why must you be careful when you delete all people with a gap?
! Who is left in your data after you delete them?
+ You would lose one special group | Then your sample has fewer rich people than before, and this is bias.
- Rich people are always outliers | Being rich is not a mistake. The problem is that this group would be missing.
- Income is a nominal scale | Income is a number with a true zero. That is a ratio scale.
- You may never delete anybody | You may, but first check who you lose.
Q Which one is a good reason to use <b>mean replacement</b>?
+ Only 3% of the answers to a question are missing | This is below the limit of 5%.
- Half of the answers to a question are missing | Then half of the data would be invented.
- A person clicked 4 on every question | Nothing is missing here. This is straight-lining, and you take the person out.
- A person is 340 years old | This is a typing mistake and not a gap.
Q For one question 6% is missing. Your friend wants to use the mean. What do you say?
+ It is above 5%, so better not | Leave out these people or use a smarter method. First check if you lose a special group.
- It is below 15%, so it is fine | 15% is the limit for one <b>person</b>. For one question it is 5%.
- It is fine, the mean is always right | Too many equal numbers make people look more alike than they are.
- It is above 5%, so stop the study | One question with some gaps does not end a study.

@3-meanrep ! Where do all the filled-in answers sit?
Q You fill 10 gaps with the mean of 5.2. What happens to the <b>mean</b> of the question?
+ It stays 5.2 | You add only the number that is already the mean.
- It goes up | It would only go up if you added numbers above 5.2.
- It goes down | It would only go down if you added numbers below 5.2.
- It becomes 0 | You did not add zeros. You added 5.2 each time.
Q You fill many gaps with the mean. What happens to the <b>standard deviation</b>?
+ It gets smaller | Every new number sits exactly on the mean. So people look more alike than they are.
- It gets bigger | It would get bigger if you added numbers far away from the mean.
- It stays the same | You add people with a distance of 0 from the mean. This makes the normal distance smaller.
- It becomes negative | A standard deviation is never below 0.
Q Why do you use mean replacement only when <b>little</b> is missing?
+ With many gaps, the spread gets much too small | A lot of people would have exactly the same answer.
- With many gaps, the mean gets much too high | The mean stays the same when you add the mean.
- With many gaps, you lose people | You lose nobody with mean replacement.
- With many gaps, the program stops | The program can do it. But the result would not be good.
Q Real answers: 2, 4, 6, 8. One more person has a gap. You fill in the mean, 5. What is a bit untrue now?
+ This person looks perfectly average | You do not know the real answer. It could be 1 or 9.
- The sum of the five numbers is wrong | The new sum is 25, and this fits to 5 numbers with the mean 5.
- The number of people | There are 5 people, and that is right.
- The mean | The mean was 5 and it is still 5.
Q Which sentence about mean replacement is right?
! Look at the number of people and at the spread after you fill in the gaps.
+ Everybody stays in the sample | You fill the gap and keep all the other answers of this person. That is its big plus.
- It makes people look more different | It is the opposite. All filled-in answers are the same.
- It is the best way for 30% gaps | The limit is 5% for one question.
- It works for favourite brands | You cannot take a mean of names.
Q A student fills 25% of the answers with the mean and says: "People agree a lot!" What went wrong?
+ The student made them agree | One quarter of the answers are now exactly the same number.
- The people changed their minds | Nobody answered again. The student filled in the numbers.
- The mean was too low | How high the mean is does not matter here. Look at the spread.
- Nothing went wrong | One quarter of the answers is invented, and all of them are equal.
Q Two ways to handle a gap: A keeps the person but makes the spread smaller, B loses the person. Which one is A?
! Which of the names says that you fill something in, so that the person can stay?
+ Mean replacement | You fill the gap with the mean, so nobody is lost.
- Casewise deletion | This is B: the full person is left out.
- Straight-lining | This is when a person clicks the same number everywhere. It is not a way to handle gaps.
- Back-translation | This is a check for translated surveys.
Q A small spread can change your tests later. What makes the spread too small?
+ Many gaps filled with the mean | All these numbers have a distance of 0 from the mean.
- A sample from four countries | Different countries often make the spread bigger.
- A balanced scale | This is good, and it does not make the spread too small.
- A pretest with a few people | The pretest makes the questions better. It does not change the spread of the real data.
Q When you put in the mean, what do you pretend?
+ That the person is just like the average | Maybe the person is very happy or very angry. You do not know.
- That the person did not take part | Then you would leave the person out.
- That the person gave the lowest answer | You put in the mean and not the lowest number.
- That the question does not count | The question counts, and you even fill its gaps.
Q 1% is missing, and you use the mean. Your friend says: "The spread gets smaller!" What do you answer?
! Compare the size of the problem at 1% and at 30%.
+ Yes, a bit, but with 1% this is no problem | The spread does get smaller, but you can hardly see it. That is why there is a limit of 5%.
- No, the spread does not change at all | It does change a little. With 1% you can hardly see it.
- Yes, so you must never fill in a mean for a gap | Below 5% missing it is accepted.
- Yes, and the mean is now wrong too | The mean stays the same, because you add the mean itself.

@3-straight ! Did this person really read the questions?
Q A person clicks 7 on "The staff is kind" and 7 on "The staff is rude", and on all 30 others. What do you do?
+ Take the person out | Nobody can think that the staff is kind and rude. This person did not read.
- Keep the person, 7 is allowed | One 7 is fine. The same number on opposite questions is not.
- Turn half of the answers into 1 | If you change answers, you invent data.
- Fill in the mean for this person | This is for gaps. Nothing is missing here.
Q What is <b>straight-lining</b>?
! Think of a straight line down the same column of the survey.
+ Clicking the same number for every question | If you draw a line through the answers, it is straight.
- Drawing a line through the dots in a plot | This is regression, a method from later. Straight-lining is about answers.
- Skipping many questions | These are missing answers. A straight-liner answers everything.
- Answering very slowly | Slow is no problem. A straight-liner is often very fast.
Q Which trick helps you to <b>find</b> straight-liners?
! What will a person who does not read say to "The staff is kind" and to "The staff is rude"?
+ Ask one thing in two opposite ways | "I like it" and "I do not like it" cannot both get a 6.
- Ask only easy questions | Straight-liners do not read easy questions either.
- Use the mean of all people | The mean of all does not show you one single person.
- Ask for the name | A name does not tell you if the person has read the questions.
Q One person needed 50 seconds for 60 questions. What does this tell you?
+ The person cannot have read them | Less than one second per question. Take the person out.
- The person is an expert | Experts also need time to read.
- The survey was too long | Maybe. But these answers are still only clicks.
- The person needs more time to answer | The person has finished already. The answers cannot be trusted.
Q Answers of four people to ten questions. Who is the straight-liner?
! Look for the row where the numbers do not change at all.
+ 5 5 5 5 5 5 5 5 5 5 | The same number ten times.
- 5 6 5 4 6 5 5 6 4 5 | These answers are close to each other, but they go up and down. That is normal.
- 7 1 6 2 7 1 6 2 7 1 | These jump a lot. Look at the questions, maybe half of them are opposite ones.
- 1 2 4 5 7 3 2 6 5 4 | These are different answers. There is no straight line.
Q Why are straight-line answers <b>bad</b> for your study?
! These people give the same number to trust and to price. What will the program think about trust and price?
+ They make questions look linked that are not | The same number everywhere looks like everything goes together.
- They make the sample smaller | The person is still in the data. That is the problem.
- They leave too many gaps in the data for a test | They have no gaps at all.
- They are always low | They can be low, middle or high. The problem is that they are all the same.
Q "I never fly." And later: "I flew three times this year." What do you see in this person's answers?
! Can both sentences be true for the same person?
+ A contradiction | Both cannot be true. This person did not read well.
- An outlier | An outlier is one value far away from the others. Here two answers do not fit together.
- A gap | Both questions have an answer.
- A normal answer | Both sentences cannot be true for one person.
Q A person gave a 4 to 5 questions about trust, and different numbers to the 30 others. What do you do?
! Look at the 30 other answers. Did this person read them?
+ Keep the person | Trust questions are alike, so the same number there is normal. The others show that the person has read them.
- Take the person out as a straight-liner | A straight-liner clicks the same number everywhere, not only on questions that are alike.
- Change one of the 4s | You may never change what people answered.
- Delete the trust questions | They are fine. All other people have answered them too.
Q You take out 6 straight-liners from 250 people. What do you write in the report?
! The reader should be able to check what you did.
+ That you took them out, and why | Others must be able to see what you did with the data.
- Nothing, so that nobody asks | You must be open about this. Otherwise nobody can check your work.
- That 250 people gave good answers | It was 244. Six did not read the questions.
- The names of the 6 people | People stay anonymous. The number and the reason are enough.
Q You find that a straight-liner is also your best customer. What do you do with the survey answers?
! Does it matter for your data who the person is, or how the person answered?
+ Take them out | A good customer can still click without reading. The answers carry no information.
- Keep them, good customers count more | In a survey each person counts the same, and this person has not read the questions.
- Count them two times | This makes the problem bigger.
- Fill in what the customer probably thinks | You would invent data.

@3-outlier ! Can this number be true?
Q One guest writes that they stayed 4,000 nights in the hotel this year. What is the first step?
+ Find out why, a year has only 365 nights | It is a clear typing mistake, maybe 4 or 40.
- Delete the question about nights for all guests | One wrong number does not make all the others wrong.
- Keep it, more nights are better | It cannot be true, and it would pull the mean up very far.
- Take the mean, it will even out | One number like 4,000 pulls the mean up. It does not even out.
Q What is an <b>outlier</b>?
! "Out" and "lie": where does this value lie?
+ A value far away from the others | It can be a mistake or a real but unusual person.
- A person who lives far away | It is about the number and not about the place.
- A question that nobody answered | This is a question with missing answers.
- The most common answer | This is the mode. An outlier is rare.
Q Monthly pay: 2,900, 3,100, 3,000, 3,200 and 30. What is most likely?
+ Two zeros were forgotten | 3,000 may have become 30. Check it before you do anything else.
- The person is very poor | It could be true, but a typing mistake is much more likely here.
- The four others are wrong | They fit well together. The 30 does not fit.
- The mean is 30 | The mean is the sum divided by 5. That is about 2,450.
Q You cannot find out what the right number is. The age says 340. What do you do with it?
! You know that the number is wrong, and you do not know the right one. What is honest?
+ Treat it as missing | You know that it is wrong, but not what is right. So this one answer is a gap.
- Write 34 and tell nobody | You would guess. It could also be 40 or 30.
- Leave 340 in the data | You know that it is wrong. It would pull the mean up.
- Write the oldest age that is possible | You would invent a number.
Q What do you <b>not</b> do first when you see an outlier?
! Three of these help you to find out what happened. One of them does not.
+ Delete it without looking | First find out why it is there. It can be a mistake or an important customer.
- Look at the other answers of this person | This is a good step. You see if the person makes sense.
- Check for a typing mistake | This is a good step. Many outliers are typing mistakes.
- Ask if the number can be true | This is the best first question.
Q A survey says: number of children = 22. How can you check if it is a mistake?
! The number is strange. What could make it more believable, or less?
+ Look at the other answers of this person | If the person is 19 years old, it is surely a mistake.
- Look at the mean of the other people | The mean does not tell you if this one is true.
- Ask more people | New people do not tell you if this answer is true.
- Look at the highest number that the others gave | It may be 4 or 5. This does not tell you if the 22 is true for this person.
Q In a plot of price and weight, one phone weighs 180 kg. What happened most likely?
+ Somebody mixed up gram and kilo | 180 g is a normal phone. Repair it if you are sure.
- It is a real phone, so it must stay | No phone weighs 180 kg. A clear mistake must not stay.
- The two sides of the plot are mixed up | Then all dots would look strange. Here only one does, all the others are fine.
- The price is wrong | You see a strange weight and not a strange price.
Q Why can one typing mistake be dangerous for the <b>mean</b>?
! How do you calculate a mean? Which part does a very big number change?
+ The mean uses the size of every number | One 9,000 in place of 90 pulls the full result up.
- The mean only uses the middle number | This is the median. It would hardly change.
- The mean only counts how often a number comes | This is the idea of the mode. It would hardly change.
- It is not dangerous | One very high number can change the mean a lot.
Q You found and repaired two typing mistakes. What do you do now?
! The reader should be able to follow what you did with the data.
+ Write in the report what you changed and why | Then others can follow what you did.
- Hide it, mistakes look bad | You must be open about it. Mistakes happen in every survey.
- Add two new people to make up for the two mistakes | You do not need this. The mistakes are repaired.
- Delete these two questions for everybody | The questions are fine. Only two answers were wrong.
Q Ages in your data: 25, 31, 28, 199, 40. Which rule do you use for the 199?
! Can a person be 199 years old? Then ask what this means for the number.
+ A clear mistake must be repaired or removed | Nobody is 199. Find the right number or treat it as missing.
- Real people stay in the data, also if they are unusual | This is a good rule, but nobody is 199. So it is not a real person's age.
- All data must stay as it is | A clear mistake must not stay.
- Everything above the mean must go | Then you would also lose good answers.

@3-outlier2 ! They are real. Who could they be?
Q Three hotel guests stay 200 nights a year. You checked: it is true. What is the best choice?
+ Look at them as a group of their own | Maybe they work in the city and live in the hotel. They are different, and that is interesting.
- Delete them, they are not normal | They are real guests. Unusual is no reason to delete them.
- Write 10 nights for each of them | You would change true numbers. That is never allowed.
- Leave out the question about nights | It is a good question. It even showed you a special group.
Q A bank has 1,000 private customers and 4 that move millions. The numbers are right. What can you do in the report?
! Is there an honest way that lets the reader see what the 4 do?
+ Show the results with and without the 4 | Then readers see how much these few people change the result.
- Show only the result that you like more | This is not honest. Readers must know both.
- Say nothing about the 4 | They change the result, so readers must know about them.
- Say that all customers move millions | Only 4 of about 1,000 do.
Q When is it <b>right</b> to delete an outlier?
! Real people stay in the data. So what is left?
+ When it is a mistake that you cannot repair | Then the number is not true and not useful.
- When it makes the result of your study look worse | You may not delete data because you do not like it.
- When it is higher than the mean | About half of all numbers are higher than the mean.
- When the person is unusual | Unusual people are real people. They can teach you something.
Q A few shoppers spend ten times more than all others. What could you learn from them?
+ Who your very best customers are | They may buy for a firm. Maybe they need another offer.
- That the survey is broken | You checked the numbers and they are true.
- That the mean is always wrong | The mean is right, but it is pulled up by these few.
- Nothing, they are too few | A few people can be very important for a firm.
Q Real but unusual people pull the mean up a lot. Which number can you show <b>next to</b> the mean?
! Which number does not move much when one value is very high?
+ The median | It is not moved by a few very high numbers.
- The highest number | This only shows the most unusual person.
- The number of questions | This has nothing to do with the people.
- A new mean without all people above it | You would delete about half of the people.
Q You study how far people cycle. Two people cycle 300 km a week, and it is true. What is a fair choice?
! It is true, so you should not change it. What does the reader need to know?
+ Keep them and say that they are special | They may be sports cyclists. Tell the reader about them.
- Change them to 30 km | You would change a true number. That is inventing data.
- Remove them and tell nobody | You must always say if you take somebody out.
- Remove everybody who cycles more than 10 km | Then you lose many normal cyclists as well.
Q What is the difference between the age 340 and a customer who really buys 20 bikes?
! For each of the two, ask: can this be true?
+ The first is a mistake, the second is real | A mistake is repaired or removed. A real person mostly stays.
- Both are mistakes | You checked the customer with 20 bikes, and it is true.
- Both are real | Nobody is 340 years old.
- The first is real, the second is a mistake | You turned it around.
Q "They are outliers, so they must go." What is the best answer?
+ First ask why they are so different | If they are real, they may be the most interesting people in your data.
- Yes, this is the rule in statistics | There is no such rule. You need a reason, for example a mistake.
- Yes, and also the people next to them | Then you would lose even more true answers.
- No, and mistakes must stay too | Real people may stay, but clear mistakes must be repaired or removed.
Q An airline sees 5 passengers with 150 flights a year. The staff say: "These are pilots from another firm." What do you do?
+ Study them on their own | They fly for another reason than normal passengers. So do not mix them.
- Mix them with the others and say nothing | They would change the picture of the normal passenger.
- Ask them to fly less | You study what people do. You do not change it.
- Stop the study | Five special people do not break a study. All other answers are fine.
Q You show your results with and without 3 unusual firms, and both are nearly the same. What do you learn?
! You did it two ways and got the same answer. How much do the 3 firms matter?
+ The 3 firms do not change your result | That is good news. You can keep them and say so.
- The 3 firms are mistakes | You cannot see this here. You only see that they do not matter much.
- Your sample of firms is too small to use | If a few firms do not change the result, this is a good sign.
- You must delete all firms | There is no reason for this.

@3-scales
* Your favourite colour | 0 | Only names, no order. | Ordinal needs an order from low to high. No colour is "higher" than another. | Interval needs an order and equal steps. Colours have none of them. | Ratio needs numbers with a true zero. A colour is not a number.
* Waiting time in minutes | 3 | It has a true zero. 0 minutes means no waiting, and 10 minutes is twice 5. | Nominal means only names. Minutes are real numbers. | Ordinal has an order, but no equal steps. Here every step is the same: one minute. | Equal steps are right, but here 0 really means "nothing". So it is more than interval.
* Size of a shirt: S, M, L | 1 | There is an order, but the steps are not known to be equal. | Nominal means only names without an order. Here L is bigger than M, and M is bigger than S. | Interval needs equal steps. You do not know if S to M is as much as M to L. | Ratio needs numbers with a true zero. S is not zero.
* Name of the hotel you stayed in | 0 | Only names, no order. | Ordinal needs an order from low to high. Hotel names have none. | Interval needs an order and equal steps. Names have none of them. | Ratio needs numbers with a true zero. A name is not a number.
* #year The year a firm was started | 2 | Equal steps, but the year 0 is not a true zero. | Nominal means only names. Years are numbers that you can sort. | Ordinal has no equal steps. Here every step is the same: one year. | Ratio needs a zero that means "nothing". The year 0 is only a point that people chose.
* Weight of a bag in kg | 3 | It has a true zero. 0 kg means no weight. | Nominal means only names. Weight is a real number. | Ordinal has no equal steps. Here every step is the same: one kg. | Equal steps are right, but here you can also say "twice as heavy". So it is more than interval.
* Your three favourite apps, sorted from best to third best | 1 | There is an order, but you do not know how far the apps are from each other. | Nominal means no order. Here you sorted them from best to third best. | Interval needs equal steps. The best can be far better than the second. | Ratio needs a true zero. A place in a list has none.
* #temp Outside temperature in °C at the airport | 2 | Equal steps, but 0 °C does not mean "no temperature". | Nominal means only names. Temperatures are numbers that you can sort. | Ordinal has no equal steps. In °C all steps are equal. | Ratio needs a zero that means "nothing". 20 °C is not twice as warm as 10 °C.
* Way to pay: card, cash or phone | 0 | Only names, no order. | Ordinal needs an order. Card is not "more" than cash. | Interval needs an order and equal steps. These are only names. | Ratio needs numbers with a true zero. A way to pay is not a number.
* Number of flights last year | 3 | It has a true zero. 0 means no flight. | Nominal means only names. This is a number that you count. | Ordinal has no equal steps. Here every step is the same: one flight. | Equal steps are right, but here 0 means "none". So it is more than interval.

@3-clean
* Person F: clicked 1, 2, 3, 1, 2, 3 and so on to the end, 40 times | 1 | This is a pattern and not a real answer. Take out. | You kept a person who only clicked a pattern. Nobody can really think 1, 2, 3, 1, 2, 3 for 40 questions.
* #much Person G: skipped 10 of 25 questions | 1 | 10 of 25 is 40%. More than 15% missing: take out. | You kept a person who skipped 40% of the survey. The limit is 15%.
* #few Person H: skipped 2 of 50 questions | 0 | 2 of 50 is 4%. A person may miss up to 15%. Keep. | You took out a person who answered 48 of 50 questions. Only 4% is missing.
* Person I: answers 6, 7, 5, 6, 7, 6, needed 9 minutes | 0 | The answers are high, but they are different, and the time is normal. Keep. | You took out a happy person. High answers are no mistake if they go up and down a bit.
* Person J: says "I never shop online" and later "I shop online every week" | 1 | Both cannot be true. This person did not read. Take out. | You kept a person whose answers do not fit together. Then you cannot trust the others either.
* Person K: answers 2, 1, 3, 2, 1, 2, nothing missing | 0 | An unhappy person, but a real one. Keep. | You took out a person because the answers are low. Unhappy people are important for your result.
* #fast Person L: 50 questions done in 30 seconds | 1 | Less than one second for each question. Take out. | You kept a person who could not have read the questions in this time.
* #line Person M: answered 1 on every question, also on opposite ones | 1 | This is straight-lining. Take out. | You kept a person who clicked the same number everywhere, also on questions that ask the opposite.
* #few Person N: skipped 1 of 30 questions, all other answers are normal | 0 | 1 of 30 is about 3%. Keep. | You took out a person because of one gap. Then you lose 29 good answers.
* Person O: needed 25 minutes, all questions answered | 0 | Slow is no problem. Keep. | You took out a careful person. Only much too fast is a sign of not reading.
`;
