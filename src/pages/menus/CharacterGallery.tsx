import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, X, Sparkles, Lock } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';

interface Character {
  id: string;
  name: string;
  role: string;
  description: string;
  personality: string[];
  image: string;
  color: string;
  unlockCondition: string;
}

const characters: Character[] = [
  {
    id: 'lexi',
    name: 'Lexi',
    role: 'English Guide',
    description: 'Your main companion throughout the Language World. Lexi is a friendly and knowledgeable guide who helps you navigate through all the challenges. She believes in your potential to master English.',
    personality: ['Friendly', 'Cheerful', 'Intelligent', 'Supportive'],
    image: '/images/characters/lexi-normal.png',
    color: '#9B4DCA',
    unlockCondition: 'Meet Lexi in the Intro',
  },
  {
    id: 'voca',
    name: 'Voca',
    role: 'Vocabulary Fairy',
    description: 'An energetic fairy who knows every word in the Language World. Voca loves word games and puzzles. She guards the Vocabulary Gate and teaches new words through fun challenges.',
    personality: ['Energetic', 'Playful', 'Knowledgeable'],
    image: '/images/characters/voca-normal.png',
    color: '#FF69B4',
    unlockCondition: 'Complete Level 1',
  },
  {
    id: 'gram',
    name: 'Gram',
    role: 'Grammar Guardian',
    description: 'A serious but caring guardian who protects the rules of grammar. Gram may seem strict, but he only wants to help you build a strong foundation in English grammar.',
    personality: ['Serious', 'Logical', 'Dedicated'],
    image: '/images/characters/gram-normal.png',
    color: '#4488FF',
    unlockCondition: 'Complete Level 2',
  },
  {
    id: 'echo',
    name: 'Echo',
    role: 'Conversation Spirit',
    description: 'A calm and ethereal spirit who teaches the art of conversation. Echo believes that communication is about more than just words - it\'s about understanding and connection.',
    personality: ['Calm', 'Helpful', 'Wise'],
    image: '/images/characters/echo-normal.png',
    color: '#00E5FF',
    unlockCondition: 'Complete Level 3',
  },
  {
    id: 'shadow-error',
    name: 'Shadow Error',
    role: 'Final Boss',
    description: 'The embodiment of language corruption. Shadow Error spreads grammatical mistakes and vocabulary confusion throughout the Language World. Only a true language master can defeat it.',
    personality: ['Arrogant', 'Mysterious', 'Powerful'],
    image: '/images/characters/shadow-error.png',
    color: '#FF00FF',
    unlockCondition: 'Reach the Final Boss',
  },
];

export default function CharacterGallery() {
  const { state, goBack } = useGame();
  const { playSound } = useSoundManager();
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);

  const isUnlocked = (charId: string) => {
    switch (charId) {
      case 'lexi': return true;
      case 'voca': return state.player.completedLevels.includes(1);
      case 'gram': return state.player.completedLevels.includes(2);
      case 'echo': return state.player.completedLevels.includes(3);
      case 'shadow-error': return state.player.completedLevels.includes(5) || state.screen === 'boss';
      default: return false;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#9B4DCA]/10 to-[#2B203C]" />

      <div className="relative z-10 min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 md:mb-8">
          <button
            onClick={() => {
              playSound('click');
              goBack();
            }}
            className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">
              <span className="text-[#9B4DCA]">Character</span> Gallery
            </h1>
            <p className="text-white/50 text-sm">Meet the inhabitants of the Language World</p>
          </div>
        </div>

        {/* Character Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6 w-full">
          {characters.map((character, index) => {
            const unlocked = isUnlocked(character.id);

            return (
              <motion.button
                key={character.id}
                onClick={() => {
                  if (unlocked) {
                    playSound('click');
                    setSelectedChar(character);
                  } else {
                    playSound('error');
                  }
                }}
                className={`glass-panel rounded-2xl md:rounded-3xl p-3 md:p-4 text-center transition-all ${
                  unlocked ? 'hover:scale-105 cursor-pointer' : 'opacity-50 cursor-not-allowed'
                }`}
                style={{ borderColor: unlocked ? `${character.color}40` : 'transparent' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="relative mb-3">
                  {unlocked ? (
                    <img
                      src={character.image}
                      alt={character.name}
                      className="w-16 h-16 md:w-24 md:h-24 object-cover rounded-xl md:rounded-2xl mx-auto"
                      style={{ border: `3px solid ${character.color}` }}
                    />
                  ) : (
                    <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl md:rounded-2xl mx-auto bg-white/5 flex items-center justify-center">
                      <Lock className="w-10 h-10 text-white/20" />
                    </div>
                  )}
                </div>
                <p className={`font-bold ${unlocked ? 'text-white' : 'text-white/30'}`}>
                  {unlocked ? character.name : '???'}
                </p>
                <p className="text-white/40 text-xs">{unlocked ? character.role : 'Locked'}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Character Detail Modal */}
      <AnimatePresence>
        {selectedChar && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              playSound('click');
              setSelectedChar(null);
            }}
          >
            <motion.div
              className="glass-panel rounded-3xl p-6 max-w-md w-full"
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  playSound('click');
                  setSelectedChar(null);
                }}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center">
                <img
                  src={selectedChar.image}
                  alt={selectedChar.name}
                  className="w-32 h-32 object-cover rounded-3xl mx-auto mb-4"
                  style={{ border: `4px solid ${selectedChar.color}`, boxShadow: `0 0 30px ${selectedChar.color}40` }}
                />
                <h2 className="text-2xl font-black text-white mb-1">{selectedChar.name}</h2>
                <p style={{ color: selectedChar.color }} className="font-semibold mb-4">
                  {selectedChar.role}
                </p>

                <p className="text-white/70 text-sm mb-4 leading-relaxed">
                  {selectedChar.description}
                </p>

                <div className="flex flex-wrap gap-2 justify-center mb-4">
                  {selectedChar.personality.map((trait) => (
                    <span
                      key={trait}
                      className="px-3 py-1 rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: `${selectedChar.color}30`, border: `1px solid ${selectedChar.color}60` }}
                    >
                      {trait}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-center gap-2 text-white/40 text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>{selectedChar.unlockCondition}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
