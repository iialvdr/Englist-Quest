import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Star, ChevronLeft, Swords, MessageCircle, BookOpen, Puzzle, KeyRound, Crown, Lightbulb, Shield, Timer } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import type { GameScreen } from '@/types/game';

const levels = [
  { id: 1, name: 'Vocabulary Gate', description: 'Master words with Wordle puzzles', icon: BookOpen, color: '#FF69B4', guide: 'Voca', guideImg: '/images/characters/voca-normal.png' },
  { id: 2, name: 'Grammar Defense', description: 'Battle grammar monsters', icon: Swords, color: '#4488FF', guide: 'Gram', guideImg: '/images/characters/gram-normal.png' },
  { id: 3, name: 'Conversation', description: 'Practice real conversations', icon: MessageCircle, color: '#00E5FF', guide: 'Echo', guideImg: '/images/characters/echo-normal.png' },
  { id: 4, name: 'Story Adventure', description: 'Choose your own path', icon: BookOpen, color: '#9B4DCA', guide: 'Lexi', guideImg: '/images/characters/lexi-normal.png' },
  { id: 5, name: 'Escape Room', description: 'Solve all puzzle types', icon: Puzzle, color: '#FFE082', guide: 'Lexi', guideImg: '/images/characters/lexi-normal.png' },
  { id: 6, name: 'Shadow Error', description: 'The final boss battle!', icon: Crown, color: '#FF0000', guide: 'Shadow Error', guideImg: '/images/characters/shadow-error.png' },
];

