import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, Swords, Shield, Zap, Star, RotateCcw, ArrowRight, BookOpen, X, Trophy } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { grammarQuestions } from '@/data/grammar';
import { shuffleArray } from '@/utils/shuffle';

// ─── Tutorial Steps ────────────────────────────────────────
const getTutorialSteps = (difficulty: 'easy' | 'medium' | 'hard') => {
  const enemyDamage = difficulty === 'easy' ? 10 : difficulty === 'hard' ? 25 : 15;
  const playerDamage = difficulty === 'easy' ? 25 : difficulty === 'hard' ? 15 : 20;

  return [
    {
      id: 0,
      title: '⚔️ Welcome to Grammar Defense!',
      description:
        'Prepare for battle! You must defeat the Grammar Monster by answering English grammar questions correctly.',
      highlight: 'none',
      charText: "Hello there! I'm Gram. Let's defeat that monster together! 🛡️",
    },
    {
      id: 1,
      title: '🗡️ Attacking the Monster',
      description:
        `Every correct answer deals ${playerDamage} base damage to the monster. Read carefully and choose the best option!`,
      highlight: 'combat',
      charText: 'Aim for the right answer to strike a blow! 💥',
    },
    {
      id: 2,
      title: '⚡ Build Your Combo',
      description:
        'Answer multiple questions correctly in a row to build up your COMBO. High combos deal extra bonus damage!',
      highlight: 'combo',
      charText: 'Keep the streak going for massive damage! ⚡',
    },
    {
      id: 3,
      title: '🛡️ Using Shields',
      description:
        `Wrong answers will break your combo and you will take ${enemyDamage} damage! Use a Shield before answering if you are unsure.`,
      highlight: 'shield',
      charText: 'Protect yourself with a shield if the question is too hard! 🛡️',
    },
    {
      id: 4,
      title: '❤️ Watch Your HP',
      description:
        'If your HP reaches 0, you lose the battle. Defeat the monster before your health runs out. Good luck!',
      highlight: 'hp',
      charText: 'Stay strong and grammatical! You can do this! 🏆',
    },
  ];
};

