import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Zap, RotateCcw, Crown, Skull, ChevronLeft, Trophy, BookOpen, X } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { vocabularyWords } from '@/data/vocabulary';
import { grammarQuestions } from '@/data/grammar';

// ─── Tutorial Steps ────────────────────────────────────────
const getTutorialSteps = () => {
  return [
    {
      id: 0,
      title: '⚔️ Final Boss: Shadow Error',
      description: 'The time has come! You must use everything you have learned to defeat the Shadow Error.',
      charText: "This is it! Use all your language skills to defeat it! 🛡️",
    },
    {
      id: 1,
      title: '🔄 Four Phases',
      description: 'The boss battle has four phases: Vocabulary, Grammar, Conversation, and Reading. You must survive them all!',
      charText: 'Each phase tests a different skill. Stay focused! 🧠',
    },
    {
      id: 2,
      title: '⏱️ Timer and Combos',
      description: 'Answer correctly before the timer runs out to deal damage. Chain correct answers together for a Combo bonus!',
      charText: 'Watch the timer bar! If it runs out, the Shadow Error will attack! ⚡',
    },
    {
      id: 3,
      title: '❤️ Health and Survival',
      description: 'Wrong answers or timeouts will cause you to take damage. If your health reaches zero, you lose!',
      charText: 'We believe in you! Defeat the Shadow Error and save the Language World! 🌟',
    }
  ];
};

