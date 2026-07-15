import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Calendar, Trophy, Zap, AlertTriangle, Flame } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { vocabularyWords } from '@/data/vocabulary';
import { shuffleArray } from '@/utils/shuffle';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['BACK', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'ENTER'],
];

export default function DailyChallengeScreen() {
  const { addScore, state, completeDaily, dispatch, goBack } = useGame();
  const { playSound } = useSoundManager();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentWord, setCurrentWord] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [justWon, setJustWon] = useState(false);

  // Refs to track latest values without stale closure issues
  const scoreRef = useRef(0);
  const hasEndedRef = useRef(false);

  // Initialize Daily Challenge details
  const todayStr = new Date().toISOString().split('T')[0];
  const isCompleted = state.dailyChallenge?.completed || state.lastDailyCheck === todayStr && state.dailyChallenge?.completed;
  
  // A streak is only 'lit' (secured) if they completed the daily challenge today
  const isStreakSecuredToday = state.player.lastDailyCompleteDate === todayStr;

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
    scoreRef.current = 0;
    hasEndedRef.current = false;
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(60);
    setGameOver(false);
    setJustWon(false);
    getNewWord();
  };

  // Countdown timer — only responsible for decrementing time
  useEffect(() => {
    if (!isPlaying || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  // Game-over handler — fires once when timeLeft hits 0
  useEffect(() => {
    if (!isPlaying || timeLeft !== 0) return;
    if (hasEndedRef.current) return; // Prevent double-fire
    hasEndedRef.current = true;

    setIsPlaying(false);
    setGameOver(true);
    playSound('level_up');

    const finalScore = scoreRef.current;
    if (finalScore >= 3 && !isCompleted) {
      completeDaily();
      addScore(finalScore * 100, finalScore * 50);
      dispatch({ type: 'ADD_ITEM', item: 'hints', amount: 1 });
      dispatch({ type: 'ADD_ITEM', item: 'shields', amount: 1 });
      setJustWon(true);
      confetti({ particleCount: 100, spread: 70 });
    } else if (finalScore >= 3) {
      confetti({ particleCount: 100, spread: 70 });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, timeLeft]);

  const submitGuess = () => {
    if (input.toUpperCase() === currentWord) {
      playSound('level_up');
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setInput('');
      getNewWord();
    } else {
      playSound('error');
      setInput('');
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    submitGuess();
  };

  const handleKeyPress = (key: string) => {
    if (!isPlaying) return;

    if (key === 'BACK' || key === 'BACKSPACE') {
      setInput(prev => prev.slice(0, -1));
      return;
    }

    if (key === 'ENTER') {
      submitGuess();
      return;
    }

    if (/^[A-Z]$/.test(key)) {
      playSound('click');
      setInput(prev => prev + key);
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
              goBack();
            }}
            className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">
              Daily <span className="text-[#FF69B4]">Challenge</span>
            </h1>
            <p className="text-white/60 text-sm">Today's Special Event</p>
          </div>
          
          {/* Streak Indicator */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl border transition-all ${isStreakSecuredToday ? 'bg-orange-500/10 border-orange-500/30' : 'bg-white/5 border-white/10'}`}>
            <Flame className={`w-5 h-5 sm:w-6 sm:h-6 transition-all ${isStreakSecuredToday ? 'text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]' : 'text-white/30'}`} />
            <p className={`font-black text-lg ${isStreakSecuredToday ? 'text-orange-400' : 'text-white/30'}`}>
              {state.player.streak}
            </p>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-4">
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
                    className="w-full bg-black/30 border-2 border-white/20 rounded-xl px-6 py-4 text-center text-2xl font-bold text-white focus:border-[#FF69B4] focus:outline-none transition-colors"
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
                      <p className="text-white text-sm mt-1">+1 Hint, +1 Shield</p>
                      <p className="text-[#FFD700] text-sm font-black mt-1">+{Math.floor((score * 100) * (1 + state.player.streak * 0.1))} Coins & Score</p>
                      {state.player.streak > 0 && (
                        <p className="text-[#FFD700]/70 text-xs mt-1">
                          (Includes +{state.player.streak * 10}% streak bonus!)
                        </p>
                      )}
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
                    onClick={() => goBack()}
                    className="flex-1 py-3 rounded-xl bg-[#FF69B4] text-white font-bold hover:bg-[#FF69B4]/80 transition-all"
                  >
                    Back to Menu
                  </button>
                </div>
              </motion.div>
            )}

          </div>

          {/* Virtual Keyboard — outside card */}
          {isPlaying && (
            <div className="flex flex-col gap-1.5 sm:gap-2 w-full max-w-[500px] mx-auto px-1 sm:px-2">
              {KEYBOARD_ROWS.map((row, rowIndex) => (
                <div key={rowIndex} className="flex justify-center gap-1 sm:gap-1.5 w-full">
                  {row.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKeyPress(key)}
                      className={`flex items-center justify-center rounded-lg bg-white/10 text-white font-bold hover:brightness-125 transition-all active:scale-95 select-none ${
                        key === 'ENTER' || key === 'BACK'
                          ? 'flex-[1.5] max-w-[65px] sm:max-w-[80px] h-12 sm:h-14 text-[10px] sm:text-xs'
                          : 'flex-1 max-w-[38px] sm:max-w-[48px] h-12 sm:h-14 text-sm sm:text-lg'
                      }`}
                    >
                      {key === 'BACK' ? '<<' : key}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
