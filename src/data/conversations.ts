import type { ConversationScenario } from '@/types/game';

// ConversationScenario: each scenario now has exactly 3 turns.
// Turn 1 = npcMessage + playerChoices (each choice has a 'response' that NPC says as turn 2)
// The game engine shows only 1 set of choices per turn (no doubling).
// We extend the type locally to support multi-turn.

export interface ConversationTurn {
  npcMessage: string;
  playerChoices: {
    text: string;
    score: number;
    response: string;        // NPC's follow-up after this choice
    nextTurnMessage?: string; // NPC's opener for the next turn (if any)
  }[];
}

export interface FullConversationScenario {
  id: string;
  title: string;
  turns: ConversationTurn[];
}

export const fullConversationScenarios: FullConversationScenario[] = [
  // ────────────────────────────────────────────────────────────────
  // 1. AT THE RESTAURANT
  // ────────────────────────────────────────────────────────────────
  {
    id: 'restaurant',
    title: 'At a Restaurant',
    turns: [
      {
        npcMessage: 'Welcome! Do you have a reservation with us tonight?',
        playerChoices: [
          { text: 'Yes, I have a reservation under Smith.', score: 20, response: 'Wonderful! Right this way, Mr. Smith.' },
          { text: 'No, but can you fit a table for two?', score: 15, response: 'Let me check availability for you.' },
          { text: 'Uh… maybe? I\'m not sure.', score: 5, response: 'No worries! How many guests tonight?' },
        ],
      },
      {
        npcMessage: 'Here is our menu. Can I start you off with something to drink?',
        playerChoices: [
          { text: 'A glass of sparkling water, please.', score: 20, response: 'Of course! I\'ll bring that right away.' },
          { text: 'What would you recommend?', score: 15, response: 'Our fresh-squeezed lemonade is very popular!' },
          { text: 'Nothing for now, thanks.', score: 10, response: 'No problem, take your time with the menu.' },
        ],
      },
      {
        npcMessage: 'Are you ready to order your main course?',
        playerChoices: [
          { text: 'Yes! I\'d like the grilled salmon with vegetables.', score: 20, response: 'Excellent choice! That comes with your choice of side.' },
          { text: 'Can I have a few more minutes to decide?', score: 15, response: 'Of course, take your time!' },
          { text: 'What\'s the cheapest dish you have?', score: 5, response: 'Our soup of the day is very affordable.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 2. JOB INTERVIEW
  // ────────────────────────────────────────────────────────────────
  {
    id: 'interview',
    title: 'Job Interview',
    turns: [
      {
        npcMessage: 'Good morning! Please have a seat. Could you tell me a little about yourself?',
        playerChoices: [
          { text: 'I\'m a motivated professional with 3 years of experience in marketing.', score: 20, response: 'That\'s very relevant! Tell me more.' },
          { text: 'I\'m passionate about this field and eager to contribute.', score: 15, response: 'Great attitude! We value enthusiasm here.' },
          { text: 'I like watching movies and playing video games…', score: 5, response: 'Let\'s focus more on your professional side.' },
        ],
      },
      {
        npcMessage: 'What do you consider to be your greatest strengths?',
        playerChoices: [
          { text: 'I\'m highly organised and perform well under pressure.', score: 20, response: 'Those are exactly the traits we look for.' },
          { text: 'I\'m a strong team player and a quick problem-solver.', score: 15, response: 'Excellent! Collaboration is key in this role.' },
          { text: 'Honestly, I\'m not sure. I\'m still figuring it out.', score: 5, response: 'That\'s okay — self-reflection is a good start.' },
        ],
      },
      {
        npcMessage: 'Where do you see yourself in five years?',
        playerChoices: [
          { text: 'I hope to grow into a senior role and lead projects here.', score: 20, response: 'That aligns well with our company\'s growth path!' },
          { text: 'I want to develop my skills and take on more responsibility.', score: 15, response: 'We appreciate people who are driven to improve.' },
          { text: 'Honestly, I just need a paycheck right now.', score: 0, response: '...Let\'s move on to the next question.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 3. AT THE HOTEL
  // ────────────────────────────────────────────────────────────────
  {
    id: 'hotel',
    title: 'Hotel Check-in',
    turns: [
      {
        npcMessage: 'Good evening! Welcome to Grand Hotel. How can I assist you?',
        playerChoices: [
          { text: 'I have a reservation. The name is Johnson.', score: 20, response: 'Let me pull that up — a deluxe room for two nights.' },
          { text: 'Do you have any rooms available for tonight?', score: 15, response: 'Yes, we have a standard room available. Would that suit you?' },
          { text: 'How much does a room cost here?', score: 10, response: 'Our rooms range from $80 to $250 per night.' },
        ],
      },
      {
        npcMessage: 'Would you like our breakfast package included?',
        playerChoices: [
          { text: 'Yes, please! What time is breakfast served?', score: 20, response: 'Breakfast is from 7 to 10 AM in our main dining room.' },
          { text: 'No thank you, we\'ll find somewhere nearby.', score: 15, response: 'Understood! There are many cafés on the next street.' },
          { text: 'Is it free?', score: 5, response: 'It\'s an add-on for $15 per person per day.' },
        ],
      },
      {
        npcMessage: 'Here is your room key. Is there anything else I can help with?',
        playerChoices: [
          { text: 'Could you recommend a good restaurant nearby?', score: 20, response: 'Absolutely! "La Bella" two blocks down is wonderful.' },
          { text: 'What time is checkout tomorrow?', score: 15, response: 'Checkout is at 11 AM. Enjoy your stay!' },
          { text: 'Just leave me alone, I\'m tired.', score: 0, response: 'Of course, rest well. Have a good night.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 4. ASKING FOR DIRECTIONS
  // ────────────────────────────────────────────────────────────────
  {
    id: 'directions',
    title: 'Asking for Directions',
    turns: [
      {
        npcMessage: 'Excuse me, do you need any help finding somewhere?',
        playerChoices: [
          { text: 'Yes! Could you tell me how to get to the train station?', score: 20, response: 'Sure! Go straight ahead and turn left at the traffic light.' },
          { text: 'I\'m a bit lost. I\'m looking for the museum.', score: 15, response: 'The museum is about 10 minutes east of here.' },
          { text: 'No thanks, I\'ll figure it out myself.', score: 5, response: 'Alright! Good luck finding your way.' },
        ],
      },
      {
        npcMessage: 'You\'ll see a big fountain — that\'s the main square. Is that near where you\'re going?',
        playerChoices: [
          { text: 'Yes, I think so! About how long will it take to walk?', score: 20, response: 'It\'s about a 10-minute walk. Enjoy the scenery!' },
          { text: 'Could I take a bus instead?', score: 15, response: 'Yes! Bus number 14 goes directly there.' },
          { text: 'I\'m not sure. I\'ll just use my phone.', score: 5, response: 'That works too! Google Maps is very reliable here.' },
        ],
      },
      {
        npcMessage: 'I hope you enjoy your visit! Is there anything else you need?',
        playerChoices: [
          { text: 'Thank you so much! You\'ve been very helpful.', score: 20, response: 'My pleasure! Have a wonderful day!' },
          { text: 'Do you know any good places to eat around here?', score: 15, response: 'The bakery around the corner is fantastic!' },
          { text: 'Yeah whatever, bye.', score: 0, response: '...Have a nice day.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 5. AT THE DOCTOR
  // ────────────────────────────────────────────────────────────────
  {
    id: 'doctor',
    title: 'At the Doctor',
    turns: [
      {
        npcMessage: 'Good morning! What seems to be the problem today?',
        playerChoices: [
          { text: 'I\'ve had a bad headache for the past three days.', score: 20, response: 'I see. Let me check your blood pressure and temperature.' },
          { text: 'I have a sore throat and a mild fever.', score: 15, response: 'Okay, how high was your temperature?' },
          { text: 'I don\'t know, I just feel terrible.', score: 10, response: 'Let\'s start with the basics. Any specific pain?' },
        ],
      },
      {
        npcMessage: 'I\'d like to run a few quick tests. Is that alright with you?',
        playerChoices: [
          { text: 'Of course, Doctor. Whatever you think is necessary.', score: 20, response: 'Perfect. This will only take a moment.' },
          { text: 'Yes, I want to know what\'s wrong.', score: 15, response: 'Good. We\'ll have results shortly.' },
          { text: 'Do I have to? Tests make me nervous.', score: 5, response: 'Don\'t worry, they\'re quick and painless.' },
        ],
      },
      {
        npcMessage: 'I\'m prescribing some medicine. Take it twice a day after meals. Do you have any questions?',
        playerChoices: [
          { text: 'Thank you. Should I come back for a follow-up?', score: 20, response: 'Yes, please visit me again next week to check progress.' },
          { text: 'Are there any side effects I should know about?', score: 15, response: 'It may cause slight drowsiness. Nothing to worry about.' },
          { text: 'Can I just drink tea instead?', score: 5, response: 'Please take the medicine as prescribed — it\'s important.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 6. SHOPPING
  // ────────────────────────────────────────────────────────────────
  {
    id: 'shopping',
    title: 'At the Store',
    turns: [
      {
        npcMessage: 'Hi there! Are you looking for anything in particular today?',
        playerChoices: [
          { text: 'Yes, I\'m looking for a blue shirt in size medium.', score: 20, response: 'Great choice! Let me show you our collection.' },
          { text: 'Just browsing for now, thank you.', score: 10, response: 'Take your time! Let me know if you need anything.' },
          { text: 'Something cheap.', score: 5, response: 'Our clearance section is at the back of the store.' },
        ],
      },
      {
        npcMessage: 'This is our latest collection. Would you like to try something on?',
        playerChoices: [
          { text: 'Yes, I\'d love to! Where\'s the fitting room?', score: 20, response: 'It\'s just around the corner on your right.' },
          { text: 'Do you have this in a different colour?', score: 15, response: 'We have this in navy, white, and olive green!' },
          { text: 'No, I\'ll just take a guess on the size.', score: 5, response: 'Our return policy is 14 days, just in case!' },
        ],
      },
      {
        npcMessage: 'Are you ready to check out?',
        playerChoices: [
          { text: 'Yes! Do you accept credit cards?', score: 20, response: 'We accept all major cards and digital payments.' },
          { text: 'Can I get a discount if I buy two items?', score: 15, response: 'Today we have a buy-2-get-10%-off promotion!' },
          { text: 'How much is this?', score: 10, response: 'That\'s $35. Would you like to proceed?' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 7. AT THE AIRPORT
  // ────────────────────────────────────────────────────────────────
  {
    id: 'airport',
    title: 'At the Airport',
    turns: [
      {
        npcMessage: 'Good morning! Can I see your passport and boarding pass, please?',
        playerChoices: [
          { text: 'Of course! Here you go.', score: 20, response: 'Thank you! Your flight to London is on time.' },
          { text: 'Sure, just a moment.', score: 15, response: 'No worries, take your time.' },
          { text: 'I think I left them in my bag somewhere...', score: 5, response: 'Please find them quickly, boarding closes soon.' },
        ],
      },
      {
        npcMessage: 'Do you have any liquids over 100ml in your carry-on?',
        playerChoices: [
          { text: 'No, I\'ve packed everything according to the rules.', score: 20, response: 'Perfect! You can proceed to the gate.' },
          { text: 'I have a water bottle — is that okay?', score: 15, response: 'If it\'s under 100ml, that\'s fine. Otherwise please discard it.' },
          { text: 'I\'m not sure, can you check?', score: 5, response: 'Yes, please put your bag through the scanner.' },
        ],
      },
      {
        npcMessage: 'Your gate is D12. Boarding starts in 20 minutes. Have a pleasant flight!',
        playerChoices: [
          { text: 'Thank you so much! Could you point me to the gate?', score: 20, response: 'Of course — turn left after security and follow the signs.' },
          { text: 'Thank you. Is there a lounge I can use?', score: 15, response: 'Yes, there\'s a lounge at Gate D. Enjoy!' },
          { text: 'Okay.', score: 5, response: 'Safe travels!' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 8. AT THE CAFÉ
  // ────────────────────────────────────────────────────────────────
  {
    id: 'cafe',
    title: 'At the Café',
    turns: [
      {
        npcMessage: 'Hi there! What can I get for you today?',
        playerChoices: [
          { text: 'A large latte with oat milk, please.', score: 20, response: 'Great choice! Would you like anything else?' },
          { text: 'What\'s your most popular drink?', score: 15, response: 'Our caramel macchiato is a fan favourite!' },
          { text: 'Just a coffee.', score: 5, response: 'Sure! What size — small, medium, or large?' },
        ],
      },
      {
        npcMessage: 'Would you like that for here or to go?',
        playerChoices: [
          { text: 'For here, please. I\'ll be working for a while.', score: 20, response: 'Great! We have free Wi-Fi too — the password is on the receipt.' },
          { text: 'To go, if you don\'t mind.', score: 15, response: 'No problem! I\'ll put it in a takeaway cup.' },
          { text: 'Whatever is easiest.', score: 5, response: 'I\'ll do to go then. It\'s faster!' },
        ],
      },
      {
        npcMessage: 'That\'s £4.50. How would you like to pay?',
        playerChoices: [
          { text: 'By card, please.', score: 20, response: 'Perfect — just tap your card here.' },
          { text: 'Cash. Here\'s a £5 note.', score: 15, response: 'And here\'s your 50p change. Enjoy your drink!' },
          { text: 'Can I pay with my phone?', score: 15, response: 'Yes! Apple Pay and Google Pay are both accepted.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 9. AT THE PHARMACY
  // ────────────────────────────────────────────────────────────────
  {
    id: 'pharmacy',
    title: 'At the Pharmacy',
    turns: [
      {
        npcMessage: 'Hello! How can I help you today?',
        playerChoices: [
          { text: 'I have a prescription from my doctor.', score: 20, response: 'Of course! Let me check that for you.' },
          { text: 'I have a terrible headache. What do you recommend?', score: 15, response: 'Paracetamol or ibuprofen would help. Any allergies?' },
          { text: 'I\'m not feeling well.', score: 5, response: 'I\'m sorry to hear that. Can you describe your symptoms?' },
        ],
      },
      {
        npcMessage: 'Are you currently taking any other medication?',
        playerChoices: [
          { text: 'Yes, blood pressure medication. Is that a problem?', score: 20, response: 'Good that you mentioned it! Let me check for interactions.' },
          { text: 'No, I\'m not on anything else.', score: 15, response: 'Perfect. This medication should be safe for you.' },
          { text: 'I\'m not sure.', score: 5, response: 'Please check with your doctor before mixing medications.' },
        ],
      },
      {
        npcMessage: 'Take two tablets twice a day with food. Do you have any questions?',
        playerChoices: [
          { text: 'Should I finish the whole course even if I feel better?', score: 20, response: 'Absolutely! Always complete the full course.' },
          { text: 'Can I drink alcohol while taking these?', score: 15, response: 'It\'s best to avoid alcohol with this medication.' },
          { text: 'Okay, thanks.', score: 5, response: 'Feel better soon!' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 10. AT THE BANK
  // ────────────────────────────────────────────────────────────────
  {
    id: 'bank',
    title: 'At the Bank',
    turns: [
      {
        npcMessage: 'Good afternoon! How can I assist you today?',
        playerChoices: [
          { text: 'I\'d like to open a savings account, please.', score: 20, response: 'Excellent! You\'ll need a photo ID and proof of address.' },
          { text: 'I need to transfer money to an overseas account.', score: 15, response: 'Of course. Do you have the recipient\'s IBAN number?' },
          { text: 'I lost my debit card.', score: 10, response: 'I\'m sorry to hear that! I\'ll block it immediately and issue a new one.' },
        ],
      },
      {
        npcMessage: 'For security, could I ask a few verification questions?',
        playerChoices: [
          { text: 'Of course, I understand. Go ahead.', score: 20, response: 'Thank you. What\'s your date of birth?' },
          { text: 'Sure, I appreciate you keeping things secure.', score: 15, response: 'Exactly! Your security is our priority.' },
          { text: 'Is that really necessary?', score: 5, response: 'Yes, it\'s required to protect your account.' },
        ],
      },
      {
        npcMessage: 'Everything is set up. Is there anything else I can help you with?',
        playerChoices: [
          { text: 'Yes, what are the interest rates on this account?', score: 20, response: 'Currently 2.5% per annum. Details are in your welcome pack.' },
          { text: 'No, that\'s everything. Thank you for your help!', score: 15, response: 'My pleasure! Have a lovely day.' },
          { text: 'Can I get a pen?', score: 5, response: 'Ha! Of course. Here you go.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 11. MAKING A PHONE CALL
  // ────────────────────────────────────────────────────────────────
  {
    id: 'phone_call',
    title: 'Making a Phone Call',
    turns: [
      {
        npcMessage: 'Hello, this is Green Valley Restaurant. How can I help?',
        playerChoices: [
          { text: 'Hi! I\'d like to make a reservation for this evening, please.', score: 20, response: 'Certainly! How many guests will be joining you?' },
          { text: 'Hello, do you have any tables available for tonight?', score: 15, response: 'We do! How many people is it for?' },
          { text: 'Yeah, I want to eat there tonight.', score: 5, response: 'Alright! For how many people?' },
        ],
      },
      {
        npcMessage: 'We have availability at 7 PM or 8:30 PM. Which would you prefer?',
        playerChoices: [
          { text: 'Seven o\'clock would be perfect, thank you.', score: 20, response: 'Wonderful! And may I take your name?' },
          { text: 'Could we do 7:30 instead?', score: 15, response: 'Let me check... yes, 7:30 works! Your name, please?' },
          { text: 'Uh... seven, I guess.', score: 5, response: 'Seven it is. Name, please?' },
        ],
      },
      {
        npcMessage: 'Perfect, Mr. Johnson, we have you down for 7 PM, table for four. We\'ll see you then!',
        playerChoices: [
          { text: 'Wonderful! Could you please confirm that by email?', score: 20, response: 'Of course! What\'s your email address?' },
          { text: 'Great, thank you. Is there a dress code?', score: 15, response: 'Smart casual is recommended. See you tonight!' },
          { text: 'Okay, bye.', score: 5, response: 'See you tonight!' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 12. MEETING A NEW NEIGHBOUR
  // ────────────────────────────────────────────────────────────────
  {
    id: 'neighbour',
    title: 'Meeting a New Neighbour',
    turns: [
      {
        npcMessage: 'Hi! I just moved in next door. I\'m Sarah. Nice to meet you!',
        playerChoices: [
          { text: 'Welcome to the neighbourhood! I\'m Alex. Great to meet you too!', score: 20, response: 'Thank you so much! Do you know where the nearest supermarket is?' },
          { text: 'Hello! I\'m Alex. Let me know if you need anything.', score: 15, response: 'That\'s so kind! I might take you up on that.' },
          { text: 'Oh, hi.', score: 5, response: '...Is it a busy time? I can come back.' },
        ],
      },
      {
        npcMessage: 'Do you have any recommendations for places to eat around here?',
        playerChoices: [
          { text: 'Absolutely! There\'s a fantastic Thai place just two blocks away.', score: 20, response: 'Oh, I love Thai food! I\'ll definitely try it.' },
          { text: 'The café on Main Street is very popular for brunch.', score: 15, response: 'Perfect, I\'ll check it out this weekend!' },
          { text: 'Not really.', score: 5, response: '...Okay, I\'ll figure it out on my own.' },
        ],
      },
      {
        npcMessage: 'This is lovely! By the way, are there any neighbourhood rules I should know about?',
        playerChoices: [
          { text: 'Bins go out on Thursday nights. Noise should be kept down after 10 PM.', score: 20, response: 'Great to know! I\'ll make sure to follow those.' },
          { text: 'Just be respectful of everyone and you\'ll fit right in!', score: 15, response: 'That sounds easy enough. Thanks for the tip!' },
          { text: 'I\'m not sure.', score: 5, response: 'No worries, I\'ll ask around. Thanks anyway!' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 13. AT THE LIBRARY
  // ────────────────────────────────────────────────────────────────
  {
    id: 'library',
    title: 'At the Library',
    turns: [
      {
        npcMessage: 'Welcome to the city library! How can I help you?',
        playerChoices: [
          { text: 'I\'m looking for a book on English grammar. Could you point me in the right direction?', score: 20, response: 'Of course! Language books are in Section C, on the second floor.' },
          { text: 'I\'d like to get a library card, please.', score: 15, response: 'Wonderful! I\'ll just need a form of ID and proof of address.' },
          { text: 'Do you have free Wi-Fi?', score: 5, response: 'Yes, the password is on the board at the entrance.' },
        ],
      },
      {
        npcMessage: 'Do you have a library card already?',
        playerChoices: [
          { text: 'Yes, here it is.', score: 20, response: 'Perfect! You can borrow up to 5 books for 3 weeks.' },
          { text: 'No, I\'m a new member. Could I sign up today?', score: 15, response: 'Absolutely! It only takes a few minutes.' },
          { text: 'I might have lost it.', score: 5, response: 'No worries — I can issue a replacement for a small fee.' },
        ],
      },
      {
        npcMessage: 'Here are your books. They\'re due back in three weeks. Is there anything else?',
        playerChoices: [
          { text: 'Yes, could you recommend any good English novels for intermediate learners?', score: 20, response: 'I\'d suggest "The Alchemist" or "Charlotte\'s Web" — both are wonderful!' },
          { text: 'No, that\'s everything. Thank you so much!', score: 15, response: 'You\'re very welcome. Happy reading!' },
          { text: 'Can I renew online?', score: 10, response: 'Yes! Just log in to the library website with your card number.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 14. APOLOGISING
  // ────────────────────────────────────────────────────────────────
  {
    id: 'apologising',
    title: 'Apologising',
    turns: [
      {
        npcMessage: 'I can\'t believe you forgot about our meeting! I waited for an hour.',
        playerChoices: [
          { text: 'I\'m so sorry, I completely lost track of time. That was unacceptable of me.', score: 20, response: 'I appreciate the apology. Please make sure it doesn\'t happen again.' },
          { text: 'I\'m really sorry, something urgent came up and I should have called you.', score: 15, response: 'Next time, please let me know. I\'d have understood.' },
          { text: 'Sorry, I forgot.', score: 5, response: 'A little more explanation would be helpful.' },
        ],
      },
      {
        npcMessage: 'This is the second time this month. How can I trust you?',
        playerChoices: [
          { text: 'You\'re absolutely right. I will put all our meetings in my calendar immediately.', score: 20, response: 'That\'s a good plan. I\'m willing to give you another chance.' },
          { text: 'I understand your frustration. I will be more organised going forward.', score: 15, response: 'I hope so. Let\'s reschedule and try again.' },
          { text: 'I\'ll try to do better.', score: 5, response: 'I hope you mean that.' },
        ],
      },
      {
        npcMessage: 'Alright. Let\'s reschedule for next Tuesday. Does that work?',
        playerChoices: [
          { text: 'Yes, absolutely. I\'ve already added it to my calendar right now.', score: 20, response: 'Great! I\'ll send a confirmation email.' },
          { text: 'Tuesday works perfectly. And thank you for being understanding.', score: 15, response: 'Of course. We all make mistakes sometimes.' },
          { text: 'Sure.', score: 5, response: 'Please be there this time.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 15. COMPLAINING POLITELY
  // ────────────────────────────────────────────────────────────────
  {
    id: 'complaining',
    title: 'Complaining Politely',
    turns: [
      {
        npcMessage: 'Good evening! Is everything to your satisfaction?',
        playerChoices: [
          { text: 'I\'m afraid there\'s a slight problem with my order. My steak is well-done but I asked for medium rare.', score: 20, response: 'I sincerely apologise! I\'ll have the kitchen prepare a new one immediately.' },
          { text: 'The food is lovely, but I ordered over 40 minutes ago and haven\'t received my meal.', score: 15, response: 'I\'m so sorry for the delay! I\'ll check with the kitchen right away.' },
          { text: 'This is wrong!', score: 5, response: 'I\'m sorry to hear that. Could you tell me what the issue is?' },
        ],
      },
      {
        npcMessage: 'I truly apologise for the inconvenience. What can we do to make this right?',
        playerChoices: [
          { text: 'A replacement dish and perhaps a small discount would be appreciated.', score: 20, response: 'Absolutely, and we\'ll also offer you a complimentary dessert.' },
          { text: 'Just a replacement will be fine, thank you.', score: 15, response: 'Of course! It\'ll be ready in 10 minutes.' },
          { text: 'I want a full refund.', score: 5, response: 'I understand. Let me speak with the manager for you.' },
        ],
      },
      {
        npcMessage: 'Your replacement meal is here. I hope this makes up for the inconvenience.',
        playerChoices: [
          { text: 'Thank you so much. I appreciate how professionally you handled this.', score: 20, response: 'Thank you for your patience and understanding!' },
          { text: 'This looks great, thank you.', score: 15, response: 'I\'m glad! Enjoy your evening.' },
          { text: 'It\'s fine.', score: 5, response: 'I hope you enjoy the rest of your meal.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 16. AT THE POST OFFICE
  // ────────────────────────────────────────────────────────────────
  {
    id: 'post_office',
    title: 'At the Post Office',
    turns: [
      {
        npcMessage: 'Next, please! How can I help you?',
        playerChoices: [
          { text: 'I\'d like to send this parcel to Australia, please.', score: 20, response: 'Of course! Standard or express delivery?' },
          { text: 'Could you tell me how long a letter takes to reach Japan?', score: 15, response: 'Standard airmail typically takes 7-10 business days.' },
          { text: 'How much does it cost to post something?', score: 10, response: 'That depends on the size and destination. Do you have the item with you?' },
        ],
      },
      {
        npcMessage: 'Express delivery to Australia takes 3-5 days and costs £18. Is that okay?',
        playerChoices: [
          { text: 'Yes, that\'s fine. I need it to arrive by the weekend.', score: 20, response: 'In that case, express is your best option. Shall I process it?' },
          { text: 'That\'s a little expensive. What\'s the standard cost?', score: 15, response: 'Standard is £8 but takes up to 2 weeks.' },
          { text: 'Okay.', score: 5, response: 'Great, let me weigh it for you.' },
        ],
      },
      {
        npcMessage: 'Here\'s your tracking number. Is there anything else?',
        playerChoices: [
          { text: 'Yes, could I also buy some stamps, please?', score: 20, response: 'Of course! How many would you like?' },
          { text: 'No, that\'s everything. Thank you for your help!', score: 15, response: 'You\'re welcome! Have a great day.' },
          { text: 'Will I get a notification when it arrives?', score: 10, response: 'Yes, you\'ll receive an email once it\'s been delivered.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 17. AT THE GYM
  // ────────────────────────────────────────────────────────────────
  {
    id: 'gym',
    title: 'At the Gym',
    turns: [
      {
        npcMessage: 'Hi! Are you a new member or are you interested in joining?',
        playerChoices: [
          { text: 'I\'m thinking about joining. Could you tell me about your membership options?', score: 20, response: 'Absolutely! We have monthly, quarterly, and annual plans.' },
          { text: 'I\'m already a member. I just need a guest pass for my friend.', score: 15, response: 'No problem! Members are allowed one guest per visit.' },
          { text: 'What do you have here?', score: 5, response: 'We have a full gym, pool, classes, and a sauna.' },
        ],
      },
      {
        npcMessage: 'The monthly plan is £30. It includes access to all equipment and group classes. What do you think?',
        playerChoices: [
          { text: 'That sounds great! Does it include personal training sessions?', score: 20, response: 'PT sessions are separate, but we have great packages available.' },
          { text: 'Is there a trial period I could try first?', score: 15, response: 'Yes! We offer a 3-day free trial. Would you like to start today?' },
          { text: 'Is that the cheapest option?', score: 5, response: 'We have a student discount too. Do you have a student ID?' },
        ],
      },
      {
        npcMessage: 'Wonderful! I\'ll get you set up. Any fitness goals I should note for your profile?',
        playerChoices: [
          { text: 'I\'d like to build muscle and improve my overall fitness level.', score: 20, response: 'Perfect! I\'ll recommend our strength training classes for you.' },
          { text: 'Mainly weight loss and improving my endurance.', score: 15, response: 'Great! Our cardio and HIIT classes would be ideal.' },
          { text: 'I just want to stay healthy.', score: 10, response: 'A good all-round goal! We\'ll create a balanced plan for you.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 18. AT A PARTY
  // ────────────────────────────────────────────────────────────────
  {
    id: 'party',
    title: 'At a Party',
    turns: [
      {
        npcMessage: 'Hey! I don\'t think we\'ve met. I\'m Tom. Great party, right?',
        playerChoices: [
          { text: 'Hi Tom! I\'m Alex. Yes, it\'s amazing! How do you know the host?', score: 20, response: 'We went to university together! And you?' },
          { text: 'Hi! I\'m Alex. The music is great, isn\'t it?', score: 15, response: 'I know! The DJ is fantastic. Do you come to many parties like this?' },
          { text: 'Hi.', score: 5, response: '...So, where are you from?' },
        ],
      },
      {
        npcMessage: 'I work in marketing. What about you? What do you do?',
        playerChoices: [
          { text: 'I\'m a software engineer. I actually build apps in my spare time too.', score: 20, response: 'That\'s so cool! I\'ve always wanted to learn coding.' },
          { text: 'I\'m studying English at university. It\'s going really well!', score: 15, response: 'Oh interesting! Is it your first language?' },
          { text: 'I have a job.', score: 5, response: '...What kind of job?' },
        ],
      },
      {
        npcMessage: 'Hey, a group of us are heading to another party later. Would you like to join us?',
        playerChoices: [
          { text: 'That sounds like fun! I\'d love to come. What time are you heading off?', score: 20, response: 'Around midnight. I\'ll introduce you to the others before we go!' },
          { text: 'Thanks for the invite! I might need to check if I\'m free.', score: 15, response: 'Of course! Let me give you my number.' },
          { text: 'I\'ll think about it.', score: 5, response: 'Sure, no pressure. We\'ll be here for a while.' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 19. BOOKING A TOUR
  // ────────────────────────────────────────────────────────────────
  {
    id: 'booking_tour',
    title: 'Booking a Tour',
    turns: [
      {
        npcMessage: 'Hello! Welcome to City Explorer Tours. Are you looking for something specific?',
        playerChoices: [
          { text: 'Yes! I\'d love a half-day tour of the historical centre.', score: 20, response: 'Excellent choice! We have tours at 9 AM and 2 PM.' },
          { text: 'What tours do you recommend for a first-time visitor?', score: 15, response: 'Our Classic City Tour is perfect — it covers all the main sights in 3 hours.' },
          { text: 'What\'s available?', score: 5, response: 'We offer walking tours, bus tours, and boat tours. Any preference?' },
        ],
      },
      {
        npcMessage: 'The 9 AM tour includes a guide, headset, and a complimentary map. It\'s £25 per person.',
        playerChoices: [
          { text: 'That sounds great! I\'d like two tickets, please.', score: 20, response: 'Perfect! That\'s £50 total. Cash or card?' },
          { text: 'Do you offer a student discount?', score: 15, response: 'Yes! With a valid student ID, it\'s 20% off.' },
          { text: 'Is the tour in English?', score: 10, response: 'Yes, and we also have guides in French, Spanish, and Mandarin!' },
        ],
      },
      {
        npcMessage: 'All booked! Please meet at the Town Hall steps at 8:50 AM. Any questions?',
        playerChoices: [
          { text: 'What should I wear? Is it suitable for all weather?', score: 20, response: 'We recommend comfortable shoes and bringing a light jacket just in case.' },
          { text: 'Is it wheelchair accessible?', score: 15, response: 'Yes, all our tours are fully accessible. Thank you for asking!' },
          { text: 'No, I\'m all good. Thank you!', score: 10, response: 'See you tomorrow morning. Enjoy the tour!' },
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  // 20. AT THE DENTIST
  // ────────────────────────────────────────────────────────────────
  {
    id: 'dentist',
    title: 'At the Dentist',
    turns: [
      {
        npcMessage: 'Hello! Come on in. What brings you in today?',
        playerChoices: [
          { text: 'I\'ve had a sharp pain in my upper right tooth for two days.', score: 20, response: 'I see. Let me take a look. Open wide, please.' },
          { text: 'I\'m here for my routine check-up.', score: 15, response: 'Great! Regular check-ups are so important. Let\'s get started.' },
          { text: 'My tooth hurts.', score: 5, response: 'Can you point to which tooth it is?' },
        ],
      },
      {
        npcMessage: 'It looks like you have a small cavity. I recommend a filling. Is that okay?',
        playerChoices: [
          { text: 'Yes, of course. How long will the procedure take?', score: 20, response: 'About 30 minutes. You\'ll be numb so you won\'t feel any pain.' },
          { text: 'Will it hurt?', score: 15, response: 'I\'ll apply local anaesthetic first, so not at all!' },
          { text: 'Do I have to? Can I just take painkillers?', score: 5, response: 'Painkillers help short-term, but the cavity will get worse without treatment.' },
        ],
      },
      {
        npcMessage: 'All done! Avoid hard or cold foods for a few hours. Any questions?',
        playerChoices: [
          { text: 'Thank you! When should I come back for a follow-up?', score: 20, response: 'In six months for your next check-up. I\'ll book it now if you\'d like.' },
          { text: 'How long until the numbness wears off?', score: 15, response: 'Usually within 2–3 hours. Avoid hot drinks until then.' },
          { text: 'Thanks, bye.', score: 5, response: 'Take care! Remember to floss!' },
        ],
      },
    ],
  },
];

// Backwards-compatible shim for the old ConversationScenario type
export const conversationScenarios: ConversationScenario[] = fullConversationScenarios.map(s => ({
  id: s.id,
  title: s.title,
  npcMessage: s.turns[0].npcMessage,
  playerChoices: s.turns[0].playerChoices,
}));