// ─── Tutorial Component ─────────────────────────────────────
function BossTutorial({ onClose }: { onClose: () => void }) {
  const steps = getTutorialSteps();
  const [step, setStep] = useState(0);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" />
      <motion.div key={step}
        className="relative z-10 w-full max-w-lg mx-4 rounded-3xl bg-gradient-to-br from-[#1a0f28] via-[#2B203C] to-[#1e1030] border border-red-500/30 shadow-2xl overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
        
        <div className="h-1 w-full bg-gradient-to-r from-[#FF00FF] via-[#FF0000] to-[#FF00FF]" />
        
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className={`rounded-full transition-all duration-300 ${i === step ? 'w-6 h-2 bg-[#FF00FF]' : i < step ? 'w-2 h-2 bg-[#FF00FF]/40' : 'w-2 h-2 bg-white/20'}`} />
            ))}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-3 px-5 pb-3">
          <motion.img src="/images/characters/lexi-normal.png" alt="Lexi"
            className="w-14 h-14 rounded-full object-cover border-2 border-[#FF00FF] flex-shrink-0 bg-[#2B203C]"
            animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} />
          <div className="bg-white/10 rounded-2xl rounded-tl-none px-4 py-2.5 flex-1 border border-[#FF00FF]/30">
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
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FF00FF] to-[#FF0000] text-white font-bold hover:opacity-90 hover:shadow-[0_0_15px_rgba(255,0,255,0.5)] transition-all text-sm flex items-center justify-center gap-2">
            {isLast ? 'FIGHT!' : 'Next →'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

type BossPhase = 'vocabulary' | 'grammar' | 'conversation' | 'reading' | 'defeated';

interface DamageNumber {
  id: number;
  value: number;
  side: 'player' | 'enemy';
}

export default function FinalBoss() {
  const { state, navigateTo, completeLevel, unlockAchievement, addScore, dispatch, goBack } = useGame();
  const { playSound, setBgmTrack } = useSoundManager();
  const [phase, setPhase] = useState<BossPhase>('vocabulary');
  const [playerHp, setPlayerHp] = useState(100);
  const [bossHp, setBossHp] = useState(500);
  const [bossMaxHp] = useState(500);
  const [combo, setCombo] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const [enemyShaking, setEnemyShaking] = useState(false);
  const [playerShaking, setPlayerShaking] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [showPhaseTransition, setShowPhaseTransition] = useState(false);

  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem('bossTutorialSeen');
  });

  const closeTutorial = useCallback(() => {
    localStorage.setItem('bossTutorialSeen', 'true');
    setShowTutorial(false);
  }, []);

  // Timer State
  const timePerQuestion = useMemo(() => {
    // Base time per question type (medium difficulty)
    const phaseBaseTimes = {
      vocabulary: 15,
      grammar: 20,
      conversation: 25,
      reading: 60,
      defeated: 0
    };
    
    const baseTime = phaseBaseTimes[phase] || 20;

    switch (state.settings.difficulty) {
      case 'easy': return Math.round(baseTime * 1.5);
      case 'hard': return Math.round(baseTime * 0.75);
      case 'medium':
      default: return baseTime;
    }
  }, [state.settings.difficulty, phase]);

  const [timeLeft, setTimeLeft] = useState(timePerQuestion);
  const [timerActive, setTimerActive] = useState(false);

  const resetTimer = useCallback(() => {
    setTimeLeft(timePerQuestion);
    setTimerActive(true);
  }, [timePerQuestion]);

  // Manage Boss BGM
  useEffect(() => {
    setBgmTrack('boss');
    return () => {
      setBgmTrack('adventure');
    };
  }, [setBgmTrack]);

  // Vocabulary Phase State
  const [scrambleWord, setScrambleWord] = useState('');
  const [scrambleAnswer, setScrambleAnswer] = useState('');
  const [scrambleTarget, setScrambleTarget] = useState('');
  const [vocabCount, setVocabCount] = useState(0);

  // Grammar Phase State
  const [grammarQ, setGrammarQ] = useState(grammarQuestions[0]);
  const [grammarResult, setGrammarResult] = useState<'correct' | 'wrong' | null>(null);
  const [grammarCount, setGrammarCount] = useState(0);

  // Conversation Phase State
  const [convQuestion, setConvQuestion] = useState('');
  const [convOptions, setConvOptions] = useState<string[]>([]);
  const [convCorrect, setConvCorrect] = useState(0);

  // Reading Phase State
  const [readingPassage, setReadingPassage] = useState('');
  const [readingQuestion, setReadingQuestion] = useState('');
  const [readingOptions, setReadingOptions] = useState<string[]>([]);
  const [readingCorrect, setReadingCorrect] = useState(0);

  const addDamageNumber = useCallback((value: number, side: 'player' | 'enemy') => {
    const id = Date.now() + Math.random();
    setDamageNumbers(prev => [...prev, { id, value, side }]);
    setTimeout(() => setDamageNumbers(prev => prev.filter(d => d.id !== id)), 1500);
  }, []);

  const bossPhaseInfo: Record<BossPhase, { name: string; color: string; description: string }> = {
    vocabulary: { name: 'Phase 1: Vocabulary', color: '#FF69B4', description: 'Unscramble the words!' },
    grammar: { name: 'Phase 2: Grammar', color: '#4488FF', description: 'Fix the grammar errors!' },
    conversation: { name: 'Phase 3: Conversation', color: '#00E5FF', description: 'Choose the best response!' },
    reading: { name: 'Phase 4: Reading', color: '#FFE082', description: 'Answer comprehension questions!' },
    defeated: { name: 'DEFEATED', color: '#FF0000', description: 'The Shadow Error falls!' },
  };

  const initVocabularyPhase = useCallback(() => {
    const word = vocabularyWords[Math.floor(Math.random() * vocabularyWords.length)];
    const shuffledArray = word.word.split('');
    let isSame = true;
    
    // Fisher-Yates shuffle to ensure it's actually scrambled
    while (isSame && word.word.length > 1) {
      for (let i = shuffledArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]];
      }
      if (shuffledArray.join('') !== word.word) {
        isSame = false;
      }
    }
    
    const shuffled = shuffledArray.join(' ');
    setScrambleTarget(word.word);
    setScrambleWord(shuffled);
    setScrambleAnswer('');
    resetTimer();
  }, [resetTimer]);

  const initGrammarPhase = useCallback(() => {
    const idx = Math.floor(Math.random() * grammarQuestions.length);
    setGrammarQ(grammarQuestions[idx]);
    setGrammarResult(null);
    resetTimer();
  }, [resetTimer]);

  const initConversationPhase = useCallback(() => {
    const scenarios = [
      { q: 'A friend says: "Thank you for your help!" What do you say?', options: ['You\'re welcome!', 'No thank YOU!', 'Why?', 'Goodbye.'], correct: 0 },
      { q: 'Someone asks: "How are you?" Best response:', options: ['I\'m fine, thanks. How are you?', 'Yes.', 'Why do you ask?', 'Go away.'], correct: 0 },
      { q: 'You want to ask for directions. What do you say?', options: ['Where is the station?', 'Station where?', 'I need station.', 'Tell me station.'], correct: 0 },
      { q: 'At a restaurant: "Would you like anything to drink?"', options: ['Yes, water please.', 'I don\'t know.', 'Why?', 'No money.'], correct: 0 },
    ];
    const s = scenarios[Math.floor(Math.random() * scenarios.length)];
    setConvQuestion(s.q);
    setConvOptions(s.options);
    setConvCorrect(s.correct);
    resetTimer();
  }, [resetTimer]);

  const initReadingPhase = useCallback(() => {
    const passages = [
      {
        passage: 'The English language has over 170,000 words in current use. However, an average native speaker knows between 20,000 to 35,000 words. Learning just 3,000 of the most common words will help you understand about 90% of everyday English conversations.',
        question: 'How many words does an average native speaker know?',
        options: ['All 170,000 words', '20,000 to 35,000 words', 'Only 3,000 words', '90% of words'],
        correct: 1,
      },
      {
        passage: 'Reading is one of the best ways to improve your English vocabulary. When you read, you encounter words in context, which helps you understand their meaning naturally. Studies show that reading for just 15 minutes a day can significantly improve language skills over time.',
        question: 'According to the passage, why is reading good for vocabulary?',
        options: ['It\'s fast', 'You see words in context', 'It\'s easy', 'It\'s free'],
        correct: 1,
      },
    ];
    const p = passages[Math.floor(Math.random() * passages.length)];
    setReadingPassage(p.passage);
    setReadingQuestion(p.question);
    setReadingOptions(p.options);
    setReadingCorrect(p.correct);
    resetTimer();
  }, [resetTimer]);

  // Initialize phases
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    initVocabularyPhase();
  }, [initVocabularyPhase]);

  const advancePhase = () => {
    const phases: BossPhase[] = ['vocabulary', 'grammar', 'conversation', 'reading'];
    const currentIdx = phases.indexOf(phase);
    if (currentIdx < phases.length - 1) {
      setShowPhaseTransition(true);
      setTimeout(() => {
        const nextPhase = phases[currentIdx + 1];
        setPhase(nextPhase);
        setShowPhaseTransition(false);
        if (nextPhase === 'vocabulary') initVocabularyPhase();
        else if (nextPhase === 'grammar') initGrammarPhase();
        else if (nextPhase === 'conversation') initConversationPhase();
        else if (nextPhase === 'reading') initReadingPhase();
      }, 2000);
    }
  };

  const dealDamageToBoss = useCallback((damage: number) => {
    playSound('hit');
    setShowSlash(true);
    setShowFlash(true);
    setEnemyShaking(true);
    addDamageNumber(damage, 'enemy');
    
    setTimeout(() => {
      setShowSlash(false);
      setShowFlash(false);
      setEnemyShaking(false);
      setBossHp(prev => {
        const newHp = Math.max(0, prev - damage);
        if (newHp <= 0) {
          playSound('level_up');
          confetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.5 }
          });
          setGameStatus('won');
          setTimerActive(false);
          // Boss defeat gives massive points
          const score = (totalScore * 4) + 1000;
          setTotalScore(score);
          unlockAchievement('shadow_slayer');
          dispatch({
            type: 'UPDATE_PLAYER',
            player: {
              endingsUnlocked: [...state.player.endingsUnlocked || [], 'true'],
            },
          });
          setTimeout(() => {
            const stars = score >= 1000 ? 3 : score >= 600 ? 2 : 1;
            completeLevel(6, score, stars);
            addScore(score, score * 5); // Huge XP boost for beating the game
            navigateTo('ending');
          }, 3000);
        }
        return newHp;
      });
    }, 500);
  }, [addDamageNumber, addScore, completeLevel, dispatch, navigateTo, playSound, state.player.endingsUnlocked, totalScore, unlockAchievement]);

  const dealDamageToPlayer = useCallback((damage: number) => {
    playSound('error');
    setPlayerShaking(true);
    setShowFlash(true);
    addDamageNumber(damage, 'player');
    
    setTimeout(() => {
      setPlayerShaking(false);
      setShowFlash(false);
      setPlayerHp(prev => {
        const newHp = Math.max(0, prev - damage);
        if (newHp <= 0) {
          setGameStatus('lost');
          setTimerActive(false);
        }
        return newHp;
      });
    }, 500);
  }, [addDamageNumber, playSound]);

  const handleTimeout = useCallback(() => {
    setTimerActive(false);
    setCombo(0);
    dealDamageToPlayer(15);
    
    setTimeout(() => {
      if (gameStatus === 'playing') {
        if (phase === 'vocabulary') initVocabularyPhase();
        else if (phase === 'grammar') initGrammarPhase();
        else if (phase === 'conversation') initConversationPhase();
        else if (phase === 'reading') initReadingPhase();
      }
    }, 1000);
  }, [dealDamageToPlayer, gameStatus, initConversationPhase, initGrammarPhase, initReadingPhase, initVocabularyPhase, phase]);

  useEffect(() => {
    if (!timerActive || gameStatus !== 'playing' || showPhaseTransition || showTutorial) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timerActive, gameStatus, showPhaseTransition, showTutorial, handleTimeout]);

  // Vocabulary Phase Handler
  const handleVocabSubmit = () => {
    setTimerActive(false);
    playSound('click');
    if (!scrambleAnswer) return;
    const correct = scrambleAnswer.toUpperCase().trim() === scrambleTarget.toUpperCase();
    if (correct) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      const dmg = 20 + (newCombo > 3 ? 10 : 0);
      dealDamageToBoss(dmg);
      setTotalScore(prev => prev + 15);
      setVocabCount(prev => {
        const newCount = prev + 1;
        if (newCount >= 3) {
          advancePhase();
          return 0;
        }
        return newCount;
      });
      initVocabularyPhase();
    } else {
      setCombo(0);
      dealDamageToPlayer(10);
      setScrambleAnswer('');
      initVocabularyPhase();
    }
  };

  // Grammar Phase Handler
  const handleGrammarAnswer = (idx: number) => {
    setTimerActive(false);
    playSound('click');
    if (grammarResult) return;
    const correct = idx === grammarQ.correctIndex;
    setGrammarResult(correct ? 'correct' : 'wrong');
    if (correct) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      const dmg = 20 + (newCombo > 3 ? 10 : 0);
      setTimeout(() => {
        dealDamageToBoss(dmg);
        setTotalScore(prev => prev + 15);
        setGrammarCount(prev => {
          const newCount = prev + 1;
          if (newCount >= 3) {
            advancePhase();
            return 0;
          }
          return newCount;
        });
        
        // Ensure this is outside the state updater!
        if (grammarCount + 1 < 3) {
          setTimeout(() => {
            initGrammarPhase();
          }, 500);
        }
      }, 500);
    } else {
      setCombo(0);
      setTimeout(() => {
        dealDamageToPlayer(10);
        setTimeout(() => {
          initGrammarPhase();
        }, 1000);
      }, 500);
    }
  };

  // Conversation Phase Handler
  const handleConvAnswer = (idx: number) => {
    setTimerActive(false);
    playSound('click');
    const correct = idx === convCorrect;
    if (correct) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      const dmg = 25 + (newCombo > 3 ? 10 : 0);
      dealDamageToBoss(dmg);
      setTotalScore(prev => prev + 20);
      advancePhase();
    } else {
      setCombo(0);
      dealDamageToPlayer(15);
      initConversationPhase();
    }
  };

  // Reading Phase Handler
  const handleReadingAnswer = (idx: number) => {
    setTimerActive(false);
    playSound('click');
    const correct = idx === readingCorrect;
    if (correct) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      const dmg = 25 + (newCombo > 3 ? 10 : 0);
      dealDamageToBoss(dmg);
      setTotalScore(prev => prev + 20);
      // This is the final phase - continue until boss defeated
      setTimeout(() => initReadingPhase(), 1000);
    } else {
      setCombo(0);
      dealDamageToPlayer(15);
      setTimeout(() => initReadingPhase(), 1000);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#1a0a1a] overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: 'url(/images/backgrounds/boss-arena.jpg)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a0a1a]/80 via-transparent to-[#1a0a1a]/90" />

      {/* Back Button */}
      <div className="absolute top-4 left-4 z-40">
        <button
          onClick={() => {
            playSound('click');
            goBack();
          }}
          className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all backdrop-blur-md border border-white/10"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      </div>

      {/* Lightning Effect */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-0 left-1/4 w-1 h-full bg-gradient-to-b from-transparent via-[#FF00FF]/30 to-transparent"
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 5 }}
        />
        <motion.div
          className="absolute top-0 right-1/3 w-1 h-full bg-gradient-to-b from-transparent via-[#9B4DCA]/30 to-transparent"
          animate={{ opacity: [0, 0.3, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 7, delay: 2 }}
        />
      </div>

      {/* Damage Numbers */}
      <AnimatePresence>
        {damageNumbers.map(d => (
          <motion.div
            key={d.id}
            className={`absolute z-50 font-black text-4xl ${d.side === 'enemy' ? 'text-[#FF00FF] right-1/4' : 'text-red-500 left-1/4'}`}
            style={{ top: '30%' }}
            initial={{ opacity: 1, y: 0, scale: 0.5 }}
            animate={{ opacity: 0, y: -100, scale: 1.5 }}
            transition={{ duration: 1.2 }}
          >
            {d.value}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Slash Effect & Boss Sparks */}
      <AnimatePresence>
        {showSlash && (
          <div className="absolute right-1/4 top-1/4 z-40 pointer-events-none">
            {/* The X Slash */}
            <motion.div
              className="absolute -translate-x-1/2 -translate-y-1/2 w-64 h-2 bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent shadow-[0_0_20px_#00E5FF]"
              style={{ transform: 'rotate(-45deg)' }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 1, 0], scale: 1.5 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            />
            <motion.div
              className="absolute -translate-x-1/2 -translate-y-1/2 w-64 h-2 bg-gradient-to-r from-transparent via-[#FF00FF] to-transparent shadow-[0_0_20px_#FF00FF]"
              style={{ transform: 'rotate(45deg)' }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 1, 0], scale: 1.5 }}
              transition={{ duration: 0.25, ease: "easeOut", delay: 0.05 }}
            />
            
            {/* Particle Sparks */}
            {!state.settings.reducedMotion && [...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{ 
                  backgroundColor: i % 2 === 0 ? '#00E5FF' : '#FF00FF',
                  boxShadow: `0 0 10px ${i % 2 === 0 ? '#00E5FF' : '#FF00FF'}` 
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1.5 }}
                animate={{
                  x: Math.cos((i * Math.PI * 2) / 12) * (100 + Math.random() * 50),
                  y: Math.sin((i * Math.PI * 2) / 12) * (100 + Math.random() * 50),
                  opacity: 0,
                  scale: 0
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Player Hit Sparks */}
      <AnimatePresence>
        {playerShaking && !state.settings.reducedMotion && (
          <div className="absolute left-1/4 top-1/3 z-40 pointer-events-none">
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-red-500"
                style={{ boxShadow: '0 0 15px #FF0000' }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 2 }}
                animate={{
                  x: (Math.random() - 0.5) * 200,
                  y: (Math.random() - 0.5) * 200,
                  opacity: 0,
                  scale: 0
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Screen Flash */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            className="absolute inset-0 bg-white mix-blend-overlay z-30 pointer-events-none"
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4 pt-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-[#FF00FF]" />
            <h1 className="text-xl font-bold text-[#FF00FF]">FINAL BOSS</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4 text-[#FFE082]" />
              <span className="text-white font-bold">{totalScore}</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-[#FFE082]" />
              <span className="text-[#FFE082] font-bold">x{combo}</span>
            </div>
          </div>
        </div>

        {/* Boss Info */}
        <div className="text-center z-10 w-full max-w-md mx-auto mb-4">
          {/* Timer Bar */}
            {gameStatus === 'playing' && phase !== 'defeated' && !showPhaseTransition && (
              <motion.div 
                className="w-full bg-black/70 h-2 rounded-full overflow-hidden border border-white/20 mb-2 relative"
                animate={timeLeft <= 5 ? { 
                  scale: [1, 1.02, 1],
                  boxShadow: ['0 0 5px rgba(255,0,0,0)', '0 0 15px rgba(255,0,0,0.8)', '0 0 5px rgba(255,0,0,0)']
                } : {}}
                transition={timeLeft <= 5 ? { duration: 0.5, repeat: Infinity } : {}}
              >
                <motion.div 
                  className={`h-full ${timeLeft <= 5 ? 'bg-[#FF0000]' : 'bg-gradient-to-r from-[#00E5FF] to-[#00B8D4]'}`}
                  initial={{ width: '100%' }}
                  animate={{ width: `${(timeLeft / timePerQuestion) * 100}%` }}
                  transition={{ duration: 1, ease: 'linear' }}
                />
              </motion.div>
            )}

            <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-md mb-1">
              {bossPhaseInfo[phase].name}
            </h2>
            
            <p className="text-[#FFE082] font-semibold text-sm md:text-base drop-shadow-md">
              {bossPhaseInfo[phase].description}
            </p>
          </div>

        {/* Combatants */}
        <div className="flex justify-between items-end px-4 relative z-10 -mb-4 pointer-events-none mt-auto md:absolute md:bottom-0 md:left-0 md:right-0 md:px-12 md:-mb-4 md:mt-0">
          {/* Player */}
          <motion.div
            className="flex flex-col items-center"
            animate={playerShaking ? { x: [-10, 10, -5, 5, 0], scale: [1, 0.95, 1] } : { scale: [1, 1.02, 1] }}
            transition={playerShaking ? { duration: 0.5 } : { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="flex items-center gap-1 mb-1">
              <Swords className="w-4 h-4 text-[#9B4DCA]" />
              <p className="text-white font-bold text-sm">You</p>
            </div>
            <div className="w-28 mb-2">
              <div className="health-bar-container">
                <motion.div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ background: 'linear-gradient(90deg, #00E5FF, #00B8D4)' }}
                  animate={{ width: `${playerHp}%` }}
                />
              </div>
              <p className="text-white/60 text-xs text-center">{playerHp}/100</p>
            </div>
            <div className="relative">
              <img
                src="/images/characters/lexi-normal.png"
                alt="Player"
                className="h-36 md:h-[400px] lg:h-[500px] object-contain drop-shadow-[0_0_15px_rgba(155,77,202,0.6)] translate-y-2 md:translate-y-10"
              />
            </div>
          </motion.div>

          {/* Boss */}
          <motion.div
            className="flex flex-col items-center"
            animate={enemyShaking ? { x: [-10, 10, -5, 5, 0], scale: [1, 0.9, 1] } : { scale: [1, 1.03, 1] }}
            transition={enemyShaking ? { duration: 0.5 } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="flex items-center gap-1 mb-1">
              <Skull className="w-4 h-4 text-[#FF00FF]" />
              <p className="text-[#FF00FF] font-bold text-sm">Shadow Error</p>
            </div>
            <div className="w-36 mb-2">
              <div className="health-bar-container">
                <motion.div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ background: 'linear-gradient(90deg, #FF00FF, #FF0000)' }}
                  animate={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
                />
              </div>
              <p className="text-white/60 text-xs text-center">{bossHp}/{bossMaxHp}</p>
            </div>
            <div className="relative">
              <img
                src="/images/characters/shadow-error.png"
                alt="Shadow Error"
                className="h-44 md:h-[450px] lg:h-[600px] object-contain drop-shadow-[0_0_25px_rgba(255,0,255,0.8)] translate-y-2 md:translate-y-16"
              />
            </div>
          </motion.div>
        </div>

        {/* Phase Transition */}
        <AnimatePresence>
          {showPhaseTransition && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.h2
                className="text-4xl font-black text-[#FF00FF]"
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ duration: 0.5 }}
              >
                PHASE CHANGE!
              </motion.h2>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Boss Defeated */}
        <AnimatePresence>
          {phase === 'defeated' && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div className="text-center" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <motion.h2
                  className="text-5xl font-black text-[#FFE082] mb-4"
                  animate={{ textShadow: ['0 0 20px #FFE082', '0 0 40px #FFE082', '0 0 20px #FFE082'] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  VICTORY!
                </motion.h2>
                <p className="text-white text-xl">Shadow Error has been defeated!</p>
                <p className="text-[#FFE082] text-2xl font-bold mt-4">Final Score: {totalScore}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Content */}
        {gameStatus === 'playing' && !showPhaseTransition && phase !== 'defeated' && !showTutorial && (
          <div className="w-full max-w-xl mx-auto glass-panel rounded-3xl p-4 md:p-8 relative z-20 pointer-events-auto mb-4 md:my-auto">
            {/* Vocabulary Phase */}
            {phase === 'vocabulary' && (
              <div className="text-center">
                <p className="text-[#FF69B4] font-bold mb-2">Unscramble this word:</p>
                <p className="text-2xl md:text-3xl font-mono font-bold text-white tracking-widest md:tracking-[0.5em] mb-6 break-words">{scrambleWord}</p>
                <input
                  type="text"
                  value={scrambleAnswer}
                  onChange={(e) => setScrambleAnswer(e.target.value)}
                  placeholder="Your answer..."
                  className="w-full max-w-xs mx-auto px-4 py-3 rounded-xl bg-white/10 border-2 border-[#FF69B4]/50 text-white placeholder-white/30 focus:border-[#FF69B4] focus:outline-none text-center text-lg uppercase mb-4"
                  onKeyDown={(e) => e.key === 'Enter' && handleVocabSubmit()}
                />
                <button
                  onClick={handleVocabSubmit}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#FF69B4] to-[#FF4081] text-white font-bold hover:shadow-lg transition-all"
                >
                  Submit
                </button>
                <p className="text-white/40 text-xs mt-4">{vocabCount + 1}/3 words this phase</p>
              </div>
            )}

            {/* Grammar Phase */}
            {phase === 'grammar' && (
              <div>
                <p className="text-[#4488FF] font-bold mb-4">{grammarQ.question}</p>
                <div className="space-y-2">
                  {grammarQ.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleGrammarAnswer(idx)}
                      disabled={grammarResult !== null}
                      className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                        grammarResult === 'correct' && idx === grammarQ.correctIndex
                          ? 'border-green-500 bg-green-500/20'
                          : grammarResult === 'wrong' && idx === grammarQ.correctIndex
                          ? 'border-green-500 bg-green-500/20'
                          : grammarResult === 'wrong' && idx !== grammarQ.correctIndex
                          ? 'border-red-500 bg-red-500/20'
                          : 'border-white/10 bg-white/5 hover:border-[#4488FF]'
                      }`}
                    >
                      <span className="text-[#4488FF] font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                      <span className="text-white">{opt}</span>
                    </button>
                  ))}
                </div>
                {grammarResult === 'wrong' && (
                  <p className="text-red-400 text-sm mt-3">{grammarQ.explanation}</p>
                )}
                <p className="text-white/40 text-xs mt-4 text-center">{grammarCount + 1}/3 questions this phase</p>
              </div>
            )}

            {/* Conversation Phase */}
            {phase === 'conversation' && (
              <div>
                <p className="text-[#00E5FF] font-bold mb-2">Conversation Challenge:</p>
                <p className="text-white mb-6">{convQuestion}</p>
                <div className="space-y-2">
                  {convOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleConvAnswer(idx)}
                      className="w-full text-left px-4 py-3 rounded-xl border-2 border-white/10 bg-white/5 text-white hover:border-[#00E5FF] hover:bg-[#00E5FF]/10 transition-all"
                    >
                      <span className="text-[#00E5FF] font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Reading Phase */}
            {phase === 'reading' && (
              <div>
                <div className="bg-white/5 rounded-xl p-4 mb-4 border border-white/10 max-h-32 overflow-y-auto">
                  <p className="text-white/80 text-sm">{readingPassage}</p>
                </div>
                <p className="text-[#FFE082] font-bold mb-4">{readingQuestion}</p>
                <div className="space-y-2">
                  {readingOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleReadingAnswer(idx)}
                      className="w-full text-left px-4 py-3 rounded-xl border-2 border-white/10 bg-white/5 text-white hover:border-[#FFE082] hover:bg-[#FFE082]/10 transition-all"
                    >
                      <span className="text-[#FFE082] font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Game Over */}
        {gameStatus === 'lost' && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="glass-panel rounded-3xl p-8 max-w-sm w-full mx-4 text-center border-2 border-red-500/30">
              <Skull className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-400 mb-2">Level Failed...</h2>
              <p className="text-white/60 mb-2">Target: Defeat the Shadow Error</p>
              <p className="text-white/60 mb-4">The Shadow Error was too strong this time.</p>
              <p className="text-[#FFE082] text-xl font-bold mb-6">Score: {totalScore}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    playSound('click');
                    setPhase('vocabulary');
                    setPlayerHp(100);
                    setBossHp(500);
                    setCombo(0);
                    setTotalScore(0);
                    setGameStatus('playing');
                    setVocabCount(0);
                    initVocabularyPhase();
                  }}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#FF00FF] to-[#9B4DCA] text-white font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    goBack();
                  }}
                  className="flex-1 py-3 rounded-2xl bg-red-500/20 text-red-300 font-bold hover:bg-red-500/30 transition-all flex items-center justify-center gap-2"
                >
                  Menu
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tutorial Overlay */}
        <AnimatePresence>
          {showTutorial && (
            <BossTutorial onClose={closeTutorial} />
          )}
        </AnimatePresence>

        {/* Tutorial Re-open Button */}
        {!showTutorial && (
          <motion.button
            onClick={() => setShowTutorial(true)}
            className="fixed bottom-4 right-4 z-40 p-3 rounded-full bg-gradient-to-br from-[#FF00FF] to-[#FF0000] text-white shadow-lg shadow-[#FF00FF]/30 hover:scale-110 transition-transform"
            title="View Tutorial"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <BookOpen className="w-5 h-5" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
