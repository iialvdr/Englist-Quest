import type { GrammarQuestion } from '@/types/game';
import { shuffleArray } from '@/utils/shuffle';

export const grammarQuestions: GrammarQuestion[] = [
  // ── PRESENT SIMPLE ────────────────────────────────────────
  { question: 'He ___ like coffee.', options: ["don't", "doesn't", 'not', "isn't"], correctIndex: 1, explanation: 'For third person singular (he/she/it), use "doesn\'t" + base verb.' },
  { question: 'She ___ to school every day.', options: ['go', 'going', 'goes', 'gone'], correctIndex: 2, explanation: 'Third person singular present simple adds -es to go.' },
  { question: '___ you like pizza?', options: ['Do', 'Does', 'Are', 'Is'], correctIndex: 0, explanation: '"You" takes "do" in present simple questions.' },
  { question: 'The sun ___ in the east.', options: ['rise', 'rises', 'rising', 'risen'], correctIndex: 1, explanation: 'Universal truths use present simple. Third person singular adds -s.' },
  { question: 'The meeting ___ at 9 AM every Monday.', options: ['start', 'starts', 'starting', 'started'], correctIndex: 1, explanation: 'Scheduled events use present simple. Third person singular.' },
  { question: 'Water ___ at 100 degrees Celsius.', options: ['boil', 'boils', 'boiling', 'boiled'], correctIndex: 1, explanation: 'Scientific facts use present simple. "Water" is third person singular.' },
  { question: 'My parents ___ in London.', options: ['lives', 'live', 'living', 'lived'], correctIndex: 1, explanation: 'Plural subject "parents" takes the base form of the verb.' },
  { question: 'He always ___ his homework on time.', options: ['finish', 'finishes', 'finishing', 'finished'], correctIndex: 1, explanation: 'Third person singular: he finishes.' },
  { question: 'I ___ coffee every morning.', options: ['drinks', 'drink', 'drinking', 'drank'], correctIndex: 1, explanation: 'First person "I" takes the base form of the verb.' },
  { question: 'She never ___ late to class.', options: ['comes', 'come', 'coming', 'came'], correctIndex: 0, explanation: 'Third person singular she/he/it + -s/es.' },

  // ── PRESENT CONTINUOUS ────────────────────────────────────
  { question: 'They ___ playing football right now.', options: ['is', 'are', 'was', 'be'], correctIndex: 1, explanation: '"They" takes plural verb "are". Present continuous uses be + -ing.' },
  { question: 'The cat ___ on the mat.', options: ['is sitting', 'are sitting', 'sitting', 'sit'], correctIndex: 0, explanation: 'Present continuous: singular subject "cat" takes "is" + sitting.' },
  { question: 'The children ___ in the garden now.', options: ['is playing', 'are playing', 'playing', 'plays'], correctIndex: 1, explanation: 'Present continuous: plural "children" takes "are" + -ing.' },
  { question: 'She ___ a book right now.', options: ['read', 'reads', 'is reading', 'has read'], correctIndex: 2, explanation: '"Right now" signals present continuous: is + -ing.' },
  { question: 'I ___ to music at the moment.', options: ['listen', 'am listening', 'listened', 'listens'], correctIndex: 1, explanation: 'At the moment = present continuous (am/is/are + -ing).' },
  { question: 'Look! The birds ___ south.', options: ['fly', 'flies', 'are flying', 'flew'], correctIndex: 2, explanation: '"Look!" signals something happening right now - present continuous.' },
  { question: 'They ___ a new house this year.', options: ['build', 'are building', 'built', 'builds'], correctIndex: 1, explanation: 'Temporary activity ongoing now or around now = present continuous.' },

  // ── PAST SIMPLE ───────────────────────────────────────────
  { question: 'I ___ a book yesterday.', options: ['read', 'reads', 'reading', 'have read'], correctIndex: 0, explanation: '"Yesterday" indicates simple past tense. "Read" has the same spelling in past tense.' },
  { question: 'She ___ to Paris last summer.', options: ['go', 'goes', 'went', 'gone'], correctIndex: 2, explanation: '"Last summer" indicates past simple. "Went" is the irregular past of "go".' },
  { question: 'They ___ a great time at the party.', options: ['have', 'had', 'has', 'having'], correctIndex: 1, explanation: '"Had" is the past tense of "have".' },
  { question: 'He ___ the match yesterday.', options: ['win', 'wins', 'won', 'winning'], correctIndex: 2, explanation: '"Won" is the irregular past of "win".' },
  { question: 'I ___ very tired after the race.', options: ['feel', 'felt', 'feeling', 'feels'], correctIndex: 1, explanation: '"Felt" is the irregular past tense of "feel".' },
  { question: 'We ___ to the cinema last night.', options: ['go', 'goes', 'went', 'have gone'], correctIndex: 2, explanation: '"Last night" signals past simple. Irregular: go went.' },
  { question: 'She ___ the exam with flying colors.', options: ['pass', 'passes', 'passed', 'passing'], correctIndex: 2, explanation: 'Regular past simple: pass passed.' },

  // ── PAST CONTINUOUS ───────────────────────────────────────
  { question: 'He ___ TV when I called him.', options: ['watches', 'was watching', 'watched', 'watching'], correctIndex: 1, explanation: 'Past continuous for an action interrupted by another past action.' },
  { question: 'While she ___, I cooked dinner.', options: ['sleep', 'sleeps', 'was sleeping', 'slept'], correctIndex: 2, explanation: 'Past continuous: was/were + -ing for an ongoing past action.' },
  { question: 'They ___ football when it started to rain.', options: ['play', 'were playing', 'played', 'playing'], correctIndex: 1, explanation: 'Past continuous interrupted by past simple.' },
  { question: 'I ___ my homework at 8 o\'clock last night.', options: ['did', 'was doing', 'do', 'does'], correctIndex: 1, explanation: 'Past continuous describes an activity in progress at a specific past time.' },

  // ── PRESENT PERFECT ───────────────────────────────────────
  { question: 'We ___ never been to Paris.', options: ['has', 'have', 'had', 'having'], correctIndex: 1, explanation: 'Present perfect: plural "we" takes "have" + past participle.' },
  { question: 'I have ___ my homework.', options: ['finish', 'finishes', 'finished', 'finishing'], correctIndex: 2, explanation: 'Present perfect: have/has + past participle.' },
  { question: 'She ___ lived here for ten years.', options: ['have', 'has', 'had', 'is'], correctIndex: 1, explanation: 'Third person singular: she has + past participle.' },
  { question: 'Have you ever ___ sushi?', options: ['eat', 'ate', 'eaten', 'eating'], correctIndex: 2, explanation: 'Present perfect question: Have you ever + past participle.' },
  { question: 'They ___ just arrived.', options: ['has', 'have', 'had', 'are'], correctIndex: 1, explanation: 'Present perfect with "just": have/has + past participle.' },
  { question: 'He ___ already seen that film.', options: ['have', 'has', 'had', 'is'], correctIndex: 1, explanation: 'Third person singular present perfect: has + past participle.' },

  // ── FUTURE SIMPLE ─────────────────────────────────────────
  { question: 'They ___ to the party tomorrow.', options: ['will go', 'go', 'going', 'gone'], correctIndex: 0, explanation: '"Tomorrow" indicates future. Use "will" + base verb.' },
  { question: 'I think it ___ rain this afternoon.', options: ['will', 'is going to', 'rains', 'rained'], correctIndex: 0, explanation: '"Will" is used for predictions and spontaneous decisions.' },
  { question: 'Look at those dark clouds! It ___ rain.', options: ['will', 'is going to', 'rains', 'rained'], correctIndex: 1, explanation: '"Going to" is used when there is clear evidence of a future event.' },
  { question: 'I promise I ___ be late.', options: ["won't", "don't", "can't", "isn't"], correctIndex: 0, explanation: '"Won\'t" is the contraction of "will not" for negative future.' },
  { question: 'The lesson ___ at 3 PM tomorrow.', options: ['starts', 'will start', 'is going to start', 'both B and C'], correctIndex: 3, explanation: 'Both "will start" and "is going to start" are correct for scheduled future events.' },

  // ── COMPARATIVES & SUPERLATIVES ───────────────────────────
  { question: 'She is ___ than her sister.', options: ['tall', 'taller', 'tallest', 'more tall'], correctIndex: 1, explanation: 'Comparative form of short adjectives: add -er.' },
  { question: 'This is the ___ book I have ever read.', options: ['good', 'better', 'best', 'more good'], correctIndex: 2, explanation: 'Superlative form: "the best" for the highest degree.' },
  { question: 'Mount Everest is the ___ mountain in the world.', options: ['high', 'higher', 'highest', 'most high'], correctIndex: 2, explanation: 'Superlative: the + adjective + -est.' },
  { question: 'This exercise is ___ than the last one.', options: ['difficult', 'more difficult', 'most difficult', 'difficulter'], correctIndex: 1, explanation: 'Long adjectives form comparative with "more".' },
  { question: 'She is ___ student in the class.', options: ['a good', 'the better', 'the best', 'a best'], correctIndex: 2, explanation: 'Superlative requires "the": the best.' },
  { question: 'Gold is ___ than silver.', options: ['expensive', 'more expensive', 'most expensive', 'expensiver'], correctIndex: 1, explanation: 'Long adjectives: more + adjective for comparative.' },

  // ── PASSIVE VOICE ─────────────────────────────────────────
  { question: 'The book was ___ by Shakespeare.', options: ['write', 'wrote', 'written', 'writing'], correctIndex: 2, explanation: 'Passive voice uses be + past participle.' },
  { question: 'English ___ spoken in many countries.', options: ['is', 'are', 'be', 'was'], correctIndex: 0, explanation: 'Passive voice present simple: is/are + past participle.' },
  { question: 'The window was ___ by the ball.', options: ['break', 'broke', 'broken', 'breaking'], correctIndex: 2, explanation: 'Passive voice past simple: was/were + past participle.' },
  { question: 'The letter ___ sent yesterday.', options: ['is', 'was', 'were', 'be'], correctIndex: 1, explanation: 'Passive past simple: was/were + past participle.' },
  { question: 'The cake has been ___ by the children.', options: ['eat', 'ate', 'eaten', 'eating'], correctIndex: 2, explanation: 'Passive present perfect: has/have + been + past participle.' },
  { question: 'The car ___ repaired last week.', options: ['is', 'was', 'has been', 'had been'], correctIndex: 1, explanation: '"Last week" = past time, so passive past simple: was + past participle.' },

  // ── CONDITIONALS ──────────────────────────────────────────
  { question: 'If I ___ rich, I would travel the world.', options: ['am', 'was', 'were', 'be'], correctIndex: 2, explanation: 'Second conditional: If + past simple (subjunctive "were"), would + verb.' },
  { question: 'If it rains, we ___ stay inside.', options: ['will', 'would', 'should', 'can'], correctIndex: 0, explanation: 'First conditional: If + present simple, will + base verb.' },
  { question: 'If she had studied harder, she ___ passed.', options: ['will have', 'would have', 'could', 'has'], correctIndex: 1, explanation: 'Third conditional: If + past perfect, would have + past participle.' },
  { question: 'I ___ help you if I could.', options: ['will', 'would', 'should', 'shall'], correctIndex: 1, explanation: 'Second conditional result clause: would + base verb.' },
  { question: 'If you ___ the button, the machine will start.', options: ['press', 'pressed', 'will press', 'pressing'], correctIndex: 0, explanation: 'First conditional: if + present simple.' },
  { question: 'Unless you hurry, you ___ miss the bus.', options: ['will', 'would', 'should', 'might'], correctIndex: 0, explanation: '"Unless" = "if not". First conditional: will + base verb.' },

  // ── MODAL VERBS ───────────────────────────────────────────
  { question: 'She ___ speaks French fluently.', options: ['can', 'may', 'should', 'must'], correctIndex: 0, explanation: '"Can" expresses ability.' },
  { question: '___ you help me with this bag?', options: ['Can', 'Should', 'Must', 'Would'], correctIndex: 3, explanation: '"Would you...?" is a polite way to ask for help.' },
  { question: 'You ___ wear a seatbelt. It\'s the law.', options: ['should', 'must', 'can', 'might'], correctIndex: 1, explanation: '"Must" expresses obligation or necessity.' },
  { question: 'She ___ be at home. Her car is there.', options: ['could', 'must', 'should', 'would'], correctIndex: 1, explanation: '"Must" expresses logical deduction or certainty.' },
  { question: 'You ___ smoke in this area.', options: ["mustn't", "don't have to", "shouldn't have", 'cannot be'], correctIndex: 0, explanation: '"Mustn\'t" expresses prohibition.' },
  { question: 'I ___ swim when I was five.', options: ['can', 'could', 'am able to', 'may'], correctIndex: 1, explanation: '"Could" is the past form of "can" for ability.' },
  { question: '___ I open the window?', options: ['Must', 'May', 'Would', 'Should'], correctIndex: 1, explanation: '"May I...?" is a polite way to ask permission.' },
  { question: 'You ___ exercise more. It\'s good for you.', options: ['must', 'should', 'can', 'will'], correctIndex: 1, explanation: '"Should" gives advice or recommendation.' },

  // ── ARTICLES ──────────────────────────────────────────────
  { question: 'She is ___ honest person.', options: ['a', 'an', 'the', 'no article'], correctIndex: 1, explanation: 'Use "an" before words starting with a vowel sound.' },
  { question: '___ sun rises in the east.', options: ['A', 'An', 'The', 'no article'], correctIndex: 2, explanation: '"The" is used with unique nouns (the sun, the moon).' },
  { question: 'I have ___ dog and ___ cat.', options: ['a / a', 'a / an', 'an / a', 'the / the'], correctIndex: 0, explanation: '"A" before consonant sounds for indefinite singular nouns.' },
  { question: 'He plays ___ guitar very well.', options: ['a', 'an', 'the', 'no article'], correctIndex: 2, explanation: '"The" is used with musical instruments.' },
  { question: 'I go to ___ school by bus.', options: ['a', 'an', 'the', 'no article'], correctIndex: 3, explanation: 'No article with institutions when used for their main purpose.' },

  // ── PREPOSITIONS ──────────────────────────────────────────
  { question: 'She has lived here ___ 2010.', options: ['for', 'since', 'during', 'ago'], correctIndex: 1, explanation: '"Since" is used with a point in time.' },
  { question: 'I have been waiting ___ two hours.', options: ['for', 'since', 'from', 'by'], correctIndex: 0, explanation: '"For" is used with a period of time.' },
  { question: 'The meeting is ___ Monday.', options: ['in', 'on', 'at', 'by'], correctIndex: 1, explanation: '"On" is used with specific days.' },
  { question: 'He was born ___ 1990.', options: ['in', 'on', 'at', 'by'], correctIndex: 0, explanation: '"In" is used with years and months.' },
  { question: 'The train leaves ___ 7 o\'clock.', options: ['in', 'on', 'at', 'by'], correctIndex: 2, explanation: '"At" is used with specific times.' },
  { question: 'She is interested ___ music.', options: ['in', 'on', 'at', 'with'], correctIndex: 0, explanation: '"Interested in" is a fixed collocation.' },
  { question: 'He is very good ___ maths.', options: ['in', 'on', 'at', 'with'], correctIndex: 2, explanation: '"Good at" is a fixed collocation.' },

  // ── QUESTION TAGS ─────────────────────────────────────────
  { question: 'She can swim, ___ she?', options: ["can't", "doesn't", "isn't", "won't"], correctIndex: 0, explanation: 'Positive statement + negative tag: can → can\'t.' },
  { question: 'They don\'t like meat, ___ they?', options: ["don't", 'do', "aren't", 'are'], correctIndex: 1, explanation: 'Negative statement + positive tag: don\'t → do.' },
  { question: 'He is very tall, ___ he?', options: ["isn't", "doesn't", "wasn't", "can't"], correctIndex: 0, explanation: 'Positive "is" → negative tag "isn\'t".' },
  { question: 'You\'ve seen this film, ___ you?', options: ["haven't", "don't", "didn't", "weren't"], correctIndex: 0, explanation: 'Present perfect positive → negative tag "haven\'t".' },

  // ── GERUNDS & INFINITIVES ─────────────────────────────────
  { question: 'I enjoy ___ to music.', options: ['listen', 'to listen', 'listening', 'listened'], correctIndex: 2, explanation: '"Enjoy" is followed by a gerund (-ing form).' },
  { question: 'She wants ___ a doctor.', options: ['become', 'becoming', 'to become', 'became'], correctIndex: 2, explanation: '"Want" is followed by an infinitive (to + verb).' },
  { question: 'He decided ___ the job.', options: ['take', 'taking', 'to take', 'took'], correctIndex: 2, explanation: '"Decide" is followed by an infinitive.' },
  { question: 'I avoid ___ junk food.', options: ['eat', 'to eat', 'eating', 'ate'], correctIndex: 2, explanation: '"Avoid" is followed by a gerund (-ing form).' },
  { question: 'They suggested ___ a taxi.', options: ['take', 'to take', 'taking', 'took'], correctIndex: 2, explanation: '"Suggest" is followed by a gerund (-ing form).' },

  // ── REPORTED SPEECH ───────────────────────────────────────
  { question: 'She said she ___ tired.', options: ['is', 'was', 'were', 'has been'], correctIndex: 1, explanation: 'Reported speech shifts present simple to past simple.' },
  { question: 'He told me he ___ come later.', options: ['will', 'would', 'can', 'should'], correctIndex: 1, explanation: '"Will" shifts to "would" in reported speech.' },
  { question: 'She asked me where I ___.', options: ['live', 'lived', 'living', 'lives'], correctIndex: 1, explanation: 'Reported questions shift the tense back.' },
  { question: 'He said he ___ the book.', options: ['has read', 'had read', 'have read', 'reads'], correctIndex: 1, explanation: 'Present perfect shifts to past perfect in reported speech.' },

  // ── MISCELLANEOUS ─────────────────────────────────────────
  { question: '___ is your favorite color?', options: ['Who', 'What', 'Where', 'When'], correctIndex: 1, explanation: '"What" is used to ask about things or preferences.' },
  { question: 'Either she or her friends ___ coming.', options: ['is', 'are', 'was', 'were'], correctIndex: 1, explanation: 'With "or", the verb agrees with the nearest subject (plural).' },
  { question: 'I wish I ___ taller.', options: ['am', 'was', 'were', 'be'], correctIndex: 2, explanation: '"I wish" + past subjunctive "were" for unreal present situations.' },
  { question: 'It\'s time we ___ home.', options: ['go', 'went', 'gone', 'going'], correctIndex: 1, explanation: '"It\'s time" + past simple to express something that should happen now.' },
  { question: 'He speaks English as well as ___ a native.', options: ['like', 'as', 'than', 'such'], correctIndex: 0, explanation: '"Like" is used to compare: speaks like a native.' },
  { question: 'She is used to ___ early.', options: ['wake', 'waking', 'woke', 'to wake'], correctIndex: 1, explanation: '"Used to + gerund" means accustomed to doing something.' },
];

export function getRandomQuestions(count: number): GrammarQuestion[] {
  const shuffled = shuffleArray(grammarQuestions);
  return shuffled.slice(0, count);
}
