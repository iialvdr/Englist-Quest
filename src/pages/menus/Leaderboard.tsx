import { motion } from 'framer-motion';
import { ChevronLeft, Trophy, Medal, Award, RefreshCw, Globe, Loader2 } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { useSoundManager } from '@/hooks/useSoundManager';

export default function Leaderboard() {
  const { state, goBack, cloudLeaderboard, cloudLoading, submitLeaderboard, fetchCloudLeaderboard } = useGame();
  const { username } = useAuth();
  const { playSound } = useSoundManager();
  const [filter, setFilter] = useState<'all' | 'week' | 'today'>('all');

  // Use cloud leaderboard if available, fall back to local
  const sourceLeaderboard = cloudLeaderboard.length > 0 ? cloudLeaderboard : state.leaderboard;
  const isCloud = cloudLeaderboard.length > 0;

  const filteredLeaderboard = sourceLeaderboard.filter(entry => {
    if (filter === 'all') return true;
    const entryDate = new Date(entry.date);
    const now = new Date();
    if (filter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return entryDate >= weekAgo;
    }
    if (filter === 'today') {
      return entryDate.toDateString() === now.toDateString();
    }
    return true;
  });



  const displayName = username || state.player.username;

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#9B4DCA]/10 to-[#2B203C]" />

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
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-black text-white">
              <span className="text-[#FFE082]">Leader</span>board
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-white/50 text-sm">Top players in the Language World</p>
              {isCloud && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/15 border border-green-500/25 text-green-400 text-xs font-semibold">
                  <Globe className="w-3 h-3" />
                  Global
                </span>
              )}
            </div>
          </div>
          {cloudLoading && <Loader2 className="w-5 h-5 text-white/40 animate-spin" />}
          {!cloudLoading && (
            <button
              onClick={async () => {
                playSound('click');
                await submitLeaderboard();
                fetchCloudLeaderboard();
              }}
              className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-white/70 hover:bg-white/10 transition-all"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {(['all', 'week', 'today'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                filter === f
                  ? 'bg-[#9B4DCA] text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              {f === 'all' ? 'All Time' : f === 'week' ? 'This Week' : 'Today'}
            </button>
          ))}
        </div>

        {/* Leaderboard Loading/Empty */}
        {cloudLoading && filteredLeaderboard.length === 0 && (
          <div className="text-center py-16">
            <Loader2 className="w-10 h-10 text-[#9B4DCA]/50 mx-auto mb-4 animate-spin" />
            <p className="text-white/40">Loading global leaderboard...</p>
          </div>
        )}

        {!cloudLoading && filteredLeaderboard.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <p className="text-white/40">No entries yet. Be the first!</p>
          </div>
        )}

        {/* Podium */}
        {filteredLeaderboard.length > 0 && !cloudLoading && (
          <div className="flex justify-center items-end gap-1 sm:gap-4 mb-6 sm:mb-8 mt-6 sm:mt-10 h-40 sm:h-52 px-2 max-w-3xl mx-auto w-full">
            {[
              { rank: 1, data: filteredLeaderboard[1], height: 'h-20 sm:h-28', color: 'from-gray-300 to-gray-500', shadow: 'shadow-gray-400/50', icon: <Medal className="w-6 h-6 sm:w-8 sm:h-8 text-gray-300" /> },
              { rank: 0, data: filteredLeaderboard[0], height: 'h-28 sm:h-36', color: 'from-[#FFE082] to-amber-600', shadow: 'shadow-amber-500/50', icon: <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-[#FFE082]" /> },
              { rank: 2, data: filteredLeaderboard[2], height: 'h-14 sm:h-20', color: 'from-amber-600 to-amber-800', shadow: 'shadow-amber-700/50', icon: <Award className="w-5 h-5 sm:w-7 sm:h-7 text-amber-500" /> },
            ].map((step, idx) => {
              if (!step.data) return <div key={idx} className="flex-1 max-w-[140px]" />; // Empty placeholder
              
              const isMe = step.data.name === displayName;
              
              return (
                <motion.div 
                  key={idx}
                  className="flex flex-col items-center relative flex-1 max-w-[140px] sm:max-w-[160px]"
                  initial={{ y: 150, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', delay: step.rank * 0.2, damping: 15 }}
                >
                  {/* Player Info floating above podium */}
                  <div className="flex flex-col items-center mb-2 sm:mb-4 z-10 w-full px-1">
                     <motion.div 
                        className="mb-1 sm:mb-2 drop-shadow-2xl"
                        animate={{ y: [-3, 3, -3] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: step.rank * 0.5 }}
                     >
                       {step.icon}
                     </motion.div>
                     <p className={`font-black text-center truncate w-full text-xs sm:text-base ${isMe ? 'text-[#9B4DCA] drop-shadow-[0_0_8px_rgba(155,77,202,0.8)]' : 'text-white'}`}>
                       {step.data.name}
                     </p>
                     <div className="bg-black/60 rounded-full px-2 py-0.5 sm:px-3 sm:py-1 mt-1 border border-white/20 shadow-xl backdrop-blur-md max-w-full">
                       <p className="text-[#FFE082] font-black text-[10px] sm:text-sm truncate">{step.data.score.toLocaleString()}</p>
                     </div>
                  </div>

                  {/* Podium Block */}
                  <div 
                     className={`w-full ${step.height} rounded-t-lg sm:rounded-t-2xl bg-gradient-to-b ${step.color} ${step.shadow} relative flex justify-center border-t-2 sm:border-t-4 border-white/50 overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)]`}
                  >
                     {/* Glass reflection */}
                     <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent w-[200%] h-full transform -translate-x-1/2 -skew-x-12" />
                     
                     {/* Rank Number inside block */}
                     <span className="text-black/30 font-black text-5xl sm:text-7xl mt-2 sm:mt-4 mix-blend-overlay">
                       {step.rank + 1}
                     </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Remaining Players List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
          {filteredLeaderboard.slice(3).map((entry, idx) => {
            const isMe = entry.name === displayName;
            const rank = idx + 3; // 4th place onwards
            return (
              <motion.div
                key={rank}
                className={`glass-panel rounded-2xl p-4 flex items-center gap-4 ${
                  isMe ? 'border-2 border-[#9B4DCA] shadow-[0_0_20px_rgba(155,77,202,0.3)]' : ''
                }`}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                {/* Rank */}
                <div className="w-8 flex justify-center text-white/50 font-black text-lg">
                  {rank + 1}
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold truncate">
                    {entry.name}
                    {isMe && (
                      <span className="text-[#9B4DCA] text-xs ml-2">(You)</span>
                    )}
                  </p>
                  <p className="text-white/50 text-xs">Level {entry.level}</p>
                </div>

                {/* Score */}
                <div className="text-right flex-shrink-0">
                  <p className="text-[#FFE082] font-bold">{entry.score.toLocaleString()}</p>
                  <p className="text-white/50 text-xs">{entry.xp} XP</p>
                </div>

                {/* Date */}
                <div className="hidden md:block text-right flex-shrink-0">
                  <p className="text-white/40 text-xs">{entry.date}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

