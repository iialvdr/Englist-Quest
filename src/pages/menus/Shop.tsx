import { motion } from 'framer-motion';
import { ChevronLeft, Coins, Lightbulb, Shield, Timer, ShoppingCart } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';

export default function Shop() {
  const { state, buyItem, goBack } = useGame();
  const { playSound } = useSoundManager();

  const items = [
    {
      id: 'hints' as const,
      name: 'Hint',
      description: 'Membuka jawaban yang benar atau memberikan petunjuk penting saat kamu kesulitan.',
      icon: Lightbulb,
      color: '#FFE082',
      cost: 300,
      owned: state.player.inventory?.hints || 0,
    },
    {
      id: 'shields' as const,
      name: 'Shield',
      description: 'Mencegah HP-mu berkurang (kebal) jika kamu melakukan 1 kesalahan saat bermain.',
      icon: Shield,
      color: '#00E5FF',
      cost: 500,
      owned: state.player.inventory?.shields || 0,
    },
    {
      id: 'freezes' as const,
      name: 'Time Freeze',
      description: 'Menambah batas waktu atau membekukan hitungan mundur sementara agar tidak panik.',
      icon: Timer,
      color: '#9B4DCA',
      cost: 800,
      owned: state.player.inventory?.freezes || 0,
    },
  ];

  const handleBuy = (itemId: 'hints' | 'shields' | 'freezes', cost: number) => {
    if (state.player.coins >= cost) {
      playSound('level_up');
      buyItem(itemId, cost);
    } else {
      playSound('error');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#FFD700]/10 to-[#2B203C]" />

      <div className="relative z-10 min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col items-center">
        <div className="w-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 md:mb-8">
            <div className="flex items-center gap-3">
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
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white flex items-center gap-2">
                  <ShoppingCart className="w-8 h-8 text-[#FFD700]" />
                  Item Shop
                </h1>
                <p className="text-white/50 text-sm">Spend your coins here!</p>
              </div>
            </div>

            {/* Coin Balance */}
            <div className="glass-panel px-3 md:px-6 py-2 md:py-3 rounded-2xl flex items-center gap-2 md:gap-3">
              <Coins className="w-6 h-6 text-[#FFD700]" />
              <span className="text-lg md:text-2xl font-bold text-[#FFD700]">
                {state.player.coins.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Shop Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                className="glass-panel rounded-2xl md:rounded-3xl p-4 md:p-6 border border-white/10 flex flex-col"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: `${item.color}20`, border: `2px solid ${item.color}40` }}
                  >
                    <item.icon className="w-8 h-8" style={{ color: item.color }} />
                  </div>
                  <div className="bg-black/30 px-3 py-1 rounded-full text-white/60 text-sm font-bold">
                    Owned: {item.owned}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{item.name}</h3>
                <p className="text-white/60 text-sm flex-1 mb-6">{item.description}</p>

                <button
                  onClick={() => handleBuy(item.id, item.cost)}
                  disabled={state.player.coins < item.cost}
                  className={`w-full py-3 md:py-4 rounded-xl font-bold text-base md:text-lg flex items-center justify-center gap-2 transition-all ${
                    state.player.coins >= item.cost
                      ? 'bg-[#FFD700] text-[#2B203C] hover:bg-[#FFE082] hover:scale-[1.02] active:scale-95 shadow-[0_4px_0_#B8860B]'
                      : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/10'
                  }`}
                >
                  <Coins className="w-5 h-5" />
                  {item.cost}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
