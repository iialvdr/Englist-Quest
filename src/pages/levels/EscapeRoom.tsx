import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Clock, RotateCcw, ArrowRight, KeyRound, Puzzle, CheckCircle, Lock, Lightbulb, Timer, X, BookOpen } from 'lucide-react';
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

// ─── Tutorial Steps ────────────────────────────────────────
const getTutorialSteps = (difficulty: 'easy' | 'medium' | 'hard', timeLimit: number) => {
  const mins = Math.floor(timeLimit / 60);
  const secs = timeLimit % 60;
  const timeString = secs === 0 ? `${mins} minutes` : `${mins} minutes and ${secs} seconds`;

  return [
    {
      id: 0,
      title: '🔐 Welcome to Escape Room!',
      description: 'You are trapped, and the only way out is to solve 5 language puzzles before the timer runs out!',
      charText: "I'm Lexi! Let's get out of here. You need to think fast! ⏱️",
    },
    {
      id: 1,
      title: '🧩 Various Puzzles',
      description: 'You will face Grammar, Vocabulary, Reading, and Word puzzles. Some are multiple choice, and some require you to type the answer!',
      charText: 'Pay close attention to the instructions for each puzzle! 🧐',
    },
    {
      id: 2,
      title: '⏰ Beat the Clock',
      description: `You have ${timeString} to solve all 5 puzzles.`,
      charText: `In ${difficulty.toUpperCase()} mode, time is of the essence! Don't let the clock hit zero! ⌛`,
    },
    {
      id: 3,
      title: '🎒 Using Items',
      description: 'Stuck? Use items from your inventory! "Hint" will reveal a clue, and "Time Freeze" will add 60 seconds to your timer.',
      charText: 'Use your items wisely—they might just save you! Good luck! 🔑',
    }
  ];
};

// ─── Tutorial Component ─────────────────────────────────────
function EscapeTutorial({ onClose, difficulty, timeLimit }: { onClose: () => void, difficulty: 'easy' | 'medium' | 'hard', timeLimit: number }) {
  const steps = getTutorialSteps(difficulty, timeLimit);
  const [step, setStep] = useState(0);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div key={step}
        className="relative z-10 w-full max-w-lg mx-4 rounded-3xl bg-gradient-to-br from-[#1e1030] via-[#2B203C] to-[#1a0f28] border border-white/10 shadow-2xl overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
        
        <div className="h-1 w-full bg-gradient-to-r from-[#FFE082] via-[#FFB300] to-[#FF00FF]" />
        
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className={`rounded-full transition-all duration-300 ${i === step ? 'w-6 h-2 bg-[#FFE082]' : i < step ? 'w-2 h-2 bg-[#FFE082]/40' : 'w-2 h-2 bg-white/20'}`} />
            ))}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-3 px-5 pb-3">
          <motion.img src="/images/characters/lexi-normal.png" alt="Lexi"
            className="w-14 h-14 rounded-full object-cover border-2 border-[#FFE082] flex-shrink-0 bg-[#2B203C]"
            animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} />
          <div className="bg-white/10 rounded-2xl rounded-tl-none px-4 py-2.5 flex-1 border border-[#FFE082]/30">
            <p className="text-white/90 text-sm leading-relaxed">{current.charText}</p>
          </div>
        </div>

        <div className="px-5 pb-4">
          <h2 className="text-lg font-bold text-white mb-2">{current.title}</h2>
          <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line">
            {current.description}
          </p>
        </div>

        <div className="flex gap-3 px-5 pb-6 pt-1">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)}
              className="px-4 py-3 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all text-sm font-medium">
              ← Back
            </button>
          )}
          <button onClick={() => isLast ? onClose() : setStep(s => s + 1)}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FFE082] to-[#FFB300] text-[#2B203C] font-bold hover:opacity-90 hover:shadow-lg transition-all text-sm flex items-center justify-center gap-2">
            {isLast ? 'Start Escape!' : 'Next →'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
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

  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem('escapeTutorialSeen');
  });
  
  const initialTimeLimit = state.settings.difficulty === 'easy' ? 400 : state.settings.difficulty === 'hard' ? 200 : 300;

  const closeTutorial = useCallback(() => {
    localStorage.setItem('escapeTutorialSeen', 'true');
    setShowTutorial(false);
  }, []);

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
    if (gameStatus !== 'playing' || showTutorial) return;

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
  }, [gameStatus, showTutorial]);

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

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <EscapeTutorial onClose={closeTutorial} difficulty={state.settings.difficulty} timeLimit={initialTimeLimit} />
        )}
      </AnimatePresence>

      {/* Tutorial Re-open Button */}
      {!showTutorial && (
        <motion.button
          onClick={() => setShowTutorial(true)}
          className="fixed bottom-4 right-4 z-40 p-3 rounded-full bg-gradient-to-br from-[#FFE082] to-[#FFB300] text-[#2B203C] shadow-lg shadow-[#FFB300]/30 hover:scale-110 transition-transform"
          title="View Tutorial"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <BookOpen className="w-5 h-5" />
        </motion.button>
      )}
    </div>
  );
}
