import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Calendar, Trophy, Zap, AlertTriangle } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { vocabularyWords } from '@/data/vocabulary';
import { shuffleArray } from '@/utils/shuffle';

export default function DailyChallengeScreen() {
  const { navigateTo, addScore, state, completeDaily, dispatch } = useGame();
  const { playSound } = useSoundManager();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentWord, setCurrentWord] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [justWon, setJustWon] = useState(false);

  // Initialize Daily Challenge details
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const isCompleted = state.dailyChallenge?.completed || state.lastDailyCheck === new Date().toISOString().split('T')[0] && state.dailyChallenge?.completed;

  const getNewWord = () => {
    const wordObj = shuffleArray(vocabularyWords)[0];
    setCurrentWord(wordObj.word);
    
    // Scramble word
    const chars = wordObj.word.split('');
    let s = chars.join('');
    while (s === wordObj.word && wordObj.word.length > 1) {
      s = shuffleArray([...chars]).join('');
    }
    setScrambled(s);
  };

  const startGame = () => {
    playSound('click');
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(60);
    setGameOver(false);
    setJustWon(false);
    getNewWord();
  };

  useEffect(() => {
    if (isPlaying && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (isPlaying && timeLeft === 0) {
      setIsPlaying(false);
      setGameOver(true);
      playSound('level_up');
      
      if (score >= 3 && !isCompleted) {
        completeDaily();
        addScore(score * 20, 50);
        dispatch({ type: 'ADD_ITEM', item: 'hints', amount: 1 });
        dispatch({ type: 'ADD_ITEM', item: 'shields', amount: 1 });
        setJustWon(true);
        confetti({ particleCount: 100, spread: 70 });
      } else if (score >= 3) {
        confetti({ particleCount: 100, spread: 70 });
      }
    }
  }, [isPlaying, timeLeft, playSound, score, completeDaily, addScore, dispatch, isCompleted]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.toUpperCase() === currentWord) {
      playSound('level_up');
      setScore(s => s + 1);
      setInput('');
      getNewWord();
    } else {
      playSound('error');
      setInput('');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#FF69B4]/10 to-[#2B203C]" />
      
      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full">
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
          <div className="flex-1">
            <h1 className="text-3xl font-black text-white">
              Daily <span className="text-[#FF69B4]">Challenge</span>
            </h1>
            <p className="text-white/60 text-sm">{today}'s Special Event</p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="glass-panel p-8 md:p-12 rounded-3xl w-full max-w-3xl text-center">
            
            {!isPlaying && !gameOver && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Calendar className="w-16 h-16 text-[#FF69B4] mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Word Scramble Sprint</h2>
                <p className="text-white/70 mb-6">Unscramble as many words as you can in 60 seconds. Get at least 3 correct to win today's reward!</p>
                
                {isCompleted ? (
                  <div className="bg-green-500/20 text-green-400 p-4 rounded-xl flex items-center gap-3 justify-center font-bold">
                    <Trophy className="w-6 h-6" />
                    Challenge Completed!
                  </div>
                ) : (
                  <button
                    onClick={startGame}
                    className="w-full py-4 rounded-xl bg-[#FF69B4] text-white font-bold text-lg hover:bg-[#FF69B4]/80 transition-all shadow-[0_4px_0_#D84C94]"
                  >
                    Start Challenge
                  </button>
                )}
              </motion.div>
            )}

            {isPlaying && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="flex justify-between items-center mb-8 px-4">
                  <div className="flex items-center gap-2 text-white text-lg font-bold">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    {score}
                  </div>
                  <div className={`flex items-center gap-2 text-xl font-bold ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                    <Zap className="w-5 h-5" />
                    0:{timeLeft.toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="text-5xl font-black text-white tracking-[0.2em] mb-8 bg-black/20 py-6 rounded-2xl border border-white/10">
                  {scrambled}
                </div>

                <form onSubmit={handleSubmit}>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value.toUpperCase())}
                    className="w-full bg-black/30 border-2 border-white/20 rounded-xl px-6 py-4 text-center text-2xl font-bold text-white mb-4 focus:border-[#FF69B4] focus:outline-none transition-colors"
                    placeholder="Type the word..."
                    autoFocus
                  />
                  <button type="submit" className="hidden">Submit</button>
                </form>
              </motion.div>
            )}

            {gameOver && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="mb-6">
                  {score >= 3 ? (
                    <Trophy className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
                  ) : (
                    <AlertTriangle className="w-20 h-20 text-red-400 mx-auto mb-4" />
                  )}
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {score >= 3 ? 'Challenge Passed!' : 'Time\'s Up!'}
                  </h2>
                  <p className="text-white/70 text-lg">You unscrambled {score} words</p>
                  {justWon && (
                    <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10 text-green-400 font-bold">
                      <p>Rewards Earned:</p>
                      <p className="text-white">+1 Hint, +1 Shield, +{score * 20} Coins & Score</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  {!isCompleted && (
                    <button
                      onClick={startGame}
                      className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all"
                    >
                      Try Again
                    </button>
                  )}
                  <button
                    onClick={() => navigateTo('title')}
                    className="flex-1 py-3 rounded-xl bg-[#FF69B4] text-white font-bold hover:bg-[#FF69B4]/80 transition-all"
                  >
                    Back to Menu
                  </button>
                </div>
              </motion.div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
