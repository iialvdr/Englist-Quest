import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Home, RotateCcw, Star, Sparkles } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';

export default function EndingScreen() {
  const { state, navigateTo, completeLevel, addScore, unlockAchievement } = useGame();
  const { playSound } = useSoundManager();
  const [showContent, setShowContent] = useState(false);
  const [confetti] = useState<Array<{ id: number; color: string; x: number; delay: number }>>(() => {
    const colors = ['#9B4DCA', '#00E5FF', '#FF69B4', '#FFE082', '#FF00FF'];
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      color: colors[Math.floor(Math.random() * colors.length)],
      x: Math.random() * 100,
      delay: Math.random() * 3,
    }));
  });

  const totalScore = state.player.score;
  const percentage = Math.min(100, (totalScore / 500) * 100);

  let endingType: 'bad' | 'good' | 'true' = 'good';
  if (percentage < 50) endingType = 'bad';
  else if (percentage >= 80) endingType = 'true';

  const endings = {
    bad: {
      title: 'A New Beginning',
      subtitle: 'Your journey continues...',
      description: 'You escaped the Language World, but your English skills need more work. The Shadow Error was weakened but not destroyed. Keep practicing and try again!',
      color: '#FF00FF',
      bgGradient: 'from-[#1a0a1a] to-[#2B203C]',
    },
    good: {
      title: 'The Escape',
      subtitle: 'You found your way home!',
      description: 'Congratulations! You successfully escaped the Language World. Your English skills have grown tremendously. Lexi and the others are proud of your progress!',
      color: '#9B4DCA',
      bgGradient: 'from-[#2B203C] to-[#4C2A69]',
    },
    true: {
      title: 'Language Master',
      subtitle: 'You are the legend!',
      description: 'Incredible! You achieved a perfect mastery of English and completely destroyed the Shadow Error! You are now a true Language Master, forever remembered in the Language World!',
      color: '#FFE082',
      bgGradient: 'from-[#2B203C] to-[#1a1025]',
    },
  };

  const ending = endings[endingType];

  useEffect(() => {
    setTimeout(() => setShowContent(true), 500);

    // Unlock completion achievements
    unlockAchievement('completionist');
    const stars = totalScore >= 1000 ? 3 : totalScore >= 600 ? 2 : 1;
    completeLevel(6, totalScore, stars);
    addScore(50, 100);
    playSound('level_up');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`relative min-h-screen bg-gradient-to-b ${ending.bgGradient} overflow-hidden`}>
      {/* Confetti */}
      {confetti.map((piece) => (
        <motion.div
          key={piece.id}
          className="absolute w-2 h-2 rounded-full"
          style={{
            backgroundColor: piece.color,
            left: `${piece.x}%`,
            top: -10,
          }}
          animate={{
            y: ['0vh', '100vh'],
            rotate: [0, 720],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 4,
            delay: piece.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}

      {/* Background Glow */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${ending.color}40 0%, transparent 70%)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <motion.div
          className="glass-panel rounded-3xl p-8 max-w-lg w-full text-center"
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={showContent ? { opacity: 1, scale: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={showContent ? { scale: [0, 1.2, 1] } : {}}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            {endingType === 'true' ? (
              <Sparkles className="w-20 h-20 mx-auto mb-4" style={{ color: ending.color }} />
            ) : (
              <Trophy className="w-20 h-20 mx-auto mb-4" style={{ color: ending.color }} />
            )}
          </motion.div>

          {/* Title */}
          <motion.h1
            className="text-4xl font-black text-white mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={showContent ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.5 }}
            style={{ textShadow: `0 0 30px ${ending.color}60` }}
          >
            {ending.title}
          </motion.h1>

          <motion.p
            className="text-lg mb-6"
            style={{ color: ending.color }}
            initial={{ opacity: 0 }}
            animate={showContent ? { opacity: 1 } : {}}
            transition={{ delay: 0.7 }}
          >
            {ending.subtitle}
          </motion.p>

          {/* Characters */}
          <motion.div
            className="flex justify-center gap-2 mb-6"
            initial={{ opacity: 0 }}
            animate={showContent ? { opacity: 1 } : {}}
            transition={{ delay: 0.9 }}
          >
            {[
              '/images/characters/lexi-normal.png',
              '/images/characters/voca-normal.png',
              '/images/characters/gram-normal.png',
              '/images/characters/echo-normal.png',
            ].map((src, i) => (
              <motion.img
                key={src}
                src={src}
                alt="Character"
                className="w-14 h-14 rounded-full border-2 object-cover"
                style={{ borderColor: ending.color }}
                initial={{ y: 20, opacity: 0 }}
                animate={showContent ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 1 + i * 0.1 }}
              />
            ))}
          </motion.div>

          {/* Description */}
          <motion.p
            className="text-white/70 mb-6 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={showContent ? { opacity: 1 } : {}}
            transition={{ delay: 1.2 }}
          >
            {ending.description}
          </motion.p>

          {/* Stats */}
          <motion.div
            className="glass-panel rounded-2xl p-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={showContent ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 1.4 }}
          >
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <Star className="w-6 h-6 text-[#FFE082] mx-auto mb-1" />
                <p className="text-[#FFE082] font-bold text-lg">{totalScore}</p>
                <p className="text-white/50 text-xs">Total Score</p>
              </div>
              <div className="text-center">
                <Trophy className="w-6 h-6 text-[#9B4DCA] mx-auto mb-1" />
                <p className="text-[#9B4DCA] font-bold text-lg">{state.player.level}</p>
                <p className="text-white/50 text-xs">Level</p>
              </div>
              <div className="text-center">
                <Sparkles className="w-6 h-6 text-[#00E5FF] mx-auto mb-1" />
                <p className="text-[#00E5FF] font-bold text-lg">{state.player.xp}</p>
                <p className="text-white/50 text-xs">Total XP</p>
              </div>
            </div>
          </motion.div>

          {/* Buttons */}
          <motion.div
            className="flex gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={showContent ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 1.6 }}
          >
            <button
              onClick={() => {
                playSound('click');
                navigateTo('title');
              }}
              className="flex-1 py-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Main Menu
            </button>
            <button
              onClick={() => {
                playSound('click');
                navigateTo('levelSelect');
              }}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#9B4DCA] to-[#7B3FA0] text-white font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
