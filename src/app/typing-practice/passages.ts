// Typing drills use plain passages; IELTS items carry a question and a full sample answer.
export const sections = [
  { title: "Typing drills", levels: ["Beginner", "Intermediate", "Expert"] },
  {
    title: "Writing Task 2",
    levels: ["Agree or disagree", "Advantages and disadvantages", "Problem and solution", "Discuss both views", "Two-part question"],
  },
  { title: "Speaking", levels: ["Part 2 cue card"] },
];

export const drillLevels = sections[0].levels;

export type Passage = {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  content: string;
  question?: string;
};

export const passages: Passage[] = [
  {
    id: 1,
    title: "Technology in Classrooms",
    content: "The integration of technology into education has revolutionized the way students learn and teachers instruct. Digital tools provide access to a vast array of resources, enabling personalized learning experiences. However, it also presents challenges such as the digital divide and the need for digital literacy. As we move forward, it is crucial to balance technological advancements with traditional pedagogical values to ensure inclusive and effective education for all students globally. Learning environments are becoming more interactive than ever before.",
    category: "Education",
    difficulty: "Intermediate",
  },
  {
    id: 2,
    title: "Nature Conservation",
    content: "Environmental protection is a global priority that demands immediate collective action. Human activities have stressed natural ecosystems beyond their limits, leading to unprecedented biodiversity loss and climate instability. Transitioning to sustainable energy and protecting endangered habitats are no longer optional but essential for our survival. Every community must participate in reforestation and waste reduction to ensure a habitable planet for future generations. Sustainability is the only path forward for humanity.",
    category: "Environment",
    difficulty: "Expert",
  },
  {
    id: 3,
    title: "The Urban Pulse",
    content: "Modern cities are vibrant hubs of culture and commerce. They offer endless opportunities for career growth and social interaction. However, the rapid pace of urban life can be overwhelming. Finding a balance between the hustle of the city and moments of quiet reflection is key to maintaining mental well-being in a fast-moving world. The architecture of modern metropolises reflects our shared ambitions.",
    category: "General",
    difficulty: "Beginner",
  },
  {
    id: 4,
    title: "Healthy Lifestyle",
    content: "Maintaining a healthy lifestyle involves a balanced diet and regular physical activity. It is not just about physical health but also mental clarity. Consistent habits lead to long-term improvements in quality of life. Eating nutritious food and staying active are fundamental pillars of well-being. Wellness is a lifelong journey of self-care and mindfulness.",
    category: "Health",
    difficulty: "Beginner",
  },
  {
    id: 5,
    title: "Space Exploration",
    content: "The final frontier offers boundless mysteries and potential for human discovery. As we look toward Mars and beyond, we must develop technologies that can sustain life in harsh lunar and Martian environments. This endeavor requires international cooperation on a scale never seen before, pushing the boundaries of what is possible for our species. Our curiosity drives us to reach for the stars.",
    category: "Science",
    difficulty: "Expert",
  },
  {
    id: 6,
    title: "Free University Education",
    question: "Some people believe that university education should be free for everyone. Others think that students should pay for their own studies. Discuss both views and give your own opinion.",
    content: "Whether university education should be free is a question that divides many people. While some argue that the state should cover all tuition costs, others believe that students themselves should pay. In my opinion, higher education should be free, although with certain conditions.\nThose who support paying for university point out that graduates usually earn higher salaries than people without degrees. Since students benefit personally, it seems fair that they contribute to the cost. In addition, when students pay fees, they may take their studies more seriously and choose courses that lead to employment. Free education, on the other hand, places a heavy burden on taxpayers, many of whom never attended university. Charging fees also allows universities to spend more on modern facilities and research.\nHowever, there are strong arguments for free tuition. Firstly, high fees prevent talented young people from poor families from entering university, which wastes their potential and increases inequality. Secondly, society as a whole gains from a well-educated population, because doctors, engineers and teachers serve everyone, not only themselves. For example, countries such as Germany and Finland offer free university education and still have strong, competitive economies.\nIn conclusion, although paying for university can encourage responsibility and reduce public spending, I believe that free higher education brings greater long-term benefits. Governments should fund tuition for all capable students, but they could require graduates to work in the country for several years in return. This would ensure that public money is invested wisely while keeping university open to everyone.",
    category: "Education",
    difficulty: "Discuss both views",
  },
  {
    id: 7,
    title: "Private Cars in Cities",
    question: "In many cities, the number of private cars is increasing rapidly. What problems does this cause, and what measures could be taken to solve them?",
    content: "In many cities around the world, the number of private cars on the roads is rising quickly. This trend creates serious problems for both people and the environment, but there are several practical measures that governments could take to reduce its impact.\nThe most obvious problem is traffic congestion. As more people drive to work, roads become crowded during rush hours, and journeys that should take twenty minutes can take more than an hour. This wastes time and reduces productivity. A second problem is air pollution. Exhaust fumes from cars contain harmful gases that contribute to breathing problems such as asthma, especially among children and elderly people. Finally, cars produce large amounts of carbon dioxide, which is a major cause of climate change.\nTo tackle these issues, governments should first invest in fast, cheap and reliable public transport. If buses and trains are comfortable and run frequently, many drivers will choose to leave their cars at home. Secondly, cities could introduce congestion charges, as London has done, so that driving into the centre during busy periods becomes expensive. The money collected could then be spent on improving public transport. Furthermore, building safe cycle lanes and wider pavements would encourage people to walk or cycle for short journeys.\nIn conclusion, the growing number of private cars leads to congestion, pollution and environmental damage. However, by improving public transport, charging drivers to enter busy areas and making cycling safer, governments can reduce car use and create cleaner, quieter and healthier cities for everyone.",
    category: "Transport",
    difficulty: "Problem and solution",
  },
  {
    id: 8,
    title: "Languages at Primary School",
    question: "Some people think that children should start learning a foreign language at primary school rather than secondary school. Do the advantages of this outweigh the disadvantages?",
    content: "In many countries, children begin learning a foreign language only when they reach secondary school. Some people argue that this should start much earlier, at primary school. Although there are some drawbacks to this approach, I believe that the advantages are far greater.\nThe main disadvantage is that young children are already learning many basic skills, such as reading, writing and mathematics in their own language. Adding a second language may put extra pressure on them and could slow their progress in other subjects. Another concern is the shortage of qualified teachers. Many primary schools do not have staff who can speak a foreign language well, so lessons might be poorly taught.\nNevertheless, the benefits of early language learning are significant. Research shows that young children can copy new sounds more easily than teenagers, so they are more likely to develop accurate pronunciation. Children are also less afraid of making mistakes, which makes them more willing to speak. In addition, learning a language from an early age helps children understand other cultures and become more open-minded. For instance, a child who learns English at the age of seven will have many more years of practice before university or work.\nIn conclusion, while teaching a foreign language at primary school may increase pressure on pupils and requires trained teachers, these problems can be solved with good planning and investment. The advantages of better pronunciation, greater confidence and cultural awareness clearly outweigh the disadvantages, so I believe children should start learning a foreign language as early as possible.",
    category: "Education",
    difficulty: "Advantages and disadvantages",
  },
  {
    id: 9,
    title: "Working from Home",
    category: "Work",
    difficulty: "Agree or disagree",
    question: "Some people believe that working from home is better for employees than working in an office. To what extent do you agree or disagree?",
    content: "Since the pandemic, millions of employees have started working from home at least part of the week. Some people claim that this arrangement is better for workers than going to an office every day. I partly agree with this view, because although home working offers clear benefits, it also has drawbacks that should not be ignored.\nOn the one hand, working from home saves employees a great deal of time and money. Instead of spending an hour or more commuting in crowded trains or heavy traffic, they can start work immediately and use the extra time for rest, exercise or family. In addition, many people find that they can concentrate better at home, away from the noise and interruptions of an open-plan office. For parents in particular, a flexible schedule makes it much easier to balance work with childcare.\nOn the other hand, home working can be lonely and isolating. Employees miss the informal conversations with colleagues that build friendships and help them solve problems quickly. Young workers may also find it harder to learn from experienced staff when they only meet them on video calls. Furthermore, when the office is at home, it becomes difficult to switch off, and many people end up working longer hours than before.\nIn conclusion, I agree that working from home benefits employees in terms of time, money and flexibility, but I do not believe it is better in every respect. In my view, a hybrid model, in which staff spend two or three days in the office and the rest at home, offers the best balance for most workers.",
  },
  {
    id: 10,
    title: "Public Services or the Arts",
    category: "Government",
    difficulty: "Agree or disagree",
    question: "Governments should spend money on public services such as health and education rather than on the arts. To what extent do you agree or disagree?",
    content: "Governments have limited budgets and must decide carefully how to spend public money. Some people argue that funding should go to essential services like hospitals and schools instead of the arts. While I agree that public services must come first, I do not think that the arts should receive nothing at all.\nThere are strong reasons to prioritise health and education. These services meet basic human needs, and without them, people cannot live healthy or productive lives. When hospitals are short of doctors or schools lack teachers, the whole of society suffers. Spending money on a new theatre or sculpture while patients wait months for an operation would understandably make many taxpayers angry. Therefore, it is reasonable for governments to make sure that these services are well funded before they consider anything else.\nHowever, the arts also bring important benefits that are easy to overlook. Museums, galleries and festivals attract tourists, who spend money in hotels, restaurants and shops and create jobs for local people. Cultural activities also improve mental health and help communities feel connected, which may even reduce pressure on health services in the long term. Moreover, many artists could not survive without some public support, and a country that loses its music, theatre and literature loses part of its identity.\nIn conclusion, I agree that health and education should be the main priority for government spending. Nevertheless, I believe a small but steady share of the budget should still support the arts, because they make a valuable economic and social contribution that benefits everyone.",
  },
  {
    id: 11,
    title: "Individuals and the Environment",
    category: "Environment",
    difficulty: "Agree or disagree",
    question: "Some people say that individuals can do very little to improve the environment, and only governments and large companies can make a real difference. To what extent do you agree or disagree?",
    content: "Environmental problems such as climate change and plastic pollution are now among the most serious challenges facing the world. Some people believe that ordinary citizens are powerless to solve them and that only governments and big companies can bring real change. I disagree with this view, because individual actions, when combined, have a significant effect.\nIt is true that governments and corporations have far more power than any single person. Governments can pass laws to reduce carbon emissions, invest in renewable energy and ban harmful products. Large companies control factories, transport networks and supply chains, so a decision made by one firm can affect millions of tonnes of waste. Compared with this, one person recycling a plastic bottle may seem almost meaningless.\nHowever, individuals are not as powerless as they seem. Firstly, the choices of consumers shape what companies produce. When many people refused to buy single-use plastic bags, supermarkets in several countries stopped offering them. Secondly, small daily habits add up. If millions of people walk or cycle for short journeys, eat less meat and save electricity at home, the total reduction in emissions is substantial. Finally, citizens vote, and politicians are more likely to introduce green policies when voters show that they care about the environment.\nIn conclusion, although governments and large companies can make the biggest single changes, I believe individuals also play a vital role. Their buying decisions, daily habits and votes put pressure on those in power, so the environment can only be protected if everyone takes responsibility.",
  },
  {
    id: 12,
    title: "Online Shopping",
    category: "Technology",
    difficulty: "Advantages and disadvantages",
    question: "Online shopping is gradually replacing shopping in stores. Do the advantages of this development outweigh the disadvantages?",
    content: "In recent years, more and more people have started to buy goods on the internet rather than in traditional shops. This trend has changed both the way we live and the appearance of our town centres. In my opinion, although online shopping has some negative effects, its advantages are greater.\nThe main disadvantage is the impact on local businesses. Many small shops cannot compete with the low prices and huge choice offered by large online retailers, so they are forced to close. As a result, high streets lose their character, and people who worked in these stores lose their jobs. Another problem is the environmental cost of delivery. Each parcel is packaged in cardboard and plastic and transported by van, which increases waste and pollution, especially when customers return items they do not want.\nNevertheless, the benefits of online shopping are considerable. Firstly, it is extremely convenient. Customers can compare prices and read reviews from home at any time of day, and their purchases arrive at the door, often the next day. This is especially helpful for elderly or disabled people who find it difficult to travel to shops. Secondly, competition between websites has lowered prices for many products, which allows families to save money. Finally, online shopping has created new jobs in areas such as warehouses, delivery and website design.\nIn conclusion, online shopping harms some small businesses and creates extra waste, but these problems can be reduced through better regulation and greener delivery methods. Overall, its convenience, lower prices and new employment opportunities mean that the advantages outweigh the disadvantages.",
  },
  {
    id: 13,
    title: "Taking a Gap Year",
    category: "Education",
    difficulty: "Advantages and disadvantages",
    question: "Many young people take a year off between finishing school and starting university, often to travel or work. Do the advantages of this outweigh the disadvantages?",
    content: "It has become increasingly common for school leavers to take a gap year before going to university. During this year, they may travel abroad, do voluntary work or find a job. Although a gap year carries certain risks, I believe that its advantages clearly outweigh its disadvantages.\nThere are some drawbacks to consider. The most serious is that some young people lose the habit of studying and find it hard to return to academic life. A few may even decide not to go to university at all and later regret this decision. In addition, travelling for a year can be very expensive, and students from poorer families may not be able to afford it. This means that a gap year is sometimes seen as a privilege of the rich.\nHowever, the benefits are significant. Firstly, a gap year helps young people become more independent and mature. Living away from home, managing money and solving problems alone teaches them skills that classrooms cannot. Secondly, it gives them time to think carefully about what they want to study. Many students choose a university course too quickly and then change or drop out, which wastes both time and money. Finally, work experience gained during a gap year looks impressive to future employers and can help students pay for their education.\nIn conclusion, a gap year can be costly and may distract some students from their studies. Nevertheless, because it builds independence, helps young people make better decisions and provides valuable experience, I believe its advantages outweigh its disadvantages for most school leavers.",
  },
  {
    id: 14,
    title: "Childhood Obesity",
    category: "Health",
    difficulty: "Problem and solution",
    question: "In many countries, the number of children who are overweight is increasing. What are the causes of this problem, and what can be done to solve it?",
    content: "Childhood obesity has become a serious health problem in many parts of the world. Overweight children are more likely to develop diseases such as diabetes and heart problems later in life. This essay will examine the main causes of this trend and suggest some possible solutions.\nThe first cause is an unhealthy diet. Fast food and sugary drinks are cheap, widely advertised and easy to buy, so many children eat them every day instead of fresh fruit and vegetables. Busy parents who work long hours often have little time to cook healthy meals at home and rely on ready meals instead. The second cause is a lack of physical activity. Today, many children spend their free time playing video games or watching videos on their phones rather than playing outside. In cities, a lack of safe parks and green spaces makes this problem worse.\nThere are several ways to tackle this issue. Governments could introduce a tax on sugary drinks and ban the advertising of junk food during children's television programmes. The money raised could be used to provide healthy school lunches. Schools also have an important role to play. They should offer at least one hour of sport or physical exercise every day and teach pupils how to cook simple, nutritious meals. Finally, parents should set a good example by eating well, limiting screen time and doing outdoor activities with their children at weekends.\nIn conclusion, childhood obesity is mainly caused by poor diet and inactive lifestyles. However, if governments, schools and parents work together, this problem can be significantly reduced.",
  },
  {
    id: 15,
    title: "Moving to the Cities",
    category: "Society",
    difficulty: "Problem and solution",
    question: "In many countries, young people are leaving rural areas to live and work in cities. What problems does this cause, and what solutions can you suggest?",
    content: "In many developing and developed countries, large numbers of young people are moving from the countryside to the cities in search of better opportunities. This movement creates problems for both rural and urban areas, but there are several measures that could help.\nIn rural areas, the loss of young people leaves behind an ageing population. Farms and small businesses struggle to find workers, and local schools, shops and health centres close because there are not enough customers or pupils. As a result, villages become even less attractive, and more people leave. In the cities, meanwhile, rapid population growth puts heavy pressure on housing and transport. Rents rise sharply, roads become congested, and some newcomers end up living in overcrowded or poor-quality accommodation.\nTo solve these problems, governments should make rural life more attractive. One effective measure would be to improve internet connections in the countryside, so that young people can work online for companies based anywhere. Governments could also offer tax benefits to businesses that open offices or factories in rural regions, creating local jobs. In addition, investing in rural schools and hospitals would encourage families to stay. At the same time, cities need better planning. Building affordable housing and expanding public transport would help them cope with the people who still choose to move.\nIn conclusion, the movement of young people to cities weakens rural communities and overloads urban services. However, by improving rural infrastructure, encouraging businesses to move outside cities and planning urban growth carefully, governments can reduce these problems significantly.",
  },
  {
    id: 16,
    title: "Competition or Cooperation",
    category: "Education",
    difficulty: "Discuss both views",
    question: "Some people believe that children should be taught to compete at school, while others think they should be taught to cooperate. Discuss both views and give your own opinion.",
    content: "Schools prepare children not only for exams but also for adult life. There is disagreement, however, about whether pupils should mainly learn to compete with one another or to work together. This essay will discuss both views before explaining why I believe cooperation is more important.\nSupporters of competition argue that it motivates children to work harder. When pupils know that their results will be compared with those of their classmates, they often try to do their best in order to win. Competition also reflects the real world, where adults must compete for university places, jobs and promotions. According to this view, children who never experience winning and losing at school will be unprepared for the pressures of adult life.\nOn the other hand, many people believe that cooperation is a more valuable skill. In most modern workplaces, employees work in teams, and success depends on sharing ideas, listening to others and solving problems together. Children who learn to cooperate at school develop communication skills and empathy. Furthermore, constant competition can damage the confidence of weaker pupils, who may feel that they are always failing and lose interest in learning altogether.\nIn my opinion, cooperation should be the main focus of school education, although a little healthy competition can be useful. For example, team sports and group projects allow children to compete as a team while still learning to support one another. In conclusion, both approaches have value, but because teamwork is essential in modern life and protects children's self-esteem, I believe schools should place greater emphasis on cooperation.",
  },
  {
    id: 17,
    title: "Local or International News",
    category: "Media",
    difficulty: "Discuss both views",
    question: "Some people think that newspapers and television should focus on local news. Others believe that international news is more important. Discuss both views and give your own opinion.",
    content: "News organisations have limited time and space, so they must decide which stories to report. Some people believe that the media should concentrate on events in their own town or country, while others feel that international news deserves more attention. In my view, both are important, but international news should not be neglected.\nThose who favour local news argue that it has a direct effect on people's daily lives. Information about local elections, road closures, crime or new schools helps residents make practical decisions and take part in their community. In addition, local journalists play an important role in holding local politicians and businesses responsible for their actions. If newspapers only reported global events, these local issues might be ignored completely.\nHowever, there are strong reasons to give international news a central place. In today's connected world, events in one country often affect people everywhere. A war, a financial crisis or a pandemic that begins abroad can quickly influence prices, jobs and health at home. Understanding these events helps citizens make sense of their own situation. Moreover, international news encourages people to learn about other cultures and to care about problems such as poverty and climate change, which no country can solve alone.\nIn conclusion, local news is valuable because it relates directly to people's everyday lives, but international news is equally essential in a globalised world. I believe the media should offer a balance of both, so that people are informed about their own communities and also understand the wider world they live in.",
  },
  {
    id: 18,
    title: "Having Children Later",
    category: "Society",
    difficulty: "Two-part question",
    question: "Nowadays, many people are choosing to have children later in life. Why is this happening? Is it a positive or negative development?",
    content: "In many countries, the average age at which people become parents has risen steadily over the past few decades. This essay will explain the main reasons for this trend and argue that, overall, it is a positive development.\nThere are several reasons why people are waiting longer to have children. Firstly, more young adults, especially women, now go to university and spend several years building a career before starting a family. Secondly, the cost of living has increased sharply. Many couples feel that they cannot afford to raise a child until they have a stable income and a home of their own, and rising house prices mean that this often takes until their thirties. Finally, social attitudes have changed, and there is less pressure on young people to marry and have children early.\nIn my opinion, this trend is largely positive. Older parents are usually more financially secure, which means they can provide a comfortable home and better educational opportunities for their children. They also tend to be more emotionally mature and patient, having already gained life experience. Furthermore, delaying parenthood allows women to complete their education and progress in their careers, which contributes to gender equality. Admittedly, there are some risks, as it can be more difficult to have children at an older age, and parents may have less energy. However, modern medicine has reduced many of these problems.\nIn conclusion, people are having children later mainly because of education, careers and financial pressure. Although there are some health concerns, I believe the benefits for both parents and children make this a positive development.",
  },
  {
    id: 19,
    title: "Time on Social Media",
    category: "Technology",
    difficulty: "Two-part question",
    question: "Many people today spend several hours a day on social media. Why do they do this? What effects does this have on their relationships with other people?",
    content: "Social media has become a central part of modern life, and many people now spend several hours every day scrolling through apps on their phones. This essay will discuss the reasons for this behaviour and its effects on personal relationships.\nThere are a number of reasons why social media is so popular. The most important is that these platforms are designed to be addictive. Endless feeds, notifications and likes give users small rewards that encourage them to keep checking their phones. In addition, social media allows people to stay in touch with friends and family who live far away and to share photos and news instantly. For many young people, it is also a way of following trends and feeling part of a group, so they worry about missing out if they log off.\nThe effects on relationships are both positive and negative. On the positive side, social media helps people maintain long-distance friendships and reconnect with old classmates. People with unusual interests can also find supportive communities online. On the negative side, heavy use can damage face-to-face relationships. It is now common to see families or friends sitting together while each person looks at a screen, which reduces real conversation. Moreover, constantly comparing oneself with the perfect lives shown online can lead to jealousy and low self-esteem, which may make people withdraw from others.\nIn conclusion, people spend a lot of time on social media because it is designed to hold their attention and helps them stay connected. However, while it can support some relationships, excessive use often weakens the quality of real-life communication.",
  },
  {
    id: 20,
    title: "A Book You Enjoyed",
    category: "Books",
    difficulty: "Part 2 cue card",
    question: "Describe a book that you enjoyed reading.\nYou should say:\n- what the book was\n- when you read it\n- what it was about\nand explain why you enjoyed it.",
    content: "I'd like to talk about a novel called The Alchemist by Paulo Coelho, which I read about two years ago during my summer holidays. A friend of mine recommended it, and to be honest, I wasn't expecting much at first, because I don't usually read fiction. But once I started, I finished it in just two days.\nThe story is about a young shepherd boy from Spain called Santiago. He has a recurring dream about finding treasure near the pyramids in Egypt, so he decides to sell his sheep and follow his dream. On his journey, he meets all sorts of interesting characters, including a king, a crystal merchant and an alchemist, and each of them teaches him something about life. Without giving away the ending, I can say that the treasure turns out to be quite different from what he expected.\nThere are a few reasons why I enjoyed it so much. First of all, the language is really simple, so it was easy to read in English, and I actually learned quite a lot of new vocabulary. More importantly, the message of the book really stayed with me. It's basically about the idea that we should follow our dreams even when it's difficult, and that the journey itself is just as valuable as the goal. At that time, I was trying to decide what to study at university, so the book came at exactly the right moment for me. I've recommended it to lots of friends since then.",
  },
  {
    id: 21,
    title: "A Place to Visit Again",
    category: "Travel",
    difficulty: "Part 2 cue card",
    question: "Describe a place you visited that you would like to visit again.\nYou should say:\n- where it is\n- when you went there\n- what you did there\nand explain why you would like to go back.",
    content: "The place I'd like to describe is Cox's Bazar, a coastal town in the south-east of Bangladesh, which is famous for having one of the longest natural sea beaches in the world. I went there with my family about three years ago, during the winter holidays, when the weather is cool and dry.\nWe stayed there for four days in a small hotel very close to the beach. Every morning, we went for long walks along the sand and watched the fishermen bringing in their boats. One day, we took a trip to a place called Himchari, where there's a beautiful waterfall and a hill with an amazing view over the sea. In the evenings, we sat on the beach eating fresh seafood from the little stalls and watched the sunset, which was honestly one of the most beautiful things I've ever seen.\nThere are several reasons why I'd love to go back. Firstly, it was a really peaceful place, and I felt completely relaxed there, away from the noise and traffic of the city. Secondly, it was one of the few times my whole family was together for several days without any work or studies to worry about, so it brings back really happy memories. And finally, I didn't have enough time to see everything. I'd especially like to visit Saint Martin's Island next time, which is a small coral island nearby that I've heard is absolutely stunning. So hopefully I'll be able to go back with my friends after my exams.",
  },
  {
    id: 22,
    title: "A Skill That Took Time",
    category: "Skills",
    difficulty: "Part 2 cue card",
    question: "Describe a skill that took you a long time to learn.\nYou should say:\n- what the skill was\n- when you learned it\n- how you learned it\nand explain why it took a long time to learn.",
    content: "The skill I'm going to talk about is swimming, which might sound surprising because a lot of people learn it as small children. In my case, though, I only learned to swim properly when I was about sixteen, and it took me almost a whole year.\nWhen I was younger, I was actually quite afraid of water, because I once slipped into a pond and had a bit of a frightening experience. So I always avoided swimming pools, and my parents didn't push me. But when I started secondary school, all my friends used to go swimming at the weekends, and I felt left out, so I finally decided to take lessons at a local sports centre.\nMy instructor was really patient. In the first few weeks, we didn't even try to swim. We just practised floating and putting my face in the water, so that I could get used to it and feel calm. After that, we slowly worked on breathing and kicking, and then on the arm movements.\nThere were two main reasons why it took so long. The first was my fear. Even when I knew the technique, I would panic as soon as my feet couldn't touch the bottom. The second was that I could only practise once a week, so progress was quite slow. But eventually, one day I swam a full length of the pool without stopping, and I felt incredibly proud. Now I swim regularly, and it's one of my favourite ways to relax.",
  },
];
