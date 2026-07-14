import { motion } from 'framer-motion';
import { ChevronLeft, Heart, Code, Palette, Music, Gamepad2 } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';

export default function Credits() {
  const { navigateTo } = useGame();
  const { playSound } = useSoundManager();

  const credits = [
    {
      icon: Gamepad2,
      color: '#9B4DCA',
      title: 'Game Design & Development',
      names: ['Final Project - Game Development & Multimedia Computing'],
    },
    {
      icon: Code,
      color: '#00E5FF',
      title: 'Programming',
      names: ['React 19 + Vite + TypeScript', 'Tailwind CSS + Framer Motion', 'Canvas API for Particles'],
    },
    {
      icon: Palette,
      color: '#FF69B4',
      title: 'Art & Visual Design',
      names: ['AI-Generated Character Portraits', 'AI-Generated Background Artwork', 'Anime Visual Novel Style'],
    },
    {
      icon: Music,
      color: '#FFE082',
      title: 'Audio Design (Planned)',
      names: ['Background Music', 'Sound Effects', 'Voice Acting Concepts'],
    },
    {
      icon: Heart,
      color: '#FF00FF',
      title: 'Special Thanks',
      names: ['Persona 5 - UI Inspiration', 'Honkai Star Rail - Visual Style', 'Duolingo - Educational Approach', 'Danganronpa - Storytelling'],
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#9B4DCA]/10 to-[#2B203C]" />

      <div className="relative z-10 min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => {
              playSound('click');
              navigateTo('title');
            }}
            className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-white">
              <span className="text-[#9B4DCA]">C</span>redits
            </h1>
            <p className="text-white/50 text-sm">The people and tools behind this game</p>
          </div>
        </div>

        {/* Game Title Card */}
        <motion.div
          className="glass-panel rounded-3xl p-8 text-center w-full max-w-3xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-4xl font-black text-white mb-2">
            <span className="text-[#9B4DCA]">ENGLISH</span>{' '}
            <span className="text-[#00E5FF]">QUEST</span>
          </h2>
          <p className="text-white/60 mb-4">Escape The Language World</p>
          <div className="w-16 h-1 bg-gradient-to-r from-[#9B4DCA] to-[#00E5FF] mx-auto rounded-full" />
          <p className="text-white/40 text-sm mt-4">
            An Educational RPG Web Game
          </p>
          <p className="text-white/40 text-sm">
            Built for Final Project Portfolio
          </p>
        </motion.div>

        {/* Credit Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full mb-8">
          {credits.map((section, index) => (
            <motion.div
              key={section.title}
              className="glass-panel rounded-2xl p-6"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${section.color}20` }}
                >
                  <section.icon className="w-5 h-5" style={{ color: section.color }} />
                </div>
                <h3 className="text-white font-bold">{section.title}</h3>
              </div>
              <div className="space-y-1 pl-13">
                {section.names.map((name) => (
                  <p key={name} className="text-white/60 text-sm">{name}</p>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Made With */}
        <motion.div
          className="text-center mt-8 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="text-white/40 text-sm">Made with</p>
          <p className="text-[#FF00FF] font-bold">React + Vite + Tailwind CSS + Framer Motion</p>
        </motion.div>

        {/* Thank You */}
        <motion.div
          className="text-center pb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <p className="text-white/60 text-lg">Thank you for playing!</p>
          <p className="text-white/40 text-sm mt-2">Keep learning English!</p>
        </motion.div>
      </div>
    </div>
  );
}
