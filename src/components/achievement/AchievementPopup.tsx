import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, BookOpen, Shield, MessageCircle, Map, KeyRound, Sword, Zap, Calendar, Flame, Footprints, Sparkles, Crown } from 'lucide-react';
import { useGame } from '@/context/GameContext';

const iconMap: Record<string, React.ElementType> = {
  Trophy,
  Star,
  BookOpen,
  Shield,
  MessageCircle,
  Map,
  KeyRound,
  Sword,
  Zap,
  Calendar,
  Flame,
  Footprints,
  Sparkles,
  Crown,
};

export default function AchievementPopup() {
  const { state } = useGame();
  const [popup, setPopup] = useState<{ id: string; name: string; description: string; icon: string } | null>(null);
  const prevAchievements = useRef<string[]>(state.player.achievements);

  useEffect(() => {
    const currentAchievements = state.player.achievements;
    const prev = prevAchievements.current;

    // Check for newly unlocked achievements
    const newAchievements = currentAchievements.filter(a => !prev.includes(a));

    if (newAchievements.length > 0 && !popup) {
      const achievementId = newAchievements[0];
      const achievement = state.achievements.find(a => a.id === achievementId);
      if (achievement) {
        setPopup({
          id: achievement.id,
          name: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
        });

        // Auto dismiss after 5 seconds
        setTimeout(() => {
          setPopup(null);
        }, 5000);
      }
    }

    prevAchievements.current = [...currentAchievements];
  }, [state.player.achievements, state.achievements, popup]);

  const IconComponent = popup ? (iconMap[popup.icon] || Trophy) : Trophy;

  return (
    <AnimatePresence>
      {popup && (
        <motion.div
          className="fixed bottom-6 right-6 z-[100] max-w-sm w-full"
          initial={{ x: 400, opacity: 0, scale: 0.8 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          exit={{ x: 400, opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        >
          <div
            className="glass-panel rounded-2xl p-4 flex items-center gap-4 border-l-4"
            style={{ borderLeftColor: '#FFE082' }}
          >
            {/* Achievement Icon */}
            <div className="w-14 h-14 rounded-xl bg-[#FFE082]/20 flex items-center justify-center flex-shrink-0">
              <IconComponent className="w-8 h-8 text-[#FFE082]" />
            </div>

            {/* Achievement Info */}
            <div className="flex-1 min-w-0">
              <p className="text-[#FFE082] text-xs font-bold uppercase tracking-wider mb-0.5">
                Achievement Unlocked!
              </p>
              <p className="text-white font-bold truncate">{popup.name}</p>
              <p className="text-white/60 text-sm truncate">{popup.description}</p>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setPopup(null)}
              className="text-white/40 hover:text-white transition-all flex-shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Progress bar for auto-dismiss */}
          <motion.div
            className="h-1 bg-[#FFE082] rounded-full mt-1"
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: 5, ease: 'linear' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
