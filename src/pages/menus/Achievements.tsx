import { motion } from 'framer-motion';
import { ChevronLeft, Lock, CheckCircle, Star } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import { allAchievements } from '@/data/achievements';

export default function Achievements() {
  const { state, goBack } = useGame();
  const { playSound } = useSoundManager();
  const unlockedCount = state.player.achievements.length;
  const totalCount = allAchievements.length;
  const progress = (unlockedCount / totalCount) * 100;

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#FFE082]/5 to-[#2B203C]" />

      <div className="relative z-10 min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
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
              <span className="text-[#FFE082]">Achieve</span>ments
            </h1>
            <p className="text-white/50 text-sm">{unlockedCount}/{totalCount} unlocked</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="glass-panel rounded-2xl p-3 md:p-4 mb-4 md:mb-8 w-full">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/60 text-sm">Completion Progress</span>
            <span className="text-[#FFE082] font-bold">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#FFE082] to-[#FFB300]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full">
          {allAchievements.map((achievement, index) => {
            const isUnlocked = state.player.achievements.includes(achievement.id);

            return (
              <motion.div
                key={achievement.id}
                className={`glass-panel rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-3 md:gap-4 transition-all ${
                  isUnlocked ? 'border-[#FFE082]/30' : 'opacity-60'
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: isUnlocked ? 1 : 0.6, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isUnlocked ? 'bg-[#FFE082]/20' : 'bg-white/5'
                  }`}
                >
                  {isUnlocked ? (
                    <CheckCircle className="w-6 h-6 text-[#FFE082]" />
                  ) : (
                    <Lock className="w-6 h-6 text-white/30" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <p className={`font-bold ${isUnlocked ? 'text-white' : 'text-white/50'}`}>
                    {achievement.name}
                  </p>
                  <p className="text-white/40 text-sm">{achievement.description}</p>
                </div>

                {/* Reward */}
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-[#FFE082]" />
                  <span className="text-[#FFE082] font-bold text-sm">+{achievement.reward}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
