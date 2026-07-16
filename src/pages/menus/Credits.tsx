import { motion } from 'framer-motion';
import { ChevronLeft, Heart, Code, Palette, Music, BookOpen, Sparkles } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';

export default function Credits() {
  const { goBack } = useGame();
  const { playSound } = useSoundManager();

  const credits = [
    {
      icon: BookOpen,
      color: '#9B4DCA',
      title: 'About This Project',
      names: [
        'Final assignment (yes, this counts as studying)',
        'English Language Course',
        'Class 4KA12 — the ones who actually finished it',
      ],
    },
    {
      icon: Code,
      color: '#00E5FF',
      title: 'Built With',
      names: [
        'React & TypeScript (and lots of Stack Overflow)',
        'Supabase (backend, mostly working)',
        'Framer Motion (for the fancy stuff)',
      ],
    },
    {
      icon: Palette,
      color: '#FF69B4',
      title: 'Design',
      names: [
        'Anime-inspired characters (totally original)',
        'Dark RPG theme (easier than a bright one)',
        'UI rebuilt 3 times before we liked it',
      ],
    },
    {
      icon: Music,
      color: '#FFE082',
      title: 'Audio',
      names: [
        'Background music via Suno AI (AI did this part)',
        'Sound effects from Epidemic Sound',
        'Volume slider exists for a reason 🔊',
      ],
    },
    {
      icon: Heart,
      color: '#FF00FF',
      title: 'Special Thanks',
      names: [
        'Our English lecturer (please give us A)',
        'Friends of 4KA12 who said "wah keren"',
        'Caffeine — the real MVP',
      ],
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#9B4DCA]/10 to-[#2B203C]" />

      <div className="relative z-10 min-h-screen px-4 py-4 md:px-8 md:py-8 max-w-7xl mx-auto flex flex-col">

        {/* Header */}
        <div className="flex items-center gap-3 mb-5 md:mb-8">
          <button
            onClick={() => {
              playSound('click');
              goBack();
            }}
            className="p-2.5 md:p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all shrink-0"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <div>
            <h1 className="text-xl md:text-3xl font-black text-white">
              <span className="text-[#9B4DCA]">C</span>redits
            </h1>
            <p className="text-white/50 text-xs md:text-sm">The story behind this game</p>
          </div>
        </div>

        {/* Game Title Card */}
        <motion.div
          className="glass-panel rounded-2xl md:rounded-3xl p-5 md:p-8 text-center w-full max-w-3xl mx-auto mb-5 md:mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-[#9B4DCA]" />
            <h2 className="text-2xl md:text-4xl font-black text-white">
              <span className="text-[#9B4DCA]">REALM OF</span>{' '}
              <span className="text-[#00E5FF]">ENGLISH</span>
            </h2>
            <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-[#00E5FF]" />
          </div>
          <p className="text-white/50 text-[10px] md:text-xs tracking-widest uppercase mb-2">Escape The Language World</p>
          <p className="text-white/60 text-sm md:text-base mb-3 italic">"Learn English through adventure."</p>
          <p className="text-white/30 text-[10px] md:text-xs mb-3">(no animals were harmed in the making of this game)</p>
          <div className="w-12 md:w-16 h-0.5 md:h-1 bg-gradient-to-r from-[#9B4DCA] to-[#00E5FF] mx-auto rounded-full" />
          <p className="text-white/40 text-xs md:text-sm mt-3">
            A web-based educational RPG game
          </p>
          <p className="text-white/40 text-xs md:text-sm">
            English Language Course — Final Assignment
          </p>
          <p className="text-[#00E5FF]/90 font-bold text-sm md:text-base mt-2">
            ✦ Class 4KA12 ✦
          </p>
        </motion.div>

        {/* Credit Sections */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 w-full mb-5 md:mb-8">
          {credits.map((section, index) => (
            <motion.div
              key={section.title}
              className="glass-panel rounded-xl md:rounded-2xl p-4 md:p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <div className="flex items-center gap-2.5 md:gap-3 mb-2.5 md:mb-3">
                <div
                  className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${section.color}20` }}
                >
                  <section.icon className="w-4 h-4 md:w-5 md:h-5" style={{ color: section.color }} />
                </div>
                <h3 className="text-white font-bold text-sm md:text-base">{section.title}</h3>
              </div>
              <div className="space-y-1 mt-1">
                {section.names.map((name) => (
                  <p key={name} className="text-white/60 text-xs md:text-sm leading-snug">– {name}</p>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Thank You */}
        <motion.div
          className="text-center pb-6 md:pb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
        >
          <p className="text-white/60 text-base md:text-lg">Thank you for playing! 🎮</p>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            We hope this game makes learning English a little more fun.
          </p>
          <p className="text-white/25 text-[10px] md:text-xs mt-3 italic">
            No students were harmed during the making of this game.<br />
            (some were mildly sleep-deprived, but that's normal.)
          </p>
        </motion.div>

      </div>
    </div>
  );
}
