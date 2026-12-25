// Other versions of the questions in unit 2. How to write them: see parse() in ../variations.js
export default String.raw`
%The sample = The sample is the smaller group that you really ask. That does not fit here.
%The population = The population is everybody you want to say something about. That does not fit here.
%The sampling frame = The sampling frame is the list you pick people from. That does not fit here.
%The response rate = The response rate is the usable answers divided by the people you asked. That does not fit here.
%Stratified sampling = In stratified sampling you make groups first and then draw at random from <b>every</b> group. That does not happen here.
%Cluster sampling = In cluster sampling chance picks <b>some</b> whole groups (like shops), and you ask people there. That does not happen here.
%Simple random sampling = In simple random sampling chance draws people from one full list, like names from a hat. That does not happen here.
%Systematic sampling = In systematic sampling you take every 10th (or 20th) name on a list after a random start. That does not happen here.
%Snowball sampling = In snowball sampling one person sends you on to the next. That does not happen here.
%Quota sampling = In quota sampling you fix a number for each group and take whoever comes first. That does not happen here.
%Convenience sampling = In convenience sampling you take the people who are easy to reach. That does not happen here.
%Judgement sampling = In judgement sampling you pick people who you think are right, like experts. That does not happen here.
%Common method bias = Common method bias comes from asking the same person everything in the same way at the same time. That is not the problem here.
%Non-response bias = Non-response bias means that the people who do not answer are different from those who do. That is not the problem here.
%Sampling error = Sampling error is the small difference between sample and population that comes from chance. That is not the problem here.

@2-population ! Is it all of them or only a part?
Q A bank wants to know what all its 80,000 app users think. It asks 500 of them. What are the 80,000?
+ The population | The population is everybody you want to say something about. Here it is all app users.
- The sample |
- The sampling frame | The sampling frame is a list that you pick from. The 80,000 are the people themselves, the full group you want to speak about.
- The response rate |
Q A hotel asks 120 of its guests from last year. What are the 120 guests?
+ The sample | You really ask these 120. They stand for all the guests from last year.
- The population |
- The sampling frame |
- The response rate |
Q What does a <b>representative</b> sample look like?
! Think of a small photo of a big group. What should be the same?
+ Like the population, only smaller | If 30% of your customers are over 60, about 30% of the sample should be too.
- Like the best customers of the firm | Then you only hear the happy ones. The sample must look like all customers.
- Like a very big group of people | Big is not enough. A big sample can still be very different from the population.
- Like the people who made the survey | Their view does not matter. The sample must look like the population.
Q You want to say something about all students in Denmark. You ask 200 students in Odense. What is the population?
! Do not look at who is asked. Look at who you want to say something about.
+ All students in Denmark | You want to speak about them. The 200 in Odense are your sample.
- The 200 students in Odense | You really ask these 200. That makes them the sample.
- All people in Odense | You do not want to speak about all people there, only about students in Denmark.
- All students in the world | This is too wide. Your question is only about Denmark.
Q Why do you ask a sample and not the full population?
! Imagine you must ask 80,000 people. What stops you?
+ Asking everybody takes too much time and money | A good sample gives you nearly the same picture for much less work.
- A sample is always more correct | If you could ask everybody, that would be more exact. A sample is just much cheaper.
- The population does not want to be asked | Some people may say yes and some no. The reason is time and money.
- A sample has no errors | A sample always has some error from chance.
Q "Like tasting one spoon of soup." What is the pot of soup in a study?
+ The population | The pot is the full group. The spoon is the sample.
- The sample | The sample is the spoon: the small part that you try.
- The survey | The survey is how you ask. The pot stands for all the people.
- The result | The result is what you learn from the spoon. The pot stands for all the people.
Q An airline asks 900 of its 2 million passengers. What does it hope to learn?
! Nobody pays for a survey only to know about the few people who were asked.
+ Something about all 2 million | The 900 are only the way to get there. You want to speak about the population.
- Something about the 900 only | You do not ask a sample to learn about the sample. You want to speak about all passengers.
- Something about other airlines | The 900 are passengers of this airline. They cannot tell you about others.
- How to make the sample bigger | The size of the sample is a choice you make before.
Q A firm sells to 60 other firms. It asks all 60. What is special here?
+ The sample is the full population | You ask everybody, so there is no small part that stands for the rest.
- There is no population | There is one: the 60 firms. You just ask all of them.
- The sample is bigger than the population | A sample can never be bigger than the group you want to speak about.
- Firms can never be asked | They can. A person in the firm answers.
Q You want to speak about all owners of an e-bike in Spain. Your 300 answers all come from Madrid. What is the problem?
! Is an e-bike in a big city used in the same way as in a small village?
+ The sample may not look like the population | People in a big city may use their bike in another way than people in a village.
- The sample is not a part of the population | It is a part of it: people in Madrid live in Spain. But it is only one special part.
- The population is too big | A big population is normal. The problem is who is in your sample.
- 300 answers are never enough | 300 can be enough. The problem is that all come from one city.
Q Which pair is right?
+ Population: all members of a gym. Sample: 80 members who are asked | The population is the full group, the sample is the part you ask.
- Population: 80 members who are asked. Sample: all members | You turned it around. The sample is the smaller group.
- Population: the member list. Sample: the survey | The member list is the sampling frame, and the survey is the tool.
- Population: the questions. Sample: the answers | Both words are about people, not about questions and answers.

@2-frame ! Before you can pick somebody, you need something to pick from.
Q You draw 200 names from the list of all members of a gym. What is the list?
+ The sampling frame | It is the list you pick people from.
- The sample | The sample is the 200 people you picked, not the list.
- The population | The population is the group of members itself. The list is your tool to reach them.
- The response rate |
Q The customer list of a shop has no one who paid in cash. What can happen?
! Imagine drawing names from this list. Who is on it?
+ Cash customers can never be in the sample | If people are missing in the sampling frame, chance cannot pick them.
- Cash customers are picked more often than the others | They are not on the list, so they cannot be picked at all.
- The sample gets too big | The list decides who can be picked, not how many you pick.
- Nothing, a list is always complete | Lists often have gaps. Here a full group of customers is missing.
Q Which of these can be a sampling frame for a study of Danish export firms?
+ A register of all firms that export | You can pick firms from it at random.
- A question about export | A question is a part of the survey. You need a list to pick from.
- The number of firms that answered the survey | This is known only at the end. You need the frame at the start.
- The average export per firm | This is a result. You cannot pick firms from an average.
Q When do you need the sampling frame?
! Imagine a hat with names. When do you need the hat?
+ Before you pick the people | Without a list you do not know who can be picked.
- After you have all the answers | Then the people are already picked.
- When you write the report | You describe the frame there, but you need it much earlier.
- When you calculate the mean | For a mean you need answers. The frame is there to find people.
Q A list of e-mail addresses is three years old. What is the risk?
! What has happened in the last three years that this list does not know?
+ New customers are missing | The frame is out of date. New customers cannot get into your sample.
- Old customers answer too often | An old address may not work any more. So old customers answer less, not more.
- The survey gets too long | The list has nothing to do with the number of questions.
- The scale is no longer balanced | The scale belongs to the questions, not to the list.
Q For which kind of sampling do you need a full sampling frame?
! In which method must every person have the same chance to be drawn?
+ Simple random sampling | Chance can only draw from a full list, like names from a hat.
- Snowball sampling | Here each person sends you on to the next. It is made for groups without a list.
- Convenience sampling | Here you take whoever is easy to reach. You need no list.
- Judgement sampling | Here you choose people by your own opinion. You need no full list.
Q A phone book is used as a sampling frame. Who is missing?
! Who can you not find when you look into this book?
+ People without a number in the book | They are not on the list, so they can never be picked.
- People who are at work during the day | They are in the book like all others. You may not reach them at this hour, but this is another problem.
- People who do not want to answer surveys | They are in the book, so they can be picked. Then they may say no, but this is another problem.
- Nobody, a phone book has everybody | Many people have no number in it, for example young people with only a mobile phone.
Q What is a <b>good</b> sampling frame?
! The sample can only come from this list. So what must the list have?
+ A list with everybody in the population | Then each person can be picked, and nobody is left out.
- A list with only the best customers | Then all others are left out, and your sample is one-sided.
- A list that is as short as possible | A short list may miss many people.
- A list with the answers that people gave last year | You need people to pick, not old answers.
Q You want to ask all nurses in Aarhus, but nobody has a list of them. What is missing?
+ A sampling frame | Without a list you cannot draw nurses at random.
- A population | The population is there: all nurses in Aarhus. You just have no list of them.
- A hypothesis | You may have one. What stops you from drawing names is the missing list.
- A scale | A scale is for the answers. You first need a way to reach the nurses.
Q Somebody uses the followers of a shop on social media as the list. The study is about <b>all</b> customers. What is wrong?
! Think of the customers who never look at the social media page of the shop.
+ Many customers do not follow the shop | The list does not fit the population. Older customers are probably missing.
- Followers never answer surveys | Some do. The problem is who is <b>not</b> on the list.
- A list with so many people is too long | A long list is no problem, a computer can draw from it. The problem is who is <b>not</b> on it.
- Followers cannot be counted, so chance cannot draw them | They can be counted and drawn. The problem is that they are not all customers.

@2-stratified ! Do you use all the groups or only some? Is it random inside the group?
Q A university splits its students by study programme and draws 30 at random from <b>each</b> programme. What is this?
+ Stratified sampling | Groups first, then a random draw from every group.
- Cluster sampling |
- Quota sampling |
- Systematic sampling |
Q A bank has young, middle and old customers. It draws 100 names at random from each age group. What is this?
+ Stratified sampling | Every age group is used, and chance picks the people inside.
- Snowball sampling |
- Cluster sampling |
- Convenience sampling |
Q Why would you use stratified sampling and not one simple random draw?
! Think of a very small group. What can happen to it in one single random draw?
+ So that small groups are in the sample for sure | In one big draw a small group could be missing by bad luck.
- So that you need no list | You need a list for each group.
- So that you only visit a few places | This is a plus of cluster sampling.
- So that people send you to their friends | That is snowball sampling.
Q What happens <b>inside</b> each group in stratified sampling?
! Stratified sampling is a probability sample. What does this say about the draw?
+ Chance picks the people | That makes it a probability sample.
- You take the first ones who come | This is quota sampling.
- You ask everybody | Then it would not be a sample of the group. You draw some people from each group.
- You pick the ones you know | This is convenience sampling.
Q A firm sells in 5 countries. It draws customers at random in <b>all 5</b>. Another firm draws 2 of the 5 countries and asks people only there. What does the first firm do?
+ Stratified, and the other firm uses cluster | All groups = stratified. Only some groups = cluster.
- Cluster, and the other firm uses stratified | You turned it around. The one who uses all groups does stratified sampling.
- Both use stratified | The other firm uses only 2 of the 5 groups. So this is not stratified.
- Both use cluster | The first firm uses all 5 groups. So this is not cluster.
Q You split shops into small, medium and large, and draw 20 at random from each. What are "small, medium and large" here?
! The shops are sorted before the draw. What do you call the parts you get?
+ The strata, the groups you draw from | Strata is the word for these groups. You draw from every one of them.
- The sampling frame | The frame is the list with the shops. The sizes are the groups that you make from it.
- The sample, so all the shops that you ask | The sample is the 60 shops that you draw.
- The population | The population is all the shops together.
Q Which one is stratified sampling?
+ 50 members drawn at random from each of 4 clubs, and there are only 4 | Every group is used, and chance picks inside each one.
- 2 of 40 clubs drawn at random, and all members of these two clubs asked | Only some of the groups are used. That is cluster sampling.
- The first 50 members who walk in | You take who comes first. Chance does not draw anybody.
- Every 20th name on one long list | This is systematic sampling. No groups are made.
Q Stratified sampling is a <b>probability</b> sample. Why?
! What makes a sample a probability sample: how big it is, or how the people are picked?
+ Chance picks people inside each group | Everybody has a known chance to be picked. That is what probability sample means.
- You choose the groups yourself | You do choose the groups, but this is not the reason. The random draw is.
- It has many people | The size does not matter here. What counts is who picks the people.
- It is cheap | It is not cheap: you need lists for all groups. And the price does not decide this.
Q 5% of the guests of a hotel are families, and you need to learn about them too. What helps?
! In one draw from the full list, 100 guests bring only about 5 families. How do you get more of them?
+ Draw from families and from other guests separately | This is stratified sampling. Then you surely have enough families.
- Draw one small sample from the full list of all guests | Then you may get only one or two families, or none.
- Ask only guests who are easy to reach | You do not know if families are among them.
- Take every 10th guest | Then you still get only about 5% families.
Q Which two steps make up stratified sampling, in the right order?
+ Make groups, then draw at random from each | First the groups, then chance inside every group.
- Draw some groups at random, then ask everybody there | This is cluster sampling.
- Ask one person, then ask their friends | This is snowball sampling.
- Decide on 50 and 50, then take who comes | This is quota sampling.

@2-cluster ! Are all the groups used, or only some?
Q A country has 900 schools. You pick 20 at random and ask the pupils there. What is this?
+ Cluster sampling | Chance picks some groups (schools), and you ask people only there.
- Stratified sampling | Stratified would take pupils from <b>every</b> group. Here 880 schools are not used at all.
- Quota sampling |
- Snowball sampling |
Q A hotel chain has 60 hotels. It draws 6 hotels by chance and asks all guests in them. What is this?
+ Cluster sampling | Only some of the hotels are used, and chance picked them.
- Systematic sampling |
- Stratified sampling | Stratified would draw guests from all 60 hotels. Here only 6 are used.
- Judgement sampling |
Q What is the big plus of cluster sampling?
! Think of the way to the people. Is it easier to visit 15 shops or 200?
+ You save travel and money | You only go to a few places and not to the whole country.
- Every group is in the sample | This is the plus of stratified sampling. In cluster sampling many groups are left out.
- You do not need chance | Chance picks the groups, so you do need it.
- It has no sampling error | Every sample has some error. With few clusters it can even be bigger.
Q What is picked at random in cluster sampling?
! Think of a chain with 200 shops. What do you draw first?
+ Whole groups, like shops or streets | Then you ask the people in the groups that were picked.
- Single people from every group | This is stratified sampling.
- The questions of the survey | The questions are the same for all people.
- Nothing, you choose the groups yourself | Then it would be a judgement sample. In cluster sampling chance picks the groups.
Q A researcher picks 10 of the 98 Danish municipalities at random and asks people there. What are the municipalities?
+ Clusters | They are the groups. Chance picks some of them.
- Strata | Strata are groups that are <b>all</b> used. Here only 10 of 98 are used.
- The population | The population is all people in Denmark. The municipalities are the areas they live in.
- Quotas | A quota is a fixed number for a group, like 50 men and 50 women.
Q A chain has 40 cafés. Which plan is cluster sampling?
+ Draw 5 cafés by chance and ask everybody there | Some groups are picked at random, and you ask only there.
- Draw 10 guests by chance in each of the 40 cafés | All groups are used here. That is stratified sampling.
- Ask the guests in the café next to your home | You choose what is easy to reach. That is convenience sampling.
- Ask guests until you have 50 men and 50 women | This is quota sampling.
Q What is a <b>risk</b> of cluster sampling?
! You visit only a few places. How well can they show the whole population?
+ The few groups may be special | If you draw 3 shops and all are in rich areas, your picture is wrong.
- You must visit every group | You only visit the groups that were drawn. That is why it is cheap.
- People send you to their friends | This is snowball sampling.
- You need the names of all people first | You only need a list of the groups. That makes it easy.
Q In cluster sampling you use only <b>some</b> groups. What do you do in stratified sampling?
! In stratified sampling you want every group to be in the sample for sure.
+ Use all groups | You draw people from every single group.
- Use no groups | Then it would be a simple random sample.
- Use only the biggest group | Then all the others would be missing.
- Use the groups that you know best | This would be your own choice, and not a rule of stratified sampling.
Q A firm wants to ask people at home in a big city. It draws 30 streets by chance and rings at every door there. What is this?
+ Cluster sampling | Streets are groups. Chance picks some of them.
- Convenience sampling | It would be convenience if you took your own street. Here chance picked the streets.
- Simple random sampling | Then chance would pick single people from one list of the whole city. Here it picks whole streets.
- Quota sampling |
Q Is cluster sampling a probability sample?
! What makes a sample a probability sample? Look at how the groups are picked.
+ Yes, because chance picks the groups | You do not choose the groups yourself, and everybody has a known chance.
- No, because you do not use all groups | You do not have to use all. It is enough that chance decides which ones.
- No, because it is cheap | A cheap sample can still be random.
- Yes, because you ask very many people | The number of people does not matter. What counts is that chance picks.

@2-snowball ! Think of how the sample grows.
Q You study people with a rare illness. One patient gives you the name of the next. What is this?
+ Snowball sampling | The sample grows from person to person.
- Convenience sampling | You do not just take who is near. Each person leads you to the next one.
- Cluster sampling |
- Systematic sampling |
Q When is snowball sampling a good choice?
! You start with one person and ask for names. When do you have no better way?
+ When people are hard to find and there is no list | Somebody in the group often knows others in it.
- When you have a full customer list | Then you can draw at random, and that is much better.
- When you need a random sample | Snowball is not random. People bring their friends.
- When you want exactly 50 men and 50 women | Fixed numbers for groups are quota sampling.
Q What is the main <b>weak point</b> of snowball sampling?
! Think of your own friends. Are they a mix of all people?
+ People bring others who are like them | Friends often think alike. So the sample can be one-sided.
- You need a list of all people | You need no list. That is a plus of this method.
- Every group must be used | This is a rule of stratified sampling.
- Chance picks too many people | Chance does not pick anybody here.
Q You ask one street artist. She knows two others, and they know five more. What do you call this?
+ Snowball sampling | It starts small and grows, like a snowball that rolls.
- Stratified sampling |
- Quota sampling |
- Simple random sampling |
Q Is snowball sampling a probability sample?
! In a probability sample, chance picks. Who picks the next person here?
+ No, people pick the next person | Chance does not decide. Somebody without friends in the group can never be found.
- Yes, because you never know who comes | "You never know" is not the same as chance. People choose whom they name.
- Yes, because it grows fast | How fast it grows does not matter.
- No, because it is always too small | It can get big. The reason is that people name people they know.
Q Which group would you reach best with snowball sampling?
! For which group is there no list, but the members know each other?
+ Owners of very old racing bikes | There are few of them and there is no list. But they know each other.
- Customers of a big supermarket | They are easy to find. You can ask them at the door or use a list.
- All students at a university | The university has a list. So you can draw at random.
- People in a phone book | You have a list here, so you can draw at random.
Q "Do you know somebody else I could talk to?" In which kind of sampling do you ask this?
+ Snowball | Each person leads you to the next one.
- Stratified | There chance draws people from every group. Nobody has to name others.
- Systematic | There you take every 10th name on a list. Nobody has to name others.
- Cluster | There chance picks some groups. Nobody has to name others.
Q You study founders who left their firm after one year. Your first three founders each name two others. How does the sample grow?
! Look at who brings the new people into the sample.
+ From person to person | That is why it is called a snowball.
- By chance from a list | There is no list. The founders name the next ones.
- By groups with fixed numbers | This is quota sampling.
- It does not grow | It does: 3 founders name 6 more, so you have 9.
Q A student uses snowball sampling. What must stand in the report?
! Be honest with the reader. What can this sample not promise?
+ That the sample is not random | Then readers know that the results may not hold for the whole group.
- That the sample is random | This would be wrong. People named other people.
- That there are no limits | Every study has limits. This one has a clear one: friends bring friends.
- The names of all people | People must stay anonymous. You only explain how you found them.
Q What do snowball and convenience sampling have in common?
! Is there a random draw in one of the two?
+ Chance does not pick the people | Both are non-probability samples.
- Both use a full list | Neither of them needs a list.
- Both are the best way to speak for everybody | Both are weak for this. A random sample is better.
- In both, people name the next person | This is only true for snowball. In convenience sampling you take who is near.

@2-quota ! Who or what picks the people inside each group?
Q You need 100 people under 30 and 100 over 30. You stand in a mall and take the first ones who fit. What is this?
+ Quota sampling | You fix the numbers for each group and then take who comes first.
- Stratified sampling | The groups look the same, but in stratified sampling <b>chance</b> draws the people from a list. Here you take who comes.
- Cluster sampling |
- Snowball sampling |
Q What do quota and stratified sampling have in common?
! What is the first step in both, before anybody is asked?
+ Both use groups | For example men and women, or countries. The difference is how you pick people inside.
- Both are random inside the groups | Only stratified is random inside the groups.
- Both need a full list of names | Only stratified needs it. For quota you take who comes.
- Both use only some of the groups | Both use all the groups. Only some groups would be cluster sampling.
Q Why is quota sampling cheaper than stratified sampling?
! What do you need for a random draw that you do not need in the street?
+ You need no list to draw from | You just ask people until each group is full.
- You ask fewer groups | You use all groups in both. What you save is the list and the random draw.
- You need no survey | You need a survey in both.
- People get no numbers | This has nothing to do with the cost.
Q What is the <b>risk</b> of quota sampling?
! You stand in a mall. Whom do you never meet there?
+ You only get people who are easy to reach | The numbers per group are right, but shy or busy people are missing.
- One group can be missing fully | The quota makes sure that every group is filled.
- The groups get too big | You decide how big they are.
- You must travel to all shops of a chain | You ask where you want. That is not the problem.
Q You stop when 60 locals and 40 tourists have answered. What is the "60 and 40"?
! It is a number that you want to fill for each group. When it is full, you stop.
+ A quota | It is a fixed number for each group.
- A cluster | A cluster is a whole group that chance picks, like one shop.
- A sampling frame | A frame is a list of people. You have no list here.
- A response rate | This would be the usable answers divided by the people you asked.
Q You change a quota sample into a stratified sample. What must you add?
+ A random draw inside each group | Then chance picks the people, and not you.
- More groups | The number of groups does not make it random.
- More questions | The questions have nothing to do with how you find the people.
- People who name their friends | That would be snowball sampling.
Q A quota sample has 50% women, like the population. Is it now sure to be representative?
! Which thing did you fix with the quota? Which things did you not fix?
+ No, it may differ in other things | You only fixed one thing. The people may still be younger or richer than the rest.
- Yes, one right group is enough | The sample can be right for gender and wrong for age, income and much more.
- Yes, because chance picked the people | In a quota sample chance does not pick the people.
- No, because groups are not allowed | Groups are fine. The problem is how the people inside were picked.
Q Which one is <b>quota</b> sampling?
+ Ask in the street until you have 30 from each age group | The numbers are fixed, and you take who comes.
- Draw 30 names by computer from each age group | Chance draws here. That is stratified sampling.
- Draw 3 cities by chance and ask people there | That is cluster sampling.
- Ask your 30 best friends | That is convenience sampling. There are no groups with fixed numbers.
Q Is quota sampling a probability sample?
+ No, you take who you can get | Chance does not pick the people, although the groups have the right size.
- Yes, because the groups are the right size | The size of the groups does not make it random.
- Yes, because it is like stratified | It looks alike, but the random draw is missing.
- No, because it uses groups | Stratified also uses groups, and it is a probability sample.
Q Two students fill the same groups: 50 Danes and 50 Germans. Anna draws them from a list by computer. Ben asks people at a station. Who does what?
+ Anna stratified, Ben quota | A random draw inside the groups = stratified. Taking who comes = quota.
- Anna quota, Ben stratified | You turned it around. Anna uses chance.
- Both stratified | Ben takes people who come by. Chance does not draw them from a list.
- Both quota | Anna uses a computer to draw at random. That is not quota.

@2-bias ! Does a bigger sample change <b>who</b> you reach?
Q You ask only people at the gym how healthy the country is. You go from 100 to 1,000 people. What happens to the error?
+ It stays, gym people are special | This is bias. You get more of the same kind of people.
- It goes away, 1,000 is a lot | A lot of the wrong people is still wrong.
- It gets ten times smaller | A bigger sample only makes the chance error smaller, not the bias.
- It turns into sampling error | Sampling error comes from chance. This error always goes to the same side.
Q Only happy customers fill in your survey. What repairs this?
! Who is missing in your data? Which option brings these people in?
+ Reach the unhappy ones too | Bias comes from <b>who</b> answers. So you must change how you reach people.
- Send it to more happy customers | Then you get even more of the same.
- Use a longer scale | The scale does not bring in the people who are missing.
- Take the median and not the mean | You still have only answers from happy people.
Q Which error gets <b>smaller</b> with a bigger sample?
! Three of these come from the way you ask or from whom you ask. One is only chance.
+ Sampling error | It comes from chance, and with more people chance evens out.
- Bias from a leading question | Every person gets the same push. More people do not help.
- Bias from a wrong list | People who are not on the list are still missing.
- Bias from people who do not answer | The same kind of people still does not answer.
Q What is <b>bias</b>?
! Think of a scale that always shows 1 kg too much. How is this different from bad luck?
+ Something that pushes the result to one side again and again | It does not go away when you repeat the study in the same way.
- A small difference between samples that comes only from chance | This is sampling error.
- A person who answers too fast | This is a problem with one person. Bias pushes the whole result.
- The distance between two answers | This has to do with spread, not with bias.
Q You call people at home at 10 in the morning. Workers do not pick up. You call twice as many people. What changes?
+ Workers are still missing | You must call at another time. More calls in the morning bring the same mix.
- Now the workers are in the sample | They are still at work at 10 in the morning.
- The bias gets half as big | A bigger sample does not make bias smaller.
- You no longer need the workers | If you want to speak about everybody, you do need them.
Q A scale at the doctor shows 1 kg too much. 5 people or 500 people step on it. What is true for the average?
! Every person steps on the same wrong scale. Do the mistakes cancel out?
+ It is 1 kg too high in both cases | A steady error does not go away with more people. That is what bias means.
- It is right with 500 people | Each of the 500 gets 1 kg too much. So the average does too.
- It is right with 5 people | Each of the 5 gets 1 kg too much. So the average does too.
- It is 100 kg too high with 500 people | The average is only 1 kg too high, because each person gets 1 kg too much.
Q In 1936 a magazine sent 10 million people a survey about the US election. 2.4 million answered, and the result was very wrong. What does this show?
+ A huge sample can still be biased | The people who answered were not like all voters. The size did not help.
- 2.4 million people are too few | That is very many. The problem was who they were.
- Votes can never be asked about | You can ask. But you must ask people who are like all voters.
- People always lie about how they vote | You do not know this. The problem is who answered.
Q You add 500 answers from the same online group that you used before. Which problem is <b>not</b> solved?
+ People outside the group are still missing | Same place, same kind of people. The bias stays.
- The sample is too small | This is solved: you have 500 more answers.
- The chance error is too big in a small sample | This gets better with more answers.
- One strange person changes the average a lot | This gets better: with 500 more people, each single person counts less.
Q Your questions say "our great service". How can you remove this bias?
! The problem is in the words. Would more people, or other people, change the words?
+ Write neutral questions | The push comes from the words. So you must change the words.
- Ask three times as many people | All of them read the same words and get the same push.
- Draw the people at random | A random sample is good, but everybody still reads the push.
- Send a reminder | This brings more answers, but the words stay the same.
Q Sampling error or bias: which one can you see as "bad luck"?
! One of them changes from sample to sample. The other one always pushes the same way.
+ Sampling error | By chance your sample is a bit different. With more people this gets smaller.
- Bias | Bias is not luck. It pushes the result to the same side every time.
- Both | Only one comes from chance. Bias has a fixed reason.
- None of the two | One of them does come from chance. Think about which one gets smaller with more people.

@2-samplerror ! Sampling error comes from chance.
Q You toss a coin 10 times and get 7 heads. With 1,000 tosses you get 503. What does this show?
+ With more tosses, chance evens out | It is the same with people: a bigger sample has a smaller sampling error.
- The coin has changed | It is the same coin. Only the number of tosses is different.
- 1,000 tosses are more biased than 10 | 503 of 1,000 is very close to one half. That is what you expect.
- 10 tosses are better | 7 of 10 is far away from one half. Few tosses jump more.
Q Two random samples of 50 guests give 4.8 and 5.2 for the same hotel. Why are they different?
! It is the same hotel, and both groups got the same questions. What is not the same?
+ Sampling error | By chance there are other people in each sample. This is normal.
- A leading question | Both samples got the same questions. So this cannot explain the difference.
- Non-response bias | This would push both samples to the same side.
- A mistake in the mean | You are not told that anybody made a mistake. Two samples are never exactly alike.
Q Which sample has the <b>smallest</b> sampling error? All are random.
! Think of tossing a coin 10 times and 1,000 times. When is the share of heads closest to 50%?
+ 2,000 people | The more people you draw at random, the less chance can do.
- 20 people | With few people, one strange person changes a lot.
- 200 people | This is better than 20, but there is a bigger one.
- All the same | The size matters: a bigger random sample has a smaller error.
Q What is sampling error?
! The sample was drawn in the right way. Why is it still not exactly like the population?
+ The gap between sample and population that comes from chance | You asked only some people. By chance they are a bit different from all.
- A mistake that you made while typing the answers into the computer | This is a typing mistake. Sampling error happens also when you do everything right.
- A question that pushes people | This is a leading question. It gives bias.
- A person who did not answer | This is non-response.
Q Can you bring the sampling error to <b>zero</b>?
! The error comes from asking only a part of the people. When is it gone?
+ Only if you ask the whole population | Then there is no sample any more, and chance has nothing to pick.
- Yes, with a careful pretest | A pretest makes the questions better. It does not remove chance.
- Yes, with anonymous answers | This makes people more honest. It does not remove chance.
- Yes, with a sample of exactly 100 | There is no magic number. 100 people still have some error from chance.
Q You did everything right, and still your sample mean is a bit off. Why?
! You drew the people at random. Does a random sample look exactly like the population?
+ Chance picked the people | Every random sample is a little different from the population. That is sampling error.
- You used the wrong scale | You did everything right, so the scale was fine too.
- The population is wrong | The population is what it is. Your sample is only a part of it.
- People lied to you | This can happen, but also with honest people the sample is a bit off.
Q Your budget allows more people <b>or</b> a nicer layout. What makes the sampling error smaller?
! Sampling error depends on how many you ask. Which choice changes that?
+ More people | Chance evens out with more people.
- A nicer layout | It may help people to finish. It does not change what chance does.
- Both do the same | Only the number of people changes the sampling error.
- None of the two | More people drawn at random do make it smaller.
Q A random sample of 400 has some sampling error. What happens with 1,600?
! Does chance matter more with a few people or with many?
+ The error gets smaller | More people, less room for chance.
- The error gets bigger | It is the other way round. More people make the result more steady.
- The error stays the same | This is true for bias. Sampling error gets smaller.
- The error turns into bias | Bias has a fixed reason, like a wrong list. It does not come from size.
Q Which one is an example of sampling error?
+ By luck, your 60 people are a bit older than all customers | Next time they may be a bit younger. That is chance.
- Your list has no old people on it, so nobody can draw them | They are missing every time. That is bias.
- Your question says "our wonderful shop" | It pushes everybody in the same direction. That is bias.
- Angry customers never answer | They are missing every time. That is non-response bias.
Q Does a big <b>convenience</b> sample have a small total error?
! There are two kinds of error. Which one gets smaller with size, and which one stays?
+ Not for sure, it can still be biased | More people make the chance error smaller. But friends of friends are still not like everybody.
- Yes, big samples are always right | A big sample can be big and one-sided.
- Yes, bias goes away with size | Only the chance error gets smaller with size.
- No, big samples have more chance error | It is the other way round. Bigger samples have less chance error.

@2-double ! How many things does it ask? What if you like only one of them?
Q What is wrong with this question? "Our app is easy and safe."
+ It asks about two things | An app can be easy but not safe. Then people do not know what to click. Make two questions.
- It is too hard to understand | "Easy" and "safe" are simple words. Count the things it asks about.
- It is a vague question | The words are clear enough. The problem is the "and".
- It has a leading word | It is a sentence to agree with, and that is normal. The problem is that it has two parts.
Q Which question is <b>double-barrelled</b>?
+ "Are you happy with your pay and your boss?" | You can be happy with one and not with the other.
- "Are you happy with your pay?" | It asks about one thing only.
- "How many years have you worked here?" | It asks for one number.
- "Is your great boss a good person?" | It pushes you ("great"), so it is leading. But it asks about one person.
Q How do you repair this? "The food was warm and tasty."
! Every question should ask about one thing. How many things are in this one?
+ Make two questions out of it | One about warm, one about tasty. Then each answer is clear.
- Add "Do you agree that" at the start | The sentence still has two things in it.
- Use a longer scale | With 7 or 10 steps people still do not know which of the two things to rate.
- Ask only people who liked the food | Then you leave out the others. The question is still unclear.
Q A guest found the room clean but small. The survey says: "The room was clean and big." Why is this a problem?
+ The guest agrees with one half only | The guest cannot give one answer to two things.
- The guest was not in the room | The guest was there and has a clear view on both things.
- The guest must say how many square metres it had | The survey does not ask for a size. The problem is that one line has two things.
- The guest agrees with both | Read again: clean yes, big no.
Q Somebody answers 4 of 7 to "Delivery is fast and cheap". What do you know?
+ Not much, you do not know what the 4 is for | Maybe fast is 7 and cheap is 1. That is why you never put two things in one question.
- Delivery is fast but not cheap | Maybe. But it can also be cheap and not fast. You cannot see it.
- Delivery is a bit fast and a bit cheap | This is one possible reading. You cannot know if it is the right one.
- The person did not read the question | You cannot know this. The question itself is the problem.
Q Which little word is often a sign of a double-barrelled question?
! Think of "friendly … fast" and "clean … big". Which word joins the two things?
+ and | It often joins two things that need two questions.
- how | "How" is a good start for a question.
- you | Most survey questions have the word "you".
- last | "Last week" makes a question more exact. That is good.
Q Which one is <b>fine</b>, so not double-barrelled?
+ "The staff answered my question quickly." | It asks about one thing: how fast the answer was.
- "The staff were quick and polite." | Two things: quick and polite.
- "The shop is near my home and open late." | Two things: near and open late.
- "The price and the quality are good." | Two things: price and quality.
Q A survey asks: "Do you eat healthy food and do sport?" A person does sport but eats badly. What will the data show?
+ An answer that you cannot understand | "Yes" is wrong for the food and "no" is wrong for the sport.
- A clear no | Some people will say no and some will say yes. You cannot tell what they mean.
- A clear yes | Some people will say yes and some will say no. You cannot tell what they mean.
- A missing answer, because nobody can reply to this | Some people will skip it, but most will click something.
Q What does "double-barrelled" mean?
! Think of the question "Our staff are friendly and fast."
+ One question asks two things | Like a gun with two barrels: two shots at the same time.
- One question is asked two times | This is a repeated question. Double-barrelled is about two things in one question.
- Two people answer the same survey | This has to do with who answers, not with the question.
- A question has two possible answers | Yes or no has two answers, and this is fine.
Q Which change repairs the question? "Is the website modern and easy to use?"
+ "Is the website easy to use?" and "Does the website look modern?" | Now each question has one thing and one clear answer.
- "Is the website modern, easy to use and fast?" | Now it asks three things. This is worse.
- "Do you agree that the website is modern and easy to use?" | It still asks two things, and now it also pushes a bit.
- "How modern and easy to use is the website?" | It still asks two things at the same time.

@2-leading ! Does the question tell you what to think?
Q What is wrong with this question? "How much did you enjoy our award-winning breakfast?"
+ It pushes people to a good answer | "Award-winning" and "enjoy" already say that it was good.
- It asks two things at once | It asks only about the breakfast.
- It asks for a number | "How much" is fine. The problem is the words that praise.
- It is about food | The topic is fine. The problem is the words that praise.
Q Which question is <b>neutral</b>?
+ "How was the check-in for you?" | It does not say if the check-in was good or bad.
- "How great was the check-in for you?" | "Great" already gives the answer.
- "Was the slow check-in a problem for you?" | "Slow" already says that it was bad. A push to a bad answer is also leading.
- "You liked the check-in, didn't you?" | "Didn't you" asks people to say yes.
Q How do you repair this? "Do you agree that our kind staff helped you well?"
+ "How well did the staff help you?" | The praise ("kind") and the push ("do you agree") are gone.
- "Did our kind staff help you well?" | "Kind" still tells people what to think.
- "Do you agree that our staff was the best?" | This pushes even more.
- "Our staff helped you well, right?" | "Right?" asks people to say yes.
Q What does a leading question do to your results?
! The question pushes everybody. Is it a different push for each person, or always the same?
+ It moves them to one side | People follow the push. So the numbers look better (or worse) than the truth.
- It makes them jump up and down by chance | This is sampling error. A leading question always pushes in the same direction.
- It makes the sample bigger | The words do not change how many people you ask.
- It has no effect | Many studies show that words change answers.
Q "Most people love this phone. What do you think of it?" Why is this leading?
! Read only the first sentence. What does it do to you before you answer?
+ It tells what others think | People like to be like the others. So they give a better answer.
- It asks for an opinion | Asking for an opinion is fine. The first sentence is the problem.
- It has two sentences | Two sentences are fine if the first one does not push.
- It is about a phone | The topic is not the problem.
Q Which word makes this question leading? "How often do you use our <b>helpful</b> new hotline each month?"
! Take out one word at a time. Which word praises the hotline?
+ helpful | It already says that the hotline is good.
- often | "How often … each month" asks for a number. It does not push.
- hotline | This is only the name of the thing.
- month | This makes the question more exact.
Q A question says: "Do you also find the dirty trains terrible?" In which direction does it push?
! Look at the words "dirty" and "terrible". What does the writer want to hear?
+ To a bad answer | "Dirty" and "terrible" tell people that the trains are bad. A push down is also leading.
- To a good answer | The words "dirty" and "terrible" are not positive.
- It does not push | "Do you also" and "terrible" push strongly.
- To the middle | The words are strong, so people move to one end and not to the middle.
Q Can more people in the sample repair a leading question?
! Imagine 1,000 more people open the survey. What do they see?
+ No, everybody reads the same push | You must change the words. The size of the sample does not help.
- Yes, with 1,000 people it evens out | Only chance evens out. This push is the same for all people.
- Yes, if they are drawn at random | Also people who are drawn at random read the push.
- No, but a smaller sample can | The size does not matter. The words do.
Q Which one is leading?
+ "Why is our bank better than others?" | It says that the bank <b>is</b> better. People can only explain why.
- "Which bank do you use most?" | It asks for a fact and does not praise a bank.
- "How safe do you feel when you pay with your phone?" | It asks for a feeling and does not say what is right.
- "How long have you been with your bank?" | It asks for a number of years.
Q You want to know if people like a new taste. Which question is best?
+ "How do you find the taste?" from very bad to very good | People can go in both directions, and no word praises the taste.
- "How delicious is the taste?" from good to perfect | "Delicious" praises it, and there is no way to say that it is bad.
- "Don't you think the taste is good?" from yes to very much | It asks people to say yes, and there is no "no".
- "Everybody likes the taste. Do you?" yes or no | It tells what others think. That pushes people to say yes.

@2-pretest ! What can you still change at this point?
Q What is a pretest?
! "Pre" means before. Before what?
+ A few people try the survey before you send it out | They show you which questions are hard to understand.
- A first test of your hypotheses with all the answers | This comes at the end. A pretest comes before you send the survey.
- A check of the answers that came late | This is a check for non-response bias, after the survey.
- A translation that goes back to English | This is back-translation. A pretest is done with real people who answer.
Q In your pretest, 6 of 8 people ask what "after-sales service" means. What do you do?
+ Use easier words in the question | The pretest did its job. You found an unclear question in time.
- Send it out, 2 of 8 understood it | Most people would not understand it, and their answers would be useless.
- Take those 6 people out | They are not the problem. Your customers will not understand it either.
- Report it as a result | This is not a result about your customers. It is a hint to repair the question.
Q When do you do the pretest?
! You need finished questions for it, and you must still be able to change them.
+ After the questions are written and before you send them out | Then you have something to test, and you can still change it.
- Before you write the questions | Then there is nothing to test yet.
- After you have all the answers | Then it is too late to change a question.
- At the same time as the full survey, with the same people | Then people already get the questions with mistakes.
Q Which problem can a pretest find?
! What can you see when only a few people fill in the survey?
+ The survey takes 40 minutes | You see that people get tired, and you can make it shorter.
- The p-value is above 0.05 | A pretest has too few people for this. You see it only at the end.
- The hypothesis is wrong | You need the full data to test a hypothesis.
- The population is too big | The size of the population has nothing to do with your questions.
Q Who should take part in a pretest?
! You want to know if people will understand the survey. Who can show you that?
+ A few people who are like your real customers | They read the questions in the same way as the people you will ask later.
- Only the people who wrote the survey | They know what they mean. So they do not see what is unclear.
- All your customers | This is the real survey. For the pretest a few people are enough.
- Nobody, you read it yourself two or three times | You do not see your own unclear words.
Q You skip the pretest. After 500 answers you see that one question was unclear. What now?
+ You cannot repair these answers | The people have already answered. A pretest would have shown it in time.
- You change the question and keep the answers | The old answers belong to the old question. You cannot mix them.
- You guess what people wanted to say | This is inventing data. It is never allowed.
- You raise the sample to 1,000 | 500 more people would not understand it either.
Q The survey runs in Danish and Spanish. In which language do you pretest?
! A mistake can sit in every version that people will read.
+ In both | Each text can have its own unclear words.
- Only in Danish | Then nobody tests the Spanish text, and mistakes in it stay hidden.
- Only in English | Your customers will not see the English text.
- In none, a translation is enough | Also a right translation can be hard to understand.
Q What do you normally do with the <b>answers</b> from the pretest?
! After the pretest you change the questions. Do both groups then answer the same survey?
+ You do not mix them with the real results | The survey may change after the pretest. So the answers do not fit together.
- You report them as your main result | A few people cannot stand for all customers.
- You use them to test your hypotheses | There are far too few of them.
- You send them to the customers | There is no reason for this. You use them to repair the survey.
Q Which question is best to ask people in a pretest?
! You want to test the question, not the person and not the firm.
+ "What do you think this question means?" | If people tell you something else than you meant, the question is unclear.
- "Do you like our firm?" | This does not tell you if the questions are clear.
- "Can you bring ten friends who also answer?" | This would be snowball sampling. A pretest needs only a few people.
- "Is our hypothesis right?" | People cannot tell you this. You test it with data.
Q A friend says: "A pretest costs a week. Leave it out." What is the best answer?
! Compare one week with what happens if 500 people read an unclear question.
+ A mistake in the survey costs much more | After you send it, you cannot take the questions back.
- You are right, a pretest has no use | It has a big use: you find unclear questions in time.
- A pretest gives us 20 more answers | You do not do it to get more answers.
- A pretest makes the results significant | It makes the questions better. It does not decide what comes out.

@2-cmb ! The same person, the same method, the same time.
Q A worker rates the boss and also his own work, in one survey, on one day. Both are high. What can be behind it?
+ Common method bias | Maybe the worker was just in a good mood. The same person, the same survey, the same day.
- Sampling error | This is chance in who you ask. Here the problem is that one person answers both things.
- Non-response bias |
- A leading question | You are not told that the words push. The problem is that both come from the same person.
Q What does common method bias <b>most often</b> do to the link between two things?
! A person in a good mood clicks high numbers everywhere. What happens to the link between two of these answers?
+ It makes it look stronger than it is | The answers go together partly because of the method, not because of the things. (Sometimes a link can also look weaker, but this is not the usual case.)
- It makes it always zero | It normally adds something to the link. It does not remove it.
- It turns a plus into a minus in most studies | A shared mood pushes both answers in the same direction. So the link looks stronger.
- It has no effect on it | It does have an effect. A shared mood or habit goes into both answers, so the link changes.
Q Which plan has the <b>biggest</b> risk of common method bias?
+ One survey with all questions on a 1 to 7 scale | Same person, same time, same kind of scale.
- Trust from a survey, sales from the cash desk | Two different sources. They do not share the method.
- Boss rates the worker, worker rates the boss | Two different people answer. That lowers the risk.
- Survey in May, orders counted in August | Two times and two sources. That lowers the risk.
Q A person is in a very good mood and clicks high numbers everywhere. What happens to trust and loyalty in your data?
! Both numbers go up for the same person, for the same reason. What will the program see?
+ They seem to be linked | Both are high because of the mood, not because trust makes loyal.
- They seem to have no link | The mood lifts both numbers. So they go up together.
- Only trust goes up | The mood changes all the answers, not only one.
- The answers are missing | The person did answer everything.
Q "Everything in my study comes from one survey." Which problem should you name in the report?
+ Common method bias | One person gave all the answers in the same way. Say it openly as a limit.
- Cluster sampling | This is a way to pick people. It is not a problem of one survey.
- A too high response rate | A high response rate is good.
- Secondary data | You collected the data yourself, so it is primary.
Q What is the "method" in "common method bias"?
! The bias comes from how you get the answers, not from whom you ask.
+ The way you measure, for example one survey | All answers share it. This alone can make them go together.
- The way you pick the people | This is sampling. Here it is about how you measure.
- The test you do in the program at the end | The bias is already in the answers, before you test anything.
- The way you write the report | The bias is already in the answers, long before the report.
Q Why does asking <b>more people</b> not remove common method bias?
+ Each person still answers everything in the same way | The problem is inside every single survey, so more surveys do not help.
- More people means more chance error | More people means less chance error. But this is not chance.
- More people always give shorter answers to each question | The number of people does not change the answers of each one.
- It does remove it | It does not. Every new person has the same problem.
Q Which one is <b>common method bias</b> and not another problem?
+ A tired person gives low marks to everything | The mood of one person goes into all the answers.
- Old customers are not on the list you draw from | They are missing in the sampling frame. This is another bias.
- Angry customers do not reply | This is non-response bias.
- By luck you asked more women | This is sampling error.
Q You measure stress and sleep in one survey and find a very strong link. What should you ask yourself?
! The same person gave both answers on the same day. What else could make them go together?
+ Is a part of it only the shared survey? | People who feel bad today rate both things badly. So the real link may be weaker.
- Is the sample a cluster sample? | How you picked people is another question. Here all answers come from one survey.
- Should I leave out sleep? | You need it, it is a part of your question. You should think about the method.
- Is strong always true? | No. A strong link can partly come from the method.
Q Which two things together make common method bias likely?
! When can the same mood or habit get into all the answers?
+ Same person and same time | Then mood and habit go into all the answers.
- Different people and different times | This makes it less likely.
- A small sample and a short survey | These are other problems. What counts is that one person answers everything.
- A random sample and a pretest | These are good things. They do not make this bias more likely.

@2-cmbfix ! The problem is that everything comes from the same place.
Q You study if training makes sales people better. How do you measure "better" with the least common method bias?
+ Use their real sales numbers | Training comes from the survey, and the sales from the system. Two sources.
- Ask them how good they are | Then the same person rates both things. This is the problem.
- Ask them two times on the same day | It is still the same person on the same day.
- Ask more sales people the same way | Every new person has the same problem.
Q Which one is a second <b>source</b> for customer loyalty?
+ The orders in the shop system | They do not come from the person's own answers.
- A second loyalty question in the survey | It is still the same person in the same survey.
- The same question in other words | It is still the same person in the same survey.
- A bigger scale from 1 to 10 | The scale changes, but the source is the same.
Q You cannot get another source. What still helps <b>a bit</b>?
! You still have only one survey. What makes people answer more honestly in it?
+ Promise that answers are anonymous | People are more honest and do not try to look good.
- Ask for the name first | Then people give nice answers. This makes it worse.
- Put the same scale on every question | Then people repeat their last answer. Different scales help more.
- Tell people your hypothesis | Then they answer so that it fits. This makes it worse.
Q Why does it help to <b>mix</b> the order of the questions?
! What do people do when ten similar questions stand in a row?
+ People think again and do not just repeat their last answer | It breaks the habit of clicking the same number.
- People finish the whole survey faster and with fewer mistakes | It does not make the survey shorter.
- People cannot see the questions | They see all of them, just in another order.
- The sample becomes random | The order of the questions does not change who you ask.
Q Trust comes from the customer, and service quality is rated by a test buyer. Why is this good?
+ Two different people give the answers | So one mood cannot push both numbers.
- A test buyer is always right | A test buyer can be wrong too. It is good because there are two sources.
- You need fewer customers | You still need many. It is good because there are two sources.
- The survey gets longer | The survey even gets shorter. It is good because there are two sources.
Q You ask about trust in March and count the visits until June. What do you lower with this?
+ Common method bias | The two numbers come from different times and different sources.
- The size of the sample | You ask as many people as before.
- The response rate | You do not make it lower on purpose, and this would not help.
- The need for a theory | You still need a theory that explains the link.
Q Why do <b>names</b> on a survey make common method bias worse?
! Would you write a bad mark for your boss with your name on it?
+ People want to look good | They give nice answers everywhere, and these nice answers go together.
- People forget their answers | A name does not change what people remember.
- Names are not numbers | You do not calculate with the names. The problem is what people answer.
- Names make the survey longer | One more line is no problem. The problem is what people answer.
Q Four students want to lower common method bias. Who has the best plan?
+ Ida: "Satisfaction from the survey, returns from the shop system" | She uses two sources.
- Bo: "The same survey, but 600 people and not 300" | More people with the same method have the same bias.
- Mia: "The same survey, but in nicer colours" | Colours do not change the method.
- Per: "All loyalty questions right after the trust questions" | Then people see the link and try to give answers that match.
Q What do anonymous answers, mixed order and other scale types have in common?
! Do these tricks change who gives the answers?
+ They help a bit, but one person still answers everything | The best help is another source for the outcome.
- They remove the bias fully, so you never have to check it | They only make it smaller. All answers still come from one person.
- They make the bias bigger | They make it smaller, but they do not remove it.
- They only work with interviews | They are made for surveys.
Q A hotel wants to know if friendly staff bring guests back. What is the best measure of "coming back"?
+ New bookings in the hotel system | They are real, and they do not come from the same survey.
- "Will you come back?" in the same survey | The mood of the day goes into both answers.
- "Do your friends come back?" in the same survey | The same guest answers again, and also does not know it exactly.
- The number of stars the guest gives | This is again an answer in the same survey.

@2-nonresp ! Which people are most like those who never answer?
Q 1,000 guests got the survey and 200 answered. Which question do you ask to check for <b>non-response bias</b>?
! The other questions are useful too, but only one is about the people who said nothing.
+ Are the 800 different from the 200? | If only happy guests answer, your result is too good. This is non-response bias.
- Are 200 answers enough for a small sampling error? | This is about chance and the size of the sample, not about the people who stayed silent.
- Did the list have all the guests on it? | This is about the sampling frame. Non-response is about people who got the survey and did not answer.
- Did the 200 understand all the questions? | You find this out with a pretest. It is about those who answered, not about the silent ones.
Q What is <b>non-response bias</b>?
! The problem starts when the silent people are not like the others.
+ People who do not answer are different from those who do | Then your answers do not show the whole group.
- People answer with "I do not know" | They did answer. The problem is the people who send nothing back.
- People who answer give the same number for every question | This is called straight-lining.
- People get the survey two times | This is a mistake in sending. It is not about who stays silent.
Q Why are <b>late</b> answers useful in this check?
+ Late people almost did not answer | So they are probably a bit like the ones who never answer.
- Late people think longer | Maybe, but this is not the idea. They needed a reminder.
- Late people are always angry | You do not know this. That is what you want to check.
- Late people gave wrong answers | Late answers are as good as early ones.
Q Early answers: mean 5.6. Late answers: mean 4.1. What does this tell you?
+ People who never answered may be less happy | Late people are less happy. The silent ones are probably like them. So your result may be too good.
- There is no problem | The two groups are clearly different. That is a warning.
- Late people made mistakes when they answered | They only answered later. Their answers count too.
- The scale is broken | The same scale was used for both. The people are different.
Q Early and late answers look the <b>same</b>. What can you say?
! Late people are only a bit like those who never answer. How sure can you be?
+ It is a good sign, but no proof | You still have no answer from the silent ones. But there is no sign of a problem.
- Non-response bias is proven | It is the other way round. You see no sign of it.
- Everybody has answered | Some people never answered. You only compared early and late.
- You may delete the late ones | There is no reason for this. You would lose good answers.
Q What can you do to make non-response bias <b>smaller</b>?
! You want answers from more of the silent people. What brings them in?
+ Send a friendly reminder | Then more of the silent people answer, and your picture gets more complete.
- Ask only people who always answer | Then you leave out the silent ones on purpose.
- Make the survey longer | Then even fewer people answer.
- Stop after the first ten answers | Then nearly everybody is missing.
Q An airline asks about its service. Mostly very angry and very happy passengers answer. Who is missing?
! Think of a passenger who had a normal flight. Does this person write to the airline?
+ The people in the middle | They do not care enough to answer. So the result shows only the two ends.
- The people with the strongest feelings | They are the ones who did answer.
- The people who were angry about a delay | Angry passengers are among those who answer. Look for the ones without a strong feeling.
- Nobody | The normal passengers without a strong feeling are missing.
Q Your response rate is 90%. What does this mean for non-response bias?
! How many people are silent here? Can they change the result much?
+ The risk is small, few people are missing | Only 10% stayed silent. They cannot change the picture much.
- The risk is big, 90% is too much | A high response rate is good.
- The bias is exactly 10%, the share of silent people | 10% is the share of silent people. You do not know how different they are.
- You must do the survey again | There is no reason for this. 90% is very good.
Q You know the age of all people on your list. How can this help you?
! You know something about everybody, also about the silent ones. What can you compare?
+ Compare the age of those who answered with the full list | If the ones who answered are much younger, you know who is missing.
- Delete everybody over 60 | Then you make the problem worse.
- Ask only people of the same age, so that everybody is alike | Then you no longer have a picture of all people.
- Take the average age as a result | One average tells you nothing about who is missing.
Q Which survey has a problem with non-response bias?
! In which survey does the topic itself stop some people from answering?
+ A survey on stress, and the most stressed have no time to answer | The people you need most are missing. So stress looks lower than it is.
- A survey at a small firm where all of the 50 workers answer | Nobody is missing here.
- A survey with an unclear question | This is a problem with the question, not with who answers.
- A survey with two languages | This needs a good translation. It does not mean that people are missing.

@2-types
* #easy You wait at the exit and ask people who look friendly | 1 | You choose who is easy to talk to. That is convenience sampling. | In a probability sample, chance picks the people. Here you pick the friendly ones yourself.
* #hat You write all 300 names on paper, mix them and pull out 50 | 0 | Simple random sampling. Every name has the same chance. | "Not probability" would mean that you choose. Here you pull the names without looking.
* Each doctor you talk to gives you the name of another doctor | 1 | Snowball sampling. People lead you to the next person. | In a probability sample, chance picks the people. Here people name others whom they know.
* #cluster A computer picks 12 of 90 shops, and you ask everybody there | 0 | Cluster sampling. Chance picks the groups. | You do not choose the shops yourself. The computer does it by chance.
* #easy You put a link in a group on social media | 1 | Convenience sampling. Only people who see it and want to answer are in the sample. | In a probability sample, everybody has a known chance. Here people outside the group have none.
* #strat You draw 40 members at random from every age group | 0 | Stratified sampling. Chance picks the people in every group. | The groups are fixed, but the people are not. The words "at random" tell you that chance picks them.
* #quota You take the first 30 guests under 25 and the first 30 over 25 | 1 | Quota sampling. The numbers are fixed, and you take who comes first. | Fixed numbers do not make it random. You take who comes first.
* #judge The boss tells you which ten customers to ask | 1 | Judgement sampling. The boss decides, not chance. | In a probability sample, chance picks the people. Here one person chooses them.
* #hat From a list with 2,000 firms, a computer draws 150 | 0 | Simple random sampling. Chance decides. | Nobody chooses the firms by hand. The computer draws them from the full list.
* #every You start at a random house and ring at every 5th door | 0 | Systematic sampling with a random start. | You do not choose the houses by how they look. The rule "every 5th" does it.

@2-fix
* "Is the shop clean and easy to find?" | 0 | Two things in one question: clean, and easy to find. Make two questions out of it. | A leading question pushes you to one answer. This one is open. Look at the word "and". | The words are clear enough. The problem is that you may want to say yes to one part and no to the other.
* "How much do you love our new menu?" | 1 | The word "love" already says that people like it. | It asks about one thing only: the menu. Look at the word "love". | A vague word is unclear. "Love" is very clear, and it pushes you.
* "Do you live near a shop?" | 2 | What is "near"? For one person it is 200 metres, for another 10 km. Ask for the distance. | It asks about one thing only: how far away the shop is. | It does not say which answer is good. The problem is the word "near".
* "Were the pilot and the cabin crew friendly?" | 0 | Two things in one question: the pilot, and the crew. Make two questions out of it. | It does not push you to one answer. The problem is that you rate two kinds of people at once. | "Friendly" is clear enough here. What do you answer if only the crew was friendly?
* "Everybody says our bank is the safest. Do you agree?" | 1 | It tells you what everybody thinks, so you want to say yes. | It asks about one thing only: how safe the bank is. | The words are clear. The first sentence gives you the answer before you can think.
* "Do you travel a lot?" | 2 | "A lot" means different things to different people. Ask how many trips a year. | It asks about one thing only: how much you travel. | It does not push you. You can easily say yes or no.
* "Is your phone fast and light?" | 0 | Two things in one question: fast, and light. Make two questions out of it. | It does not praise the phone. Look at the word "and". | "Fast" and "light" are clear enough. What do you answer if the phone is fast but heavy?
* "Good parents buy our green bag. Will you buy it?" | 1 | Nobody wants to say that they are a bad parent. This pushes people to say yes. | It asks about one thing only: if you will buy the bag. | The words are clear. The problem is that "no" makes you look bad.
* "Do you have a big family?" | 2 | What is "big"? Ask how many people live in the home. | It asks about one thing only: the size of the family. | It does not say which answer is good. The problem is the word "big".
* "Did you exercise regularly last year?" | 2 | "Regularly" can be every day or once a month. Ask how many times a week. | It asks about one thing only: how much you exercise. | It does not push you much. The problem is that "regularly" is unclear.

@2-scale ! Count the good and the bad answers.
Q You ask: "How happy are you with our shop?" Which scale treats both sides the same?
+ very unhappy, unhappy, neutral, happy, very happy | Both sides have two answers, with a neutral one in the middle.
- unhappy, neutral, happy, very happy | There are two happy answers, but only one unhappy answer.
- very unhappy, unhappy, quite unhappy, happy | There are three unhappy answers, but only one happy answer.
- neutral, a bit happy, happy, very happy, delighted | There is no unhappy answer at all.
Q Your survey is for adults from 18 on. Which age groups are written in the right way?
! Take a person of 18, of 30, of 40 and of 70. Does each one find exactly one group?
+ 18 to 29, 30 to 39, 40 or older | Every adult age fits into exactly one group.
- 18 to 30, 30 to 40, 40 or older | A person of 30 fits into two groups. So does a person of 40.
- 18 to 29, 31 to 39, 40 or older | A person of 30 fits into no group.
- 20 to 29, 30 to 39, 40 to 49 | People of 18 and 19 have no group, and people from 50 on have none.
Q Your scale has the answers: never, sometimes, often, very often, always. What is the problem?
! Count the answers for "little" and the answers for "much".
+ It has more answers for "much" than for "little" | "Often", "very often" and "always" stand on one side, only "never" on the other. Add "rarely".
- It must have a number for every single answer | Numbers can help, but words alone are fine too.
- It needs the answer "yes" and the answer "no" too | Yes and no fit another kind of question. Here you ask how often.
- A scale may never have more than four answers | Five answers are normal. Many surveys use 5 or 7.
Q What does a middle answer like "neutral" do?
! Think of a person who has no opinion. What can this person tick without a middle answer?
+ People without a clear opinion can say so | Without it they must choose a side.
- It makes the answers of all people more honest | It helps only people without a clear opinion.
- It turns the answers into a normal distribution | The scale does not decide the shape of the data.
- It makes sure that nobody skips the question | People can still skip a question.
Q A scale has 4 answers and no middle: disagree strongly, disagree, agree, agree strongly. Is it balanced?
! Balanced means the same number of answers on both sides.
+ Yes, both sides have two answers | Balanced means the same number of steps on both sides. A middle is not needed for this.
- No, a balanced scale must have a middle answer | A middle is a choice you make. Without it, people must pick a side.
- No, it needs at least seven answers for this | The number of answers does not make a scale balanced.
- Yes, because all of the four answers are positive | Two of them are negative: disagree and disagree strongly.
Q You want to treat the answers of a scale as numbers with equal steps. Which labels help most?
! When do the steps look the same on the left and on the right?
+ Both sides use the same words, like "agree" and "disagree" | Then the steps look the same on both sides.
- Every answer uses a completely different word, to keep people awake | Then nobody knows if the steps are equal.
- The good side has more answers than the bad side | Then the scale is not balanced and the steps are not equal.
- Only the first answer has a label, and no other one | Then people do not know what the other end means.
Q One question runs from "very bad" to "very good", the next one from "very good" to "very bad". No text tells people about it. What can happen?
! People answer fast. Do they read the labels of every question again?
+ People do not see it and tick the wrong end | Many people read only the labels of the first question with care.
- The scale of the first question is no longer balanced | Each scale is still balanced. The problem is the change between them.
- The answers can no longer be missing | People can still skip a question.
- The sample gets bigger than you have planned | The scale does not change the number of people.
Q "How much do you spend in our shop in a month, in whole euros?" Which answers are right?
! Try a person who spends 0 €, one with 50 € and one with 200 €. Does each one find exactly one group?
+ 0 to 49 €, 50 to 99 €, 100 € or more | Every amount in whole euros has exactly one place.
- 0 to 50 €, 50 to 100 €, 100 € or more | 50 € fits into two groups. So does 100 €.
- 1 to 49 €, 50 to 99 €, 100 € or more | A person who spends nothing has no place.
- 0 to 49 €, 50 to 99 €, 100 to 149 € | A person who spends 150 € or more has no place.
Q Your question has the answers: good, very good, excellent. Nearly all people say "good". What does this tell you?
! What could a person tick who does not like the shop?
+ Little, because there was no bad answer | "Good" was the lowest answer they could give.
- The shop is good, because most people say so | They had no way to say that it is bad.
- The sample was too small for this question | More people do not repair a one-sided scale.
- The people did not read the question at all | You cannot see this here. The scale is the problem.
Q How do you repair the scale "bad, okay, good, very good" with one more answer?
! Which side has fewer answers now?
+ Add "very bad" at the start | Now both sides have two answers, with "okay" in the middle.
- Add "excellent" at the end | Then the good side is even longer.
- Add "quite good" before "good" | Then the good side has three answers.
- Add "neutral" next to "okay" | Both mean about the same, and the bad side still has only one answer.
`;
