import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Trophy, Users, Settings, HelpCircle, Sparkles, ShoppingCart } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useAuth } from '@/context/AuthContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import ParticleBackground from '@/components/ui/ParticleBackground';

export default function TitleScreen() {
  const { state, navigateTo, loadGame } = useGame();
  const { username } = useAuth();
  const { playSound } = useSoundManager();
  const [showMenu, setShowMenu] = useState(false);
  const [hasSave, setHasSave] = useState(false);

  // Parallax hooks
  const containerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (bgRef.current) {
      const scrollY = e.currentTarget.scrollTop;
      const maxScroll = e.currentTarget.scrollHeight - e.currentTarget.clientHeight;
      const progress = maxScroll > 0 ? scrollY / maxScroll : 0;
      bgRef.current.style.transform = `translateY(${progress * -80}px)`;
    }
  }, []);

  const [letters, setLetters] = useState<Array<{ char: string; x: number; y: number; duration: number; delay: number }>>([]);

  useEffect(() => {
    const chars = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
    const width = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const height = typeof window !== 'undefined' ? window.innerHeight : 800;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLetters(chars.map((char, i) => ({
      char,
      x: Math.random() * width,
      y: Math.random() * height,
      duration: 8 + Math.random() * 4,
      delay: i * 0.8,
    })));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowMenu(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('english_quest_save');
      if (saved) {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHasSave(parsed.player && parsed.player.completedLevels.length > 0);
      }
    } catch {
      setHasSave(false);
    }
  }, []);

  const handleContinue = useCallback(() => {
    loadGame();
    navigateTo('levelSelect');
  }, [loadGame, navigateTo]);

  const today = new Date().toISOString().split('T')[0];
  const dailyNotDone = state.player.lastDailyCompleteDate !== today;

  const menuItems = [
    { label: 'START NEW GAME', icon: Play, screen: 'intro' as const, primary: true },
    ...(hasSave ? [{ label: 'CONTINUE GAME', icon: Play, screen: 'levelSelect' as const, primary: false }] : []),
    { label: 'DAILY CHALLENGE', icon: Sparkles, screen: 'dailyChallenge' as const, primary: false, badge: dailyNotDone },
    { label: 'ITEM SHOP', icon: ShoppingCart, screen: 'shop' as const, primary: false },
    { label: 'LEADERBOARD', icon: Trophy, screen: 'leaderboard' as const, primary: false },
    { label: 'ACHIEVEMENTS', icon: Sparkles, screen: 'achievements' as const, primary: false },
    { label: 'CHARACTER GALLERY', icon: Users, screen: 'gallery' as const, primary: false },
    { label: 'SETTINGS', icon: Settings, screen: 'settings' as const, primary: false },
    { label: 'CREDITS', icon: HelpCircle, screen: 'credits' as const, primary: false },
  ];

  return (
    <div ref={containerRef} onScroll={handleScroll} className="relative h-screen overflow-y-auto overflow-x-hidden bg-[#2B203C]">
      {/* Background Image */}
      <div
        ref={bgRef}
        className="fixed -top-[100px] -bottom-[100px] left-0 right-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: 'url(/images/backgrounds/title-bg.jpg)',
          transform: 'translateY(0px)',
          transition: 'transform 0.1s ease-out'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C]/60 via-transparent to-[#2B203C]/90" />
      </div>

      {/* Particle Overlay */}
      <ParticleBackground />

      {/* Floating Letters */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {letters.map((item) => (
          <motion.div
            key={item.char}
            className="absolute text-4xl font-bold text-white/10"
            initial={{
              x: item.x,
              y: item.y,
            }}
            animate={{
              y: [null, -100, -200],
              opacity: [0, 0.3, 0],
            }}
            transition={{
              duration: item.duration,
              repeat: Infinity,
              delay: item.delay,
              ease: 'linear',
            }}
          >
            {item.char}
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 w-full max-w-7xl mx-auto pb-16 md:pb-20 pt-6 md:pt-16">
        
        {/* Title & Stats */}
        <motion.div
          className="text-center mb-6 md:mb-16 w-full"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          {hasSave && state.player.score > 0 && (
            <motion.div
              className="inline-block mb-6 glass-panel rounded-full px-6 py-2 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
            >
              <p className="text-white/80 text-sm">
                Welcome back, <span className="font-bold text-white">{username || state.player.username}</span>
              </p>
              <div className="text-[#FFE082] font-bold text-xs mt-1 flex items-center justify-center gap-2">
                <span>Lv.{state.player.level}</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span>{state.player.score.toLocaleString()} pts</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span>{state.player.xp.toLocaleString()} XP</span>
              </div>
            </motion.div>
          )}
          <h1 className="text-4xl md:text-7xl lg:text-8xl font-black text-white mb-2 tracking-tight leading-tight">
            <span className="text-glow-purple">REALM OF</span>{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#9B4DCA] text-glow-cyan">
              ENGLISH
            </span>
          </h1>
          <motion.p
            className="text-sm md:text-xl lg:text-2xl text-[#00E5FF] font-semibold tracking-widest mt-2 md:mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            ESCAPE THE LANGUAGE WORLD
          </motion.p>
        </motion.div>

        {/* Content Section */}
        <div className="flex flex-col items-center justify-center w-full gap-8 md:gap-12 flex-1">
          


          {/* Menus */}
          <div className="flex flex-col items-center justify-center w-full max-w-3xl px-4">
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  className="grid grid-cols-2 gap-2 md:gap-4 w-full"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  {menuItems.map((item, index) => (
                    <motion.button
                      key={item.label}
                      onClick={() => {
                        playSound('click');
                        if (item.label === 'CONTINUE GAME') {
                          handleContinue();
                        } else {
                          navigateTo(item.screen);
                        }
                      }}
                      className={`flex items-center justify-center gap-1.5 md:gap-3 px-3 md:px-6 py-2.5 md:py-4 rounded-xl md:rounded-2xl font-bold text-xs md:text-sm text-white transition-all duration-200 w-full ${item.primary
                          ? 'bg-gradient-to-r from-[#00E5FF] to-[#00B8D4] border-2 border-[#00E5FF]/50 hover:shadow-[0_0_30px_rgba(0,229,255,0.5)] col-span-2'
                          : 'bg-gradient-to-r from-[#9B4DCA]/80 to-[#7B3FA0]/80 border-2 border-[#9B4DCA]/40 hover:shadow-[0_0_20px_rgba(155,77,202,0.4)]'
                        }`}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ 
                        opacity: 1, 
                        y: 0,
                        transition: {
                          type: 'spring',
                          stiffness: 260,
                          damping: 20,
                          delay: 0.7 + index * 0.1
                        }
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    >
                      <div className="relative flex items-center justify-center">
                        <item.icon className="w-4 h-4 md:w-5 md:h-5 shrink-0" />
                        {item.badge && (
                          <span className="absolute -top-1.5 -right-2 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border border-white/20"></span>
                          </span>
                        )}
                      </div>
                      {item.label}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>


          </div>
        </div>

        {/* Version */}
        <motion.p
          className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/30 text-xs whitespace-nowrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
        >
          v1.0.0 - Final Project Game Development
        </motion.p>
      </div>
    </div>
  );
}