// ─── Tutorial Component ─────────────────────────────────────
function GrammarTutorial({ onClose, difficulty }: { onClose: () => void, difficulty: 'easy' | 'medium' | 'hard' }) {
  const steps = getTutorialSteps(difficulty);
  const [step, setStep] = useState(0);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      {/* Tutorial Card */}
      <motion.div
        key={step}
        className="relative z-10 w-full max-w-lg mx-4 rounded-3xl bg-gradient-to-br from-[#1e1030] via-[#2B203C] to-[#1a0f28] border border-white/10 shadow-2xl overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      >
        {/* Decorative top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[#4488FF] via-[#9B4DCA] to-[#FF00FF]" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          {/* Step indicator */}
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  i === step
                    ? 'w-6 h-2 bg-[#4488FF]'
                    : i < step
                    ? 'w-2 h-2 bg-[#9B4DCA]'
                    : 'w-2 h-2 bg-white/20'
                }`}
              />
            ))}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Gram Character + Speech */}
        <div className="flex items-start gap-3 px-5 pb-3">
          <motion.img
            src="/images/characters/gram-normal.png"
            alt="Gram"
            className="w-14 h-14 rounded-full object-cover border-2 border-[#4488FF] flex-shrink-0"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
          />
          <div className="bg-white/10 rounded-2xl rounded-tl-none px-4 py-2.5 flex-1 border border-[#4488FF]/30">
            <p className="text-white/90 text-sm leading-relaxed">{current.charText}</p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 pb-4">
          <h2 className="text-lg font-bold text-white mb-2">{current.title}</h2>
          
          {current.highlight === 'shield' && (
             <div className="mb-3 flex justify-center">
               <div className="p-3 rounded-xl bg-blue-500/30 border border-blue-500 text-blue-400 flex items-center gap-2">
                 <Shield className="w-6 h-6" />
                 <span className="font-bold">Active Shield</span>
               </div>
             </div>
          )}

          {current.highlight === 'combo' && (
             <div className="mb-3 flex justify-center items-center gap-2">
               <Zap className="w-8 h-8 text-[#FFE082]" />
               <span className="text-[#FFE082] font-black text-2xl">x5 COMBO!</span>
             </div>
          )}

          <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line">
            {current.description}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 px-5 pb-6 pt-1">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-3 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all text-sm font-medium"
            >
              ← Back
            </button>
          )}
          <button
            onClick={() => (isLast ? onClose() : setStep((s) => s + 1))}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#4488FF] to-[#9B4DCA] text-white font-bold hover:opacity-90 hover:shadow-lg hover:shadow-blue-500/30 transition-all text-sm flex items-center justify-center gap-2"
          >
            {isLast ? (
              <>
                <Swords className="w-4 h-4" />
                Start Battle!
              </>
            ) : (
              <>
                Next →
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface DamageNumber {
  id: number;
  value: number;
  x: number;
  y: number;
  type: 'damage' | 'heal';
}

export default function GrammarDefense() {
  const { completeLevel, unlockAchievement, addScore, state, useItem, goBack } = useGame();
  const { playSound } = useSoundManager();
  const [questions, setQuestions] = useState(shuffleArray(grammarQuestions).slice(0, 10));
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const maxEnemyHp = state.settings.difficulty === 'easy' ? 100 : state.settings.difficulty === 'hard' ? 200 : 150;
  const [playerHp, setPlayerHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(maxEnemyHp);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [shieldActive, setShieldActive] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const [enemyShaking, setEnemyShaking] = useState(false);
  const [playerShaking, setPlayerShaking] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem('grammarDefenseTutorialSeen');
  });

  const closeTutorial = useCallback(() => {
    localStorage.setItem('grammarDefenseTutorialSeen', 'true');
    setShowTutorial(false);
  }, []);

  const currentQuestion = questions[currentQuestionIndex];
  const enemyName = 'Grammar Monster';

  const addDamageNumber = useCallback((value: number, x: number, y: number, type: 'damage' | 'heal') => {
    const id = Date.now() + Math.random();
    setDamageNumbers(prev => [...prev, { id, value, x, y, type }]);
    setTimeout(() => {
      setDamageNumbers(prev => prev.filter(d => d.id !== id));
    }, 1500);
  }, []);

  const handleAnswer = useCallback((answerIndex: number) => {
    if (showResult || gameStatus !== 'playing') return;

    setSelectedAnswer(answerIndex);
    setShowResult(true);
    playSound('click');

    const correct = answerIndex === currentQuestion.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo(prev => Math.max(prev, newCombo));
      setCorrectCount(prev => prev + 1);


      setTimeout(() => {
        playSound('hit');
        setShowSlash(true);
        setEnemyShaking(true);
        const baseDmg = state.settings.difficulty === 'easy' ? 25 : state.settings.difficulty === 'hard' ? 15 : 20;
        const damage = baseDmg + (newCombo > 2 ? 10 : 0);
        addDamageNumber(damage, 60, 30, 'damage');

        setTimeout(() => {
          setShowSlash(false);
          setEnemyShaking(false);
          setEnemyHp(prev => {
            const newHp = Math.max(0, prev - damage);
            if (newHp <= 0) {
              setGameStatus('won');
              setTotalScore(prev => prev + 250);
              playSound('level_up');
              confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
              setTimeout(() => setShowLevelComplete(true), 1000);
            }
            return newHp;
          });
          setTotalScore(prev => prev + 50);
        }, 500);
      }, 500);
    } else {
      setCombo(0);
      playSound('error');
      setTimeout(() => {
        setPlayerShaking(true);
        const enemyDmg = state.settings.difficulty === 'easy' ? 10 : state.settings.difficulty === 'hard' ? 25 : 15;
        addDamageNumber(enemyDmg, 20, 30, 'heal');
        
        setTimeout(() => {
          setPlayerShaking(false);
          setPlayerHp(prev => {
            if (shieldActive) {
              setShieldActive(false);
              playSound('hit');
              return prev;
            }
            const newHp = Math.max(0, prev - enemyDmg);
            if (newHp <= 0) {
              setGameStatus('lost');
              setTimeout(() => setShowLevelComplete(true), 1000);
            }
            return newHp;
          });
        }, 500);
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showResult, gameStatus, currentQuestion, combo, correctCount, addDamageNumber, shieldActive]);

  const nextQuestion = useCallback(() => {
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);

    if (currentQuestionIndex < questions.length - 1 && gameStatus === 'playing') {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (enemyHp > 0 && gameStatus === 'playing') {
      const newQuestions = shuffleArray(grammarQuestions).slice(0, 5);
      setQuestions(prev => [...prev, ...newQuestions]);
      setCurrentQuestionIndex(prev => prev + 1);
    }
  }, [currentQuestionIndex, questions.length, enemyHp, gameStatus]);

  const handleFinish = () => {
    const isPassed = gameStatus === 'won';
    if (isPassed) {
      const xpEarned = totalScore * 2;
      const stars = totalScore >= 450 ? 3 : totalScore >= 350 ? 2 : 1;
      completeLevel(2, totalScore, stars);
      addScore(totalScore, xpEarned);
      unlockAchievement('grammar_hero');
      if (correctCount >= 10) {
        unlockAchievement('grammar_god');
      }
    }
    goBack();
  };

  const answerLabels = ['A', 'B', 'C', 'D'];
  const answerColors = ['#9B4DCA', '#00E5FF', '#FF69B4', '#FFE082'];

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: 'url(/images/backgrounds/boss-arena.jpg)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C]/80 via-[#2B203C]/50 to-[#2B203C]" />


      {/* Damage Numbers */}
      <AnimatePresence>
        {damageNumbers.map(d => (
          <motion.div
            key={d.id}
            className={`absolute z-50 font-black text-3xl ${d.type === 'damage' ? 'text-red-400' : 'text-[#FF00FF]'}`}
            style={{ left: `${d.x}%`, top: `${d.y}%` }}
            initial={{ opacity: 1, y: 0, scale: 0.5 }}
            animate={{ opacity: 0, y: -80, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          >
            {d.type === 'damage' ? `-${d.value}` : `-${d.value}`}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Slash Effect */}
      <AnimatePresence>
        {showSlash && (
          <motion.div
            className="absolute right-1/4 top-1/3 w-32 h-2 bg-gradient-to-r from-transparent via-white to-transparent z-40"
            style={{ transform: 'rotate(-30deg)' }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 300, opacity: [0, 1, 0] }}
            transition={{ duration: 0.4 }}
          />
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                playSound('click');
                goBack();
              }}
              className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => {
                if (!shieldActive) {
                  if ((state.player.inventory?.shields || 0) > 0) {
                    playSound('click');
                    useItem('shields');
                    setShieldActive(true);
                  } else {
                    playSound('error');
                  }
                }
              }}
              className={`p-2 rounded-xl border flex items-center gap-2 transition-all ${
                shieldActive ? 'bg-blue-500/30 border-blue-500 text-blue-400' : 
                (state.player.inventory?.shields || 0) > 0 ? 'bg-white/10 border-white/10 text-white hover:bg-white/20' : 'bg-gray-500/20 border-gray-500/20 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Shield className={`w-6 h-6`} />
              <span className="text-sm font-bold pr-1">{shieldActive ? 'Active' : state.player.inventory?.shields || 0}</span>
            </button>
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-[#4488FF]">Grammar Defense</h1>
            <p className="text-white/50 text-xs">Question {currentQuestionIndex + 1}</p>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#FFE082]" />
            <span className="text-[#FFE082] font-bold">x{combo}</span>
          </div>
        </div>

        {/* Battle Arena */}
        <div className="flex-1 flex flex-col">
          {/* Combatants */}
          <div className="flex justify-between items-end mb-4 md:mb-8 px-2 md:px-4">
            {/* Player */}
            <motion.div
              className="flex flex-col items-center"
              animate={playerShaking ? { x: [-8, 8, -4, 4, 0] } : {}}
              transition={{ duration: 0.5 }}
            >
              <div className="relative">
                <img
                  src="/images/characters/lexi-normal.png"
                  alt="Player"
                  className="w-16 h-16 md:w-24 md:h-24 object-cover rounded-full border-4 border-[#9B4DCA]"
                />
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#9B4DCA] rounded-full flex items-center justify-center">
                  <Swords className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className="text-white font-bold mt-2">You</p>
              <div className="w-24 md:w-32 mt-1">
                <div className="health-bar-container">
                  <motion.div
                    className="health-bar-fill"
                    style={{ background: 'linear-gradient(90deg, #00E5FF, #00B8D4)' }}
                    animate={{ width: `${playerHp}%` }}
                  />
                </div>
                <p className="text-white/60 text-xs text-center mt-1">{playerHp}/100</p>
              </div>
            </motion.div>

            {/* VS */}
            <div className="text-3xl md:text-4xl font-black text-[#FF00FF] animate-pulse">VS</div>

            {/* Enemy */}
            <motion.div
              className="flex flex-col items-center"
              animate={enemyShaking ? { x: [-8, 8, -4, 4, 0], scale: [1, 0.95, 1] } : { scale: [1, 1.02, 1] }}
              transition={enemyShaking ? { duration: 0.5 } : { duration: 3, repeat: Infinity }}
            >
              <div className="relative">
                <img
                  src="/images/characters/shadow-error.png"
                  alt={enemyName}
                  className="w-16 h-16 md:w-24 md:h-24 object-cover rounded-full border-4 border-[#FF00FF]"
                />
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#FF00FF] rounded-full flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className="text-white font-bold mt-2">{enemyName}</p>
              <div className="w-24 md:w-32 mt-1">
                <div className="health-bar-container">
                  <motion.div
                    className="health-bar-fill"
                    animate={{ width: `${(enemyHp / maxEnemyHp) * 100}%` }}
                  />
                </div>
                <p className="text-white/60 text-xs text-center mt-1">{enemyHp}/{maxEnemyHp}</p>
              </div>
            </motion.div>
          </div>

          {/* Question */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              className="glass-panel rounded-2xl md:rounded-3xl p-4 md:p-6 mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Gram Guide */}
              <div className="flex items-center gap-2 mb-4">
                <img
                  src="/images/characters/gram-normal.png"
                  alt="Gram"
                  className="w-8 h-8 rounded-full border border-[#4488FF]"
                />
                <span className="text-[#4488FF] text-sm font-bold">Gram says:</span>
              </div>

              <p className="text-white text-base md:text-lg font-semibold mb-2">
                {currentQuestion?.question}
              </p>

              {showResult && (
                <motion.div
                  className={`p-3 rounded-xl mb-4 ${isCorrect ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <p className="font-bold">{isCorrect ? 'Correct!' : 'Incorrect!'}</p>
                  {!isCorrect && (
                    <p className="text-sm mt-1">
                      Correct answer: {currentQuestion?.options[currentQuestion.correctIndex]}
                    </p>
                  )}
                  <p className="text-sm mt-1 opacity-80">{currentQuestion?.explanation}</p>
                </motion.div>
              )}

              {/* Answer Options */}
              <div className="grid grid-cols-1 gap-3">
                {currentQuestion?.options.map((option, index) => {
                  let borderColor = answerColors[index];
                  let bgColor = `${answerColors[index]}15`;

                  if (showResult) {
                    if (index === currentQuestion.correctIndex) {
                      borderColor = '#4CAF50';
                      bgColor = '#4CAF5020';
                    } else if (index === selectedAnswer && !isCorrect) {
                      borderColor = '#F44336';
                      bgColor = '#F4433620';
                    }
                  }

                  return (
                    <motion.button
                      key={index}
                      onClick={() => handleAnswer(index)}
                      disabled={showResult}
                      className="w-full text-left px-4 py-3 rounded-xl border-2 transition-all"
                      style={{
                        borderColor,
                        backgroundColor: bgColor,
                      }}
                      whileHover={!showResult ? { scale: 1.02, x: 5 } : {}}
                      whileTap={!showResult ? { scale: 0.98 } : {}}
                    >
                      <span className="font-bold mr-2" style={{ color: answerColors[index] }}>
                        {answerLabels[index]}.
                      </span>
                      <span className="text-white">{option}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Next Button */}
              <AnimatePresence>
                {showResult && gameStatus === 'playing' && (
                  <motion.button
                    onClick={() => {
                      playSound('click');
                      nextQuestion();
                    }}
                    className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-[#9B4DCA] to-[#7B3FA0] text-white font-bold"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Next Question
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <GrammarTutorial onClose={closeTutorial} difficulty={state.settings.difficulty} />
        )}
      </AnimatePresence>

      {/* Tutorial Re-open Button (when not in tutorial) */}
      {!showTutorial && (
        <motion.button
          onClick={() => setShowTutorial(true)}
          className="fixed bottom-4 right-4 z-40 p-3 rounded-full bg-gradient-to-br from-[#4488FF] to-[#9B4DCA] text-white shadow-lg shadow-blue-500/30 hover:scale-110 transition-transform"
          title="View Tutorial"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <BookOpen className="w-5 h-5" />
        </motion.button>
      )}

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
                  <Star className="w-16 h-16 text-[#FFE082] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Victory!</h2>
                </>
              ) : (
                <>
                  <Heart className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-red-400 mb-2">Level Failed...</h2>
                  <p className="text-white/60 mb-2">Target: Defeat the Monster</p>
                </>
              )}
              <p className="text-white/60 mb-2">Correct: {correctCount}/{currentQuestionIndex + 1}</p>
              <p className="text-white/60 mb-2">Max Combo: x{maxCombo}</p>
              <p className={`text-xl font-bold mb-2 ${gameStatus === 'won' ? 'text-[#FFE082]' : 'text-red-400'}`}>
                Score: {totalScore}
              </p>
              {gameStatus === 'won' && (() => {
                const finalCoins = Math.floor(totalScore * (1 + state.player.streak * 0.1));
                return (
                  <div className="bg-[#FFD700]/10 border border-[#FFD700]/30 rounded-xl px-4 py-3 mb-6">
                    <p className="text-[#FFD700] font-bold text-sm">🪙 Coins Earned: +{finalCoins}</p>
                    {state.player.streak > 0 && (
                      <p className="text-[#FFD700]/70 text-xs mt-1">
                        (Includes +{state.player.streak * 10}% streak bonus!)
                      </p>
                    )}
                    <p className="text-white/50 text-xs mt-1">Total: {state.player.coins + finalCoins} coins</p>
                  </div>
                );
              })()}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setQuestions(shuffleArray(grammarQuestions).slice(0, 10));
                    setCurrentQuestionIndex(0);
                    setPlayerHp(100);
                    setEnemyHp(maxEnemyHp);
                    setCombo(0);
                    setMaxCombo(0);
                    setTotalScore(0);
                    setCorrectCount(0);
                    setGameStatus('playing');
                    setSelectedAnswer(null);
                    setShowResult(false);
                    setShowLevelComplete(false);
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
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#9B4DCA] to-[#7B3FA0] text-white font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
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
