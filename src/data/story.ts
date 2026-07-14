import type { StoryScene } from '@/types/game';

export const storyScenes: StoryScene[] = [
  {
    id: 1,
    background: '/images/backgrounds/title-bg.jpg',
    dialogues: [
      {
        speaker: 'Narrator',
        text: 'You open your eyes to find yourself in a strange, ethereal world. The sky is painted in shades of deep purple and glowing cyan. Floating letters drift past like fireflies.',
      },
      {
        speaker: '???',
        text: 'Oh! You\'re finally awake! I was getting worried.',
      },
      {
        speaker: 'Lexi',
        text: 'Welcome, traveler! My name is Lexi. I\'m the English Guide of this world.',
      },
      {
        speaker: 'Lexi',
        text: 'You\'ve entered the Language World — a realm where English words have magical power.',
      },
      {
        speaker: 'Lexi',
        text: 'Unfortunately, this world is falling apart. The Shadow Error has been corrupting our language...',
      },
      {
        speaker: 'Lexi',
        text: 'But you can help us! Master the English language, and together we can escape this world!',
        choices: [
          { 
            text: 'I\'ll help you! Let\'s do this!', 
            nextScene: 2, 
            score: 20,
            response: { speaker: 'Lexi', text: 'That\'s the spirit! I knew I could count on you.' }
          },
          { 
            text: 'Where am I? What\'s happening?', 
            nextScene: 2, 
            score: 10,
            response: { speaker: 'Lexi', text: 'I know it\'s overwhelming, but I\'ll guide you through it.' }
          },
          { 
            text: 'I just want to go home...', 
            nextScene: 2, 
            score: 5,
            response: { speaker: 'Lexi', text: 'I understand... but the only way home is to fix this world first.' }
          },
        ],
      },
    ],
  },
  {
    id: 2,
    background: '/images/backgrounds/library.jpg',
    dialogues: [
      {
        speaker: 'Lexi',
        text: 'This is the Grand Library — the heart of the Language World. Every book here contains powerful English words.',
      },
      {
        speaker: 'Lexi',
        text: 'But look... many of the books are losing their words. The Shadow Error\'s corruption is spreading.',
      },
      {
        speaker: 'Voca',
        text: 'Hiya! I\'m Voca, the Vocabulary Fairy! I know every word in this world!',
      },
      {
        speaker: 'Voca',
        text: 'If you want to escape, you\'ll need to master vocabulary first! Words are the building blocks of language!',
      },
      {
        speaker: 'Lexi',
        text: 'Let\'s start your journey. Each level will teach you a different aspect of English.',
        choices: [
          { 
            text: 'I\'m ready to learn!', 
            nextScene: 3, 
            score: 20,
            response: { speaker: 'Voca', text: 'Yay! That\'s the attitude we need!' }
          },
          { 
            text: 'Can you explain more about this world?', 
            nextScene: 3, 
            score: 10,
            response: { speaker: 'Lexi', text: 'We\'ll learn as we go. Action is the best teacher right now.' }
          },
          { 
            text: 'Let\'s get this over with.', 
            nextScene: 3, 
            score: 5,
            response: { speaker: 'Lexi', text: 'It might take some time, but we\'ll make it fun, I promise.' }
          },
        ],
      },
    ],
  },
  {
    id: 3,
    background: '/images/backgrounds/forest.jpg',
    dialogues: [
      {
        speaker: 'Lexi',
        text: 'This is the Forest of Verbs. Here, actions come alive! See those glowing words floating between the trees?',
      },
      {
        speaker: 'Echo',
        text: 'Greetings, traveler. I am Echo, the Conversation Spirit.',
      },
      {
        speaker: 'Echo',
        text: 'Communication is more than just words. It\'s about understanding context, tone, and meaning.',
      },
      {
        speaker: 'Echo',
        text: 'In the real world, you need English for many things — ordering food, asking directions, job interviews...',
      },
      {
        speaker: 'Lexi',
        text: 'The Shadow Error hates proper communication. That\'s why it\'s important you learn this skill!',
        choices: [
          { 
            text: 'Communication is key!', 
            nextScene: 4, 
            score: 20,
            response: { speaker: 'Echo', text: 'Exactly! Words without meaning are just noise.' }
          },
          { 
            text: 'I struggle with conversations...', 
            nextScene: 4, 
            score: 10,
            response: { speaker: 'Echo', text: 'Do not worry. Practice is all it takes to become confident.' }
          },
          { 
            text: 'Just tell me what to do.', 
            nextScene: 4, 
            score: 5,
            response: { speaker: 'Echo', text: 'Very well. The challenges ahead will test your skills.' }
          },
        ],
      },
    ],
  },
  {
    id: 4,
    background: '/images/backgrounds/study-room.jpg',
    dialogues: [
      {
        speaker: 'Lexi',
        text: 'Welcome to my study room. This is where I prepare for battles against the Shadow Error.',
      },
      {
        speaker: 'Gram',
        text: 'Hmph. So you\'re the one Lexi has been talking about. I\'m Gram, the Grammar Guardian.',
      },
      {
        speaker: 'Gram',
        text: 'Grammar is the foundation of language. Without proper grammar, communication breaks down.',
      },
      {
        speaker: 'Gram',
        text: 'The Shadow Error spreads grammatical mistakes like a virus. You must learn to identify and correct them.',
      },
      {
        speaker: 'Lexi',
        text: 'Don\'t mind Gram. He\'s serious, but he\'s really passionate about grammar!',
        choices: [
          { 
            text: 'Grammar is important! I\'ll study hard!', 
            nextScene: 5, 
            score: 20,
            response: { speaker: 'Gram', text: 'Good! Finally, someone who appreciates the rules!' }
          },
          { 
            text: 'Grammar is boring but necessary...', 
            nextScene: 5, 
            score: 10,
            response: { speaker: 'Gram', text: 'Hmph. At least you understand its necessity.' }
          },
          { 
            text: 'Ugh, grammar? Really?', 
            nextScene: 5, 
            score: 5,
            response: { speaker: 'Gram', text: 'Do not mock the foundation of language, foolish traveler!' }
          },
        ],
      },
    ],
  },
  {
    id: 5,
    background: '/images/backgrounds/boss-arena.jpg',
    dialogues: [
      {
        speaker: 'Narrator',
        text: 'A dark portal opens. The air grows cold. Purple lightning strikes the ground.',
      },
      {
        speaker: 'Shadow Error',
        text: 'So... a new challenger approaches. How... amusing.',
      },
      {
        speaker: 'Shadow Error',
        text: 'You think learning English will save you? I AM the corruption of language itself!',
      },
      {
        speaker: 'Lexi',
        text: 'Don\'t listen to it! You\'ve come so far! You\'ve mastered vocabulary, grammar, and conversation!',
      },
      {
        speaker: 'Shadow Error',
        text: 'Let\'s see if your knowledge is enough... PREPARE TO FACE YOUR GREATEST CHALLENGE!',
        choices: [
          { 
            text: 'I\'m not afraid! Let\'s battle!', 
            nextScene: 6, 
            score: 20,
            response: { speaker: 'Lexi', text: 'Yes! Show it what you\'ve learned!' }
          },
          { 
            text: 'Everyone, lend me your strength!', 
            nextScene: 6, 
            score: 20,
            response: { speaker: 'Voca', text: 'We are right behind you!' }
          },
          { 
            text: 'I... I can\'t do this...', 
            nextScene: 6, 
            score: 5,
            response: { speaker: 'Shadow Error', text: 'Hahaha! Your fear is delicious!' }
          },
        ],
      },
    ],
  },
  {
    id: 6,
    background: '/images/backgrounds/title-bg.jpg',
    dialogues: [
      {
        speaker: 'Narrator',
        text: 'The Shadow Error has been defeated! Its dark form dissolves into particles of light.',
      },
      {
        speaker: 'Shadow Error',
        text: 'No... impossible! How could a mere mortal... defeat the corruption of language?',
      },
      {
        speaker: 'Lexi',
        text: 'You did it! You\'ve mastered the English language and saved the Language World!',
      },
      {
        speaker: 'Voca',
        text: 'Yay! All the words are returning to the books! You\'re amazing!',
      },
      {
        speaker: 'Gram',
        text: 'Hmph... not bad. Your grammar was... acceptable. Well done.',
      },
      {
        speaker: 'Echo',
        text: 'Your communication skills have grown tremendously. I\'m proud of you.',
      },
      {
        speaker: 'Lexi',
        text: 'A portal has opened — it leads back to the real world. But remember, learning English is a lifelong journey.',
      },
      {
        speaker: 'Lexi',
        text: 'We\'ll always be here if you want to practice more. Good luck, brave learner!',
      },
    ],
  },
];

