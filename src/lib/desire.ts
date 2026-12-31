export const volume = "The Chemistry of Desire";
export const essays = [
  {
    slug: "the-erection",
    title: "The erection was there. The desire wasn’t.",
    search: "When an erection and desire disagree",
    deck: "Three questions help separate what your body is doing, what you feel and what you want to happen next.",
    scene: [
      "Mara had one earring out when he said it.",
      "“I think I just want to lie here with you.”",
      "She set the earring on the paperback beside the bed. He could see her trying to square what he’d said with the erection she’d felt a minute earlier. He was trying to do the same thing.",
      "“Do you want me to go home?”",
      "“God, no. I’ve been looking forward to having you here all week.”",
    ],
    heading: "Three questions in the space of a minute",
    body: [
      "Was he having an erection? Yes. Did he feel turned on? A little, earlier. Did he want to have sex now? No. He’d spent the last minute trying to get those answers to agree before he let himself say any of them.",
      "Researchers can put the first two questions side by side. In a lab, one instrument records a genital response while the person describes how aroused they feel. In a review of 132 laboratory studies, the two measures tended to move together in men. The agreement was imperfect.",
      "Even perfect agreement would leave the third question open. The studies compared physical response with reported arousal. Wanting a particular kind of contact with a particular person at this moment is a separate question. An erection can’t give consent.",
      "Mara had a fourth question. “When you say lie here, can I put my cold feet on you?”",
      "“One at a time.”",
    ],
    turn: "What he wanted was suddenly easy to describe.",
    ending: [
      "The sentence he’d been rehearsing was a careful explanation of what was wrong with him. The one he used was shorter.",
      "“Stay. I’d like to be close. That’s as far as I want to go tonight.”",
      "She took the other earring out.",
    ],
    grade: "established",
    scope: "Genital response and reported arousal can differ. A laboratory measure cannot explain this couple’s evening.",
    sources: [["20049519", "Chivers and colleagues · Agreement between self-reported and genital arousal · Meta-analysis, 2010"]],
  },
  {
    slug: "somebody-new",
    title: "Why somebody new feels different.",
    search: "Why somebody new feels different",
    deck: "A familiar partner in an unfamiliar room can help you see which part of the first night you miss.",
    scene: [
      "Six years later he heard Mara laugh from the far side of a crowded room and turned to look for her.",
      "She was halfway through a story he knew by heart. The one about her father, a rented tuxedo and the wrong funeral. Except she was doing the undertaker’s voice. In six years he’d never heard her do the voice.",
      "He stayed by the door. For another thirty seconds he got to be a stranger at a party who wanted her number.",
    ],
    heading: "The part of the first night he missed",
    body: [
      "On their first date he’d paid close attention to the pauses. Was she finished speaking? Was she about to say something funny? Lately he’d been using the pauses to get a head start on his reply.",
      "There’s a tempting conclusion when somebody new catches your attention. You’ve discovered something about the person you’re with. But just how much can that moment tell you?",
      "Heather Morton and Boris Gorzalka reviewed research on familiarity, novelty and sexual response. They found a pattern of greater arousal and desire with novelty. The work ranged from repeated exposure to erotic material to studies of relationships. Getting used to an image in a lab and coming home to someone for six years are very different experiences.",
      "Amy Muise and colleagues asked a more useful question for this couple. What happens when the person stays the same and the experience changes? In their research, partners who shared experiences that stretched their usual interests or abilities also reported greater desire. Researchers call that kind of growth self-expansion.",
      "That leaves room for curiosity inside a familiar relationship. It gives nobody a formula for getting desire back on demand.",
    ],
    turn: "“Who taught you to do that voice?”",
    ending: [
      "Walking home, she told him about a summer job at a radio station. He’d heard about the job. He hadn’t heard about the two hours a day she spent alone in a sound booth with a stack of local ads.",
      "This time he let the pause go on.",
      "“You should hear me sell a mattress,” she said.",
    ],
    grade: "emerging",
    scope: "Novelty and shared experiences have been linked with desire. The studies cannot predict what a particular couple will feel.",
    sources: [
      ["25222339", "Morton and Gorzalka · Partner novelty and sexual function · Review, 2015"],
      ["30265020", "Muise and colleagues · Shared activities and desire in established relationships · 2019"],
    ],
  },
  {
    slug: "anticipation",
    title: "The anticipation was better than the sex.",
    search: "When anticipation beats the experience",
    deck: "Looking back at the best minute of a date can tell you what you would like to repeat.",
    scene: [
      "The best part of Friday night happened at 2:17 on Tuesday afternoon.",
      "He was standing at the office microwave, watching the lid lift off a container of soup. His phone lit up.",
      "“Friday. I’ve got a table. Wear the blue shirt.”",
      "He read it twice. Then he went back to the beginning of the message as if there might be more of it.",
    ],
    heading: "What was in the message?",
    body: [
      "Friday was good. The food was good. The sex was good. On Saturday morning, what he wanted to feel again was Tuesday at the microwave.",
      "There are at least three things he could mean by that. The pull to get to Friday. His prediction of how Friday would feel. The pleasure he took in reading the message itself.",
      "In reward research, “wanting” describes the pull a cue can acquire. “Liking” describes the pleasure of an experience. A prediction is your best guess about the pleasure to come. Researchers can separate these processes experimentally, even though ordinary conversation packs them into a single word like excitement.",
      "That distinction changes how you read Tuesday. He might have guessed quite accurately how Friday would go. He also got to enjoy an unexpected invitation on a dull afternoon. The anticipation had a pleasure of its own.",
      "A text message gives us no measurement of dopamine. And the research doesn’t settle what he loved about those few words. For that, he had to read them again.",
    ],
    turn: "It was the blue shirt.",
    ending: [
      "Mara could picture him there, three days ahead of time, down to what he’d be wearing. That was the part he wanted again. Being on somebody’s mind in the middle of an ordinary day.",
      "If you could have one minute of the whole week back, which one would you pick? Try telling the other person precisely what happened in it.",
      "On Monday he sent her a message at lunch. “Thursday. I’ll cook. Wear those earrings.”",
    ],
    grade: "emerging",
    scope: "Reward research distinguishes motivation, prediction and pleasure. Applying that framework to a date is an interpretation.",
    sources: [
      ["37543439", "Berridge · Separating desire from predicted value · 2023"],
      ["25388302", "Context, liking and wanting in sexual motivation · Experimental study, 2015"],
    ],
  },
] as const;

export const essayPath = (slug: string) => `/series/chemistry-of-desire/${slug}` as const;
