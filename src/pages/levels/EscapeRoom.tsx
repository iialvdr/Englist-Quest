import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Clock, RotateCcw, ArrowRight, KeyRound, Puzzle, CheckCircle, Lock, Lightbulb, Timer } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { escapePuzzles } from '@/data/escapePuzzles';
import { shuffleArray } from '@/utils/shuffle';

interface ActivePuzzle {
  id: number;
  type: string;
  question: string;
  answer: string;
  options?: string[];
  hint?: string;
  passage?: string;
  solved: boolean;
  userAnswer: string;
}

export default function EscapeRoom() {
  const { completeLevel, unlockAchievement, addScore, state, useItem, goBack } = useGame();
  const { playSound } = useSoundManager();
  const [puzzles, setPuzzles] = useState<ActivePuzzle[]>([]);
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => 
    state.settings.difficulty === 'easy' ? 400 : 
    state.settings.difficulty === 'hard' ? 200 : 300
  );
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost' | 'timeout'>('playing');
  const [showHint, setShowHint] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    const shuffled = shuffleArray(escapePuzzles).slice(0, 5);
    setPuzzles(shuffled.map((p, i) => ({
      id: i,
      type: p.type,
      question: p.question,
      answer: p.answer,
      options: p.options,
      hint: p.hint,
      passage: p.passage,
      solved: false,
      userAnswer: '',
    })));
  }, []);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          playSound('error');
          setGameStatus('timeout');
          setShowLevelComplete(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameStatus]);

  const currentPuzzle = puzzles[currentPuzzleIndex];

  const checkAnswer = useCallback(() => {
    if (!currentPuzzle || showResult) return;

    let correct = false;
    const answer = userAnswer.trim().toUpperCase();
    const correctAnswer = currentPuzzle.answer.toUpperCase();

    if (currentPuzzle.type === 'unscramble') {
      correct = answer === correctAnswer;
    } else if (currentPuzzle.type === 'grammar' || currentPuzzle.type === 'conversation' || currentPuzzle.type === 'vocabulary') {
      correct = answer === correctAnswer;
    } else if (currentPuzzle.type === 'reading') {
      correct = answer === correctAnswer;
    }

    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      playSound('success');
      // Harder level gets more points
      const score = 150;
      setTotalScore(prev => prev + score);
      setSolvedCount(prev => {
        const newCount = prev + 1;
        // Mark puzzle as solved
        setPuzzles(prevPuzzles =>
          prevPuzzles.map(p =>
            p.id === currentPuzzle.id ? { ...p, solved: true, userAnswer } : p
          )
        );

        // Check if all puzzles solved
        if (newCount >= puzzles.length) {
          playSound('level_up');
          confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
          setGameStatus('won');
          setTimeout(() => setShowLevelComplete(true), 1500);
        }
        return newCount;
      });
    } else {
      playSound('error');
    }
  }, [currentPuzzle, userAnswer, showResult, puzzles.length, playSound]);

  const nextPuzzle = () => {
    setShowResult(false);
    setUserAnswer('');
    setSelectedOption(null);
    setShowHint(false);

    // Find next unsolved puzzle
    const nextIndex = puzzles.findIndex((p, i) => i > currentPuzzleIndex && !p.solved);
    if (nextIndex !== -1) {
      setCurrentPuzzleIndex(nextIndex);
    } else {
      // Find first unsolved puzzle
      const firstUnsolved = puzzles.findIndex(p => !p.solved);
      if (firstUnsolved !== -1) {
        setCurrentPuzzleIndex(firstUnsolved);
      }
    }
  };

  const handleOptionSelect = (index: number) => {
    if (!currentPuzzle?.options || showResult) return;
    playSound('click');
    setSelectedOption(index);
    setUserAnswer(currentPuzzle.options[index]);
  };

  const handleFinish = () => {
    const isPassed = totalScore >= 450;
    if (isPassed) {
      const xpEarned = totalScore * 3;
      const stars = totalScore >= 750 ? 3 : totalScore >= 600 ? 2 : 1;
      completeLevel(5, totalScore, stars);
      addScore(totalScore, xpEarned);
      unlockAchievement('escape_champion');
      if (solvedCount >= 5) {
        unlockAchievement('perfect_score');
      }
    }
    goBack();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const typeColors: Record<string, string> = {
    unscramble: '#FF69B4',
    grammar: '#4488FF',
    conversation: '#00E5FF',
    vocabulary: '#FFE082',
    reading: '#9B4DCA',
  };

  const typeNames: Record<string, string> = {
    unscramble: 'Word Puzzle',
    grammar: 'Grammar Fix',
    conversation: 'Dialogue',
    vocabulary: 'Vocabulary',
    reading: 'Reading',
  };

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#FFE082]/5 to-[#2B203C]" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              playSound('click');
              goBack();
            }}
            className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="text-center">
            <h1 className="text-xl font-bold text-[#FFE082]">Escape Room</h1>
            <p className="text-white/50 text-xs">Puzzle {currentPuzzleIndex + 1}/5</p>
          </div>
          <div className="flex items-center gap-2 glass-panel rounded-xl px-3 py-1">
            <Clock className="w-4 h-4 text-[#FF00FF]" />
            <span className={`font-mono font-bold ${timeLeft < 60 ? 'text-[#FF00FF]' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Puzzle Progress */}
        <div className="flex gap-2 mb-4 justify-center">
          {puzzles.map((puzzle, index) => (
            <button
              key={puzzle.id}
              onClick={() => {
                if (!showResult) {
                  playSound('click');
                  setCurrentPuzzleIndex(index);
                  setUserAnswer('');
                  setSelectedOption(null);
                  setShowHint(false);
                }
              }}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                puzzle.solved
                  ? 'bg-green-500/30 border-2 border-green-500'
                  : index === currentPuzzleIndex
                  ? 'bg-[#FFE082]/30 border-2 border-[#FFE082]'
                  : 'bg-white/5 border-2 border-white/10'
              }`}
            >
              {puzzle.solved ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : index === currentPuzzleIndex ? (
                <Puzzle className="w-5 h-5 text-[#FFE082]" />
              ) : (
                <Lock className="w-4 h-4 text-white/30" />
              )}
            </button>
          ))}
        </div>

        {/* Puzzle Content */}
        <AnimatePresence mode="wait">
          {currentPuzzle && (
            <motion.div
              key={currentPuzzle.id}
              className="flex-1 glass-panel rounded-3xl p-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              {/* Puzzle Type Badge */}
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: typeColors[currentPuzzle.type] + '60', border: `1px solid ${typeColors[currentPuzzle.type]}` }}
                >
                  {typeNames[currentPuzzle.type]}
                </span>
                {currentPuzzle.solved && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/30 text-green-400 border border-green-500">
                    Solved
                  </span>
                )}
              </div>

              {/* Question */}
              <div className="mb-6">
                {currentPuzzle.passage && (
                  <div className="bg-white/5 rounded-xl p-4 mb-4 border border-white/10">
                    <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{currentPuzzle.passage}</p>
                  </div>
                )}
                <p className="text-white text-lg font-semibold">{currentPuzzle.question}</p>
              </div>

              {/* Answer Options (if multiple choice) */}
              {currentPuzzle.options && (
                <div className="space-y-2 mb-4">
                  {currentPuzzle.options.map((option, index) => {
                    let borderColor = 'border-white/10';
                    let bgColor = 'bg-white/5';

                    if (showResult) {
                      if (option.toUpperCase() === currentPuzzle.answer.toUpperCase()) {
                        borderColor = 'border-green-500';
                        bgColor = 'bg-green-500/20';
                      } else if (index === selectedOption && !isCorrect) {
                        borderColor = 'border-red-500';
                        bgColor = 'bg-red-500/20';
                      }
                    } else if (index === selectedOption) {
                      borderColor = `border-[${typeColors[currentPuzzle.type]}]`;
                      bgColor = `${typeColors[currentPuzzle.type]}15`;
                    }

                    return (
                      <button
                        key={index}
                        onClick={() => handleOptionSelect(index)}
                        disabled={showResult || currentPuzzle.solved}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 ${borderColor} ${bgColor} text-white hover:brightness-125 transition-all`}
                      >
                        <span className="font-bold mr-2" style={{ color: typeColors[currentPuzzle.type] }}>
                          {String.fromCharCode(65 + index)}.
                        </span>
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Text Input (if not multiple choice) */}
              {!currentPuzzle.options && (
                <div className="mb-4">
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type your answer..."
                    disabled={showResult || currentPuzzle.solved}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border-2 border-white/20 text-white placeholder-white/30 focus:border-[#FFE082] focus:outline-none transition-all"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') checkAnswer();
                    }}
                  />
                </div>
              )}

              {/* Items */}
              <div className="flex gap-2 mb-4">
                {/* Hint */}
                {currentPuzzle.hint && (
                  <button
                  onClick={() => {
                    if (!showHint) {
                      if ((state.player.inventory?.hints || 0) > 0) {
                        playSound('click');
                        useItem('hints');
                        setShowHint(true);
                      } else {
                        playSound('error');
                      }
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                    showHint ? 'bg-yellow-400/20 text-yellow-400' :
                    (state.player.inventory?.hints || 0) > 0 ? 'bg-yellow-400/20 text-yellow-400 hover:bg-yellow-400/30' : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Lightbulb className="w-4 h-4" />
                  {showHint ? currentPuzzle.hint : `Hint (${state.player.inventory?.hints || 0})`}
                </button>
                )}

                {/* Time Freeze */}
                <button
                  onClick={() => {
                    if ((state.player.inventory?.freezes || 0) > 0) {
                      playSound('level_up');
                      useItem('freezes');
                      setTimeLeft(prev => prev + 60); // Adds 60 seconds
                    } else {
                      playSound('error');
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                    (state.player.inventory?.freezes || 0) > 0 
                      ? 'bg-[#9B4DCA]/20 text-[#9B4DCA] hover:bg-[#9B4DCA]/30' 
                      : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Timer className="w-4 h-4" />
                  +60s ({state.player.inventory?.freezes || 0})
                </button>
              </div>

              {/* Result */}
              <AnimatePresence>
                {showResult && (
                  <motion.div
                    className={`p-4 rounded-xl mb-4 ${isCorrect ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <p className="font-bold">
                      {isCorrect ? 'Correct! +150 points' : `Incorrect! Answer: ${currentPuzzle.answer}`}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!showResult && !currentPuzzle.solved && (
                  <button
                    onClick={checkAnswer}
                    disabled={!userAnswer}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FFE082] to-[#FFB300] text-[#2B203C] font-bold hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    Submit Answer
                  </button>
                )}
                {(showResult || currentPuzzle.solved) && gameStatus === 'playing' && (
                  <button
                    onClick={nextPuzzle}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#9B4DCA] to-[#7B3FA0] text-white font-bold hover:shadow-lg transition-all"
                  >
                    Next Puzzle
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Score */}
        <div className="text-center mt-4">
          <p className="text-[#FFE082] font-bold">Score: {totalScore}</p>
          <p className="text-white/50 text-xs">Solved: {solvedCount}/5</p>
        </div>
      </div>

      {/* Level Complete Modal */}
      <AnimatePresence>
        {showLevelComplete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className={`glass-panel rounded-3xl p-8 max-w-sm w-full mx-4 text-center border-2 ${
                gameStatus === 'won' ? 'border-[#FFE082]/30' : 'border-red-500/30'
              }`}
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
            >
              {gameStatus === 'won' ? (
                <>
                  <KeyRound className="w-16 h-16 text-[#FFE082] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Room Escaped!</h2>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">❌</span>
                  </div>
                  <h2 className="text-2xl font-bold text-red-400 mb-2">
                    {gameStatus === 'timeout' ? 'Time\'s Up!' : 'Escape Failed!'}
                  </h2>
                  <p className="text-white/60 mb-2">Target: Solve all 5 puzzles</p>
                </>
              )}
              
              <p className="text-white/60 mb-2">Puzzles Solved: {solvedCount}/5</p>
              <p className="text-white/60 mb-2">Target Score: 450</p>
              <p className={`text-xl font-bold mb-2 ${totalScore >= 450 ? 'text-[#FFE082]' : 'text-red-400'}`}>
                Score: {totalScore}
              </p>
              {totalScore >= 450 && (
                <div className="mt-2 text-center">
                  <p className="text-[#FFD700] font-bold text-sm">🪙 Coins Earned: +{totalScore}</p>
                  <p className="text-white/50 text-xs mt-1">Total: {state.player.coins + totalScore} coins</p>
                </div>
              )}
              <p className="text-white/60 mb-2">Time Remaining: {formatTime(timeLeft)}</p>
              
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    const shuffled = shuffleArray(escapePuzzles).slice(0, 5);
                    setPuzzles(shuffled.map((p, i) => ({
                      id: i,
                      type: p.type,
                      question: p.question,
                      answer: p.answer,
                      options: p.options,
                      hint: p.hint,
                      passage: p.passage,
                      solved: false,
                      userAnswer: '',
                    })));
                    setCurrentPuzzleIndex(0);
                    setTotalScore(0);
                    setSolvedCount(0);
                    setTimeLeft(state.settings.difficulty === 'easy' ? 400 : state.settings.difficulty === 'hard' ? 200 : 300);
                    setGameStatus('playing');
                    setUserAnswer('');
                    setShowResult(false);
                    setShowLevelComplete(false);
                    setSelectedOption(null);
                  }}
                  className="flex-1 py-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                {gameStatus === 'won' ? (
                  <button
                    onClick={() => {
                      playSound('click');
                      handleFinish();
                    }}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#FFE082] to-[#FFB300] text-[#2B203C] font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      playSound('click');
                      goBack();
                    }}
                    className="flex-1 py-3 rounded-2xl bg-red-500/20 text-red-300 font-bold hover:bg-red-500/30 transition-all flex items-center justify-center gap-2"
                  >
                    Menu
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