export default function LevelSelect() {
  const { state, navigateTo, goBack, dispatch } = useGame();
  const { playSound } = useSoundManager();
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
  const { completedLevels, levelScores, levelStars } = state.player;

  const isLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true;
    if (levelId === 6) {
      // Boss requires ALL levels 1-5 completed with 3 stars
      return [1, 2, 3, 4, 5].every(id => (levelStars?.[id] || 0) >= 3);
    }
    return completedLevels.includes(levelId - 1);
  };

  const getLevelScore = (levelId: number) => levelScores[levelId] || 0;

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: 'url(/images/backgrounds/study-room.jpg)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-transparent to-[#2B203C]" />

      {/* Content */}
      <div className="relative z-10 min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 md:mb-8">
          <motion.button
            onClick={() => {
              playSound('click');
              goBack();
            }}
            className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft className="w-6 h-6" />
          </motion.button>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">
              Select <span className="text-[#9B4DCA]">Level</span>
            </h1>
            <p className="text-white/60 text-sm">Choose your challenge</p>
          </div>
        </div>

        {/* Player Stats */}
        <motion.div
          className="glass-panel rounded-2xl p-3 md:p-4 mb-4 md:mb-8 flex items-center gap-4 w-full"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#FFE082]" />
            <span className="text-white font-bold">{state.player.score}</span>
          </div>
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#00E5FF]" />
            <span className="text-white font-bold">Level {state.player.level}</span>
          </div>
          <div className="flex-1">
            <div className="xp-bar-container">
              <motion.div
                className="xp-bar-fill"
                animate={{ width: `${Math.min(100, (state.player.xp / (state.player.level * 100)) * 100)}%` }}
              />
            </div>
            <p className="text-white/50 text-xs mt-1">{state.player.xp} XP</p>
          </div>
        </motion.div>

        {/* Inventory */}
        <motion.div
          className="flex gap-3 mb-4 md:mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-bold">{state.player.inventory?.hints || 0}</span>
          </div>
          <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <span className="text-white font-bold">{state.player.inventory?.shields || 0}</span>
          </div>
          <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-2">
            <Timer className="w-5 h-5 text-purple-400" />
            <span className="text-white font-bold">{state.player.inventory?.freezes || 0}</span>
          </div>
        </motion.div>

        {/* Level Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6 w-full">
          {levels.map((level, index) => {
            const unlocked = isLevelUnlocked(level.id);
            const completed = completedLevels.includes(level.id);
            const score = getLevelScore(level.id);

            return (
              <motion.button
                key={level.id}
                onClick={() => {
                  if (unlocked) {
                    playSound('click');
                    setSelectedLevelId(level.id);
                  }
                }}
                className={`relative rounded-2xl md:rounded-3xl p-4 md:p-6 text-left transition-all duration-300 border-2 ${
                  unlocked
                    ? 'hover:scale-[1.02] hover:shadow-lg cursor-pointer'
                    : 'opacity-60 cursor-not-allowed'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${level.color}20 0%, ${level.color}10 100%)`,
                  borderColor: unlocked ? `${level.color}60` : '#333',
                }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={unlocked ? { y: -5 } : {}}
                whileTap={unlocked ? { scale: 0.98 } : {}}
              >
                {/* Level Number Badge */}
                <div
                  className="absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-lg"
                  style={{ backgroundColor: level.color }}
                >
                  {level.id === 6 ? 'B' : level.id}
                </div>

                {/* Lock Overlay */}
                {!unlocked && (
                  <div className="absolute inset-0 rounded-3xl bg-black/50 flex flex-col items-center justify-center z-10 gap-2">
                    <Lock className="w-10 h-10 text-white/50" />
                    {level.id === 6 && (
                      <div className="text-center px-4">
                        <p className="text-white/70 text-xs font-bold">
                          ⭐⭐⭐ Required on all levels
                        </p>
                        <p className="text-white/50 text-xs mt-1">
                          {[1,2,3,4,5].filter(id => (levelStars?.[id] || 0) >= 3).length} / 5 completed
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Completed Badge & Stars */}
                {completed && (
                  <div className="absolute top-3 right-12 flex gap-1">
                    {[1, 2, 3].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          (state.player.levelStars?.[level.id] || 0) >= star
                            ? 'text-[#FFE082] fill-[#FFE082]'
                            : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Content */}
                <div className="flex items-start gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: `${level.color}30` }}
                  >
                    <level.icon className="w-7 h-7" style={{ color: level.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-lg">{level.name}</h3>
                    <p className="text-white/60 text-sm">{level.description}</p>
                    {score > 0 && (
                      <p className="text-[#FFE082] text-sm mt-1 font-semibold">
                        Best Score: {score}
                      </p>
                    )}
                  </div>
                </div>

                {/* Guide Preview */}
                {unlocked && (
                  <div className="mt-4 flex items-center gap-2">
                    <img
                      src={level.guideImg}
                      alt={level.guide}
                      className="w-8 h-8 rounded-full object-cover"
                      style={{ border: `2px solid ${level.color}` }}
                    />
                    <span className="text-white/60 text-xs">Guide: {level.guide}</span>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Story Recap Button */}
        <motion.button
          onClick={() => {
            playSound('click');
            navigateTo('intro');
          }}
          className="mt-6 mx-auto block px-6 py-3 rounded-2xl bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all text-sm"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Replay Story Intro
        </motion.button>
      </div>

      {/* Difficulty Selection Modal */}
      <AnimatePresence>
        {selectedLevelId !== null && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              playSound('click');
              setSelectedLevelId(null);
            }}
          >
            <motion.div
              className="glass-panel rounded-3xl p-6 max-w-sm w-full border border-white/10"
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-xl md:text-2xl font-black text-white mb-4 md:mb-6 text-center">Select Difficulty</h2>
              <div className="flex flex-col gap-4">
                {(['easy', 'medium', 'hard'] as const).map(diff => (
                  <button
                    key={diff}
                    onClick={() => {
                      playSound('click');
                      dispatch({ type: 'UPDATE_SETTINGS', settings: { difficulty: diff } });
                      navigateTo(selectedLevelId === 6 ? 'boss' : `level${selectedLevelId}` as GameScreen);
                    }}
                    className={`py-4 rounded-xl text-lg font-bold transition-all border-2 ${
                      diff === 'easy' ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border-green-500/50 hover:scale-105' :
                      diff === 'medium' ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 border-yellow-500/50 hover:scale-105' :
                      'bg-red-500/20 text-red-400 hover:bg-red-500/30 border-red-500/50 hover:scale-105'
                    }`}
                  >
                    {diff.charAt(0).toUpperCase() + diff.slice(1)}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  playSound('click');
                  setSelectedLevelId(null);
                }}
                className="mt-6 w-full py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