export const adventureScenes: StoryScene[] = [
  {
    id: 1,
    background: '/images/backgrounds/library.jpg',
    dialogues: [
      { speaker: 'Lexi', text: 'We have reached a crossroad in the Language World. The Shadow Error\'s forces are gathering.' },
      { speaker: 'Lexi', text: 'Which path should we take to find the legendary Syntax Key?' },
      {
        speaker: 'Lexi',
        text: 'The Haunted Grammar Dungeon is dangerous, but the Whispering Woods of Vocabulary are confusing.',
        choices: [
          { text: 'Let\'s brave the Haunted Grammar Dungeon!', nextScene: 2, score: 20 },
          { text: 'I prefer the Whispering Woods of Vocabulary.', nextScene: 3, score: 20 },
          { text: 'Can\'t we just sneak around both?', nextScene: 4, score: 5 },
        ],
      },
    ],
  },
  {
    id: 2,
    background: '/images/backgrounds/boss-arena.jpg', // Re-using background for dungeon vibe
    dialogues: [
      { speaker: 'Gram', text: 'The Haunted Grammar Dungeon... A place where sentences lose their structure.' },
      { speaker: 'Shadow Error', text: 'You dare enter my domain? Your verbs will NEVER agree with your subjects!' },
      {
        speaker: 'Gram',
        text: 'Quick! We must formulate a perfect sentence to push it back!',
        choices: [
          { text: '"The dogs barks loudly." (Fight back)', nextScene: 5, score: 0 },
          { text: '"The dogs bark loudly." (Fight back)', nextScene: 6, score: 30 },
          { text: 'Run away!', nextScene: 4, score: 5 },
        ],
      },
    ],
  },
  {
    id: 3,
    background: '/images/backgrounds/forest.jpg',
    dialogues: [
      { speaker: 'Voca', text: 'The Whispering Woods! Listen closely... the trees are speaking in synonyms.' },
      { speaker: 'Echo', text: 'To pass, you must understand their riddle. "I am tall when I\'m young, and I\'m short when I\'m old."' },
      {
        speaker: 'Voca',
        text: 'What do you think it is?',
        choices: [
          { text: 'A tree!', nextScene: 5, score: 0 },
          { text: 'A candle!', nextScene: 6, score: 30 },
          { text: 'A shadow!', nextScene: 5, score: 10 },
        ],
      },
    ],
  },
  {
    id: 4,
    background: '/images/backgrounds/title-bg.jpg',
    dialogues: [
      { speaker: 'Narrator', text: 'You tried to avoid the main challenges, but you ended up walking in circles.' },
      { speaker: 'Lexi', text: 'Oh no! We\'ve lost so much time, and we still don\'t have the Syntax Key.' },
      {
        speaker: 'Lexi',
        text: 'We\'ll have to retreat for now. Next time, we must face the challenges head-on.',
        choices: [
          { text: 'Return to Camp', nextScene: 7, score: 0 },
        ],
      },
    ],
  },
  {
    id: 5,
    background: '/images/backgrounds/study-room.jpg',
    dialogues: [
      { speaker: 'Narrator', text: 'Your choice was incorrect. The environment shifts violently.' },
      { speaker: 'Lexi', text: 'That wasn\'t right! The magical barriers are rejecting us!' },
      {
        speaker: 'Lexi',
        text: 'We are being teleported out... The Syntax Key remains hidden.',
        choices: [
          { text: 'Escape', nextScene: 7, score: 0 },
        ],
      },
    ],
  },
  {
    id: 6,
    background: '/images/backgrounds/title-bg.jpg',
    dialogues: [
      { speaker: 'Narrator', text: 'A brilliant light bursts forth, revealing the glowing Syntax Key!' },
      { speaker: 'Lexi', text: 'You did it! Your mastery over the language proved true.' },
      { speaker: 'Voca', text: 'Yay! We have the key!' },
      {
        speaker: 'Lexi',
        text: 'Now we are one step closer to defeating the Shadow Error permanently!',
        choices: [
          { text: 'Claim the Key', nextScene: 7, score: 50 },
        ],
      },
    ],
  },
  {
    id: 7,
    background: '/images/backgrounds/title-bg.jpg',
    dialogues: [
      { speaker: 'Narrator', text: 'The adventure comes to a close...' }
    ]
  }
];

export const endings = {
  bad: {
    title: 'Trapped in the Language World',
    description: 'Your journey ended before it truly began. The Shadow Error\'s corruption proved too strong. But don\'t give up — try again and master the English language!',
    requirement: 'Score below 50%',
  },
  good: {
    title: 'The Escape',
    description: 'You escaped the Language World, but left some friends behind. Your English skills are solid, but there\'s always room for improvement. Well done!',
    requirement: 'Score between 50-80%',
  },
  true: {
    title: 'Language Master',
    description: 'You achieved a perfect mastery of English and saved everyone in the Language World! Lexi, Voca, Gram, and Echo are forever grateful. You are a true Language Master!',
    requirement: 'Score above 80%',
  },
};
