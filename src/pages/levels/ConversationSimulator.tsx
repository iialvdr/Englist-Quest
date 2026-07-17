import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Star, RotateCcw, ArrowRight, MessageCircle, Coins, BookOpen, X } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { fullConversationScenarios } from '@/data/conversations';
import { shuffleArray } from '@/utils/shuffle';

// ─── Tutorial Steps ────────────────────────────────────────
const getTutorialSteps = (difficulty: 'easy' | 'medium' | 'hard', targetScore: number) => {
  return [
    {
      id: 0,
      title: '👋 Welcome to Chat Sim!',
      description: 'I am Echo, your conversation partner. We will practice real-life English conversations together.',
      highlight: 'none',
      charText: "Hi! Ready to chat? I'll guide you through different scenarios! 🗣️",
    },
    {
      id: 1,
      title: '📖 Scenarios & Turns',
      description: 'You will face 3 different scenarios. In each scenario, we will take turns speaking back and forth.',
      highlight: 'progress',
      charText: 'Pay attention to the context of where we are and what we are talking about! 🏢',
    },
    {
      id: 2,
      title: '💬 Making Choices',
      description: 'When it is your turn, pick the most appropriate and polite response from the options provided. Better responses earn more points!',
      highlight: 'choices',
      charText: 'Think about politeness, relevance, and natural English flow! ✨',
    },
    {
      id: 3,
      title: '🎯 Scoring & Goals',
      description: `Your goal is to reach ${targetScore} points.${difficulty === 'hard' ? ' Since you are on HARD mode, feedback points on your messages will be hidden!' : ' You will see immediate feedback on whether your choice was Excellent, Good, or Poor.'}`,
      highlight: 'score',
      charText: 'Good luck! Try to choose the most natural and polite responses! 🏆',
    }
  ];
};

// ─── Tutorial Component ─────────────────────────────────────
function ConversationTutorial({ onClose, difficulty, targetScore }: { onClose: () => void, difficulty: 'easy' | 'medium' | 'hard', targetScore: number }) {
  const steps = getTutorialSteps(difficulty, targetScore);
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
        
        <div className="h-1 w-full bg-gradient-to-r from-[#00E5FF] via-[#9B4DCA] to-[#FFE082]" />
        
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className={`rounded-full transition-all duration-300 ${i === step ? 'w-6 h-2 bg-[#00E5FF]' : i < step ? 'w-2 h-2 bg-[#9B4DCA]' : 'w-2 h-2 bg-white/20'}`} />
            ))}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-3 px-5 pb-3">
          <motion.img src="/images/characters/echo-normal.png" alt="Echo"
            className="w-14 h-14 rounded-full object-cover border-2 border-[#00E5FF] flex-shrink-0 bg-[#2B203C]"
            animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} />
          <div className="bg-white/10 rounded-2xl rounded-tl-none px-4 py-2.5 flex-1 border border-[#00E5FF]/30">
            <p className="text-white/90 text-sm leading-relaxed">{current.charText}</p>
          </div>
        </div>

        <div className="px-5 pb-4">
          <h2 className="text-lg font-bold text-white mb-2">{current.title}</h2>
          
          {current.highlight === 'score' && (
             <div className="mb-3 flex justify-center items-center gap-2">
               <Star className="w-8 h-8 text-[#FFE082]" />
               <span className="text-[#FFE082] font-black text-2xl">Target: {targetScore}</span>
             </div>
          )}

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
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#00B8D4] text-white font-bold hover:opacity-90 hover:shadow-lg transition-all text-sm flex items-center justify-center gap-2">
            {isLast ? 'Start Chatting!' : 'Next →'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface ChatMessage {
  id: number;
  sender: 'npc' | 'player';
  text: string;
  score?: number;
}

export default function ConversationSimulator() {
  const { state, completeLevel, unlockAchievement, addScore, goBack } = useGame();
  const { playSound } = useSoundManager();

  const [scenarios] = useState(() =>
    shuffleArray(fullConversationScenarios).slice(0, 3).map(scenario => ({
      ...scenario,
      turns: scenario.turns.map(turn => ({
        ...turn,
        playerChoices: shuffleArray([...turn.playerChoices]),
      })),
    }))
  );
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showChoices, setShowChoices] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [typingText, setTypingText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageIdCounter = useRef(0);
  const isHandlingChoice = useRef(false);
  const lastSentTurn = useRef(''); // guard: prevent double-firing in React Strict Mode

  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem('conversationTutorialSeen');
  });

  const closeTutorial = useCallback(() => {
    localStorage.setItem('conversationTutorialSeen', 'true');
    setShowTutorial(false);
  }, []);

  const currentScenario = scenarios[currentScenarioIndex];
  const currentTurn = currentScenario?.turns[currentTurnIndex];

  // Target score depends on difficulty
  // Max possible score is 900 (3 scenarios * 3 turns * 100 max points per turn)
  const targetScore = state.settings.difficulty === 'hard' ? 750 : state.settings.difficulty === 'medium' ? 600 : 450;

  // When scenario/turn changes, send the NPC opener (guarded against double-fire)
  useEffect(() => {
    if (showTutorial) return;

    const key = `${currentScenarioIndex}-${currentTurnIndex}`;
    if (currentTurn && lastSentTurn.current !== key) {
      lastSentTurn.current = key;
      isHandlingChoice.current = false;
      
      if (currentTurnIndex === 0) {
        setMessages([]); // Clear chat for a fresh start on a new scenario
      }
      
      sendNpcMessage(currentTurn.npcMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScenarioIndex, currentTurnIndex, showTutorial]);

  const sendNpcMessage = (text: string) => {
    setShowChoices(false);
    setIsTyping(true);
    setTypingText('');

    if (state.settings.textSpeed === 'instant') {
      setIsTyping(false);
      const id = ++messageIdCounter.current;
      setMessages(prev => [...prev, { id, sender: 'npc', text }]);
      setShowChoices(true);
      return;
    }

    const delay = state.settings.textSpeed === 'slow' ? 60 : state.settings.textSpeed === 'fast' ? 15 : 30;
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setTypingText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
        setTypingText('');
        const id = ++messageIdCounter.current;
        setMessages(prev => [...prev, { id, sender: 'npc', text }]);
        setShowChoices(true);
      }
    }, delay);
  };

  const addNpcReply = (text: string, onDone?: () => void) => {
    setIsTyping(true);
    setTypingText('');

    if (state.settings.textSpeed === 'instant') {
      setIsTyping(false);
      const id = ++messageIdCounter.current;
      setMessages(prev => [...prev, { id, sender: 'npc', text }]);
      onDone?.();
      return;
    }

    const delay = state.settings.textSpeed === 'slow' ? 60 : state.settings.textSpeed === 'fast' ? 15 : 30;
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setTypingText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
        setTypingText('');
        const id = ++messageIdCounter.current;
        setMessages(prev => [...prev, { id, sender: 'npc', text }]);
        onDone?.();
      }
    }, delay);
  };

  const handleChoice = (choiceIndex: number) => {
    if (isHandlingChoice.current) return; // prevent double-click
    isHandlingChoice.current = true;

    const choice = currentTurn.playerChoices[choiceIndex];
    if (!choice) return;

    if (choice.score >= 20) playSound('success');
    else if (choice.score <= 5) playSound('error');
    else playSound('click');

    setShowChoices(false);
    const id = ++messageIdCounter.current;
    // Multiply score by 5 for better scaling
    const scaledScore = choice.score * 5;
    setMessages(prev => [...prev, { id, sender: 'player', text: choice.text, score: scaledScore }]);
    setTotalScore(prev => prev + scaledScore);

    // After player message, show NPC reply, then advance
    setTimeout(() => {
      addNpcReply(choice.response, () => {
        const isLastTurn = currentTurnIndex >= currentScenario.turns.length - 1;
        const isLastScenario = currentScenarioIndex >= scenarios.length - 1;

        setTimeout(() => {
          if (!isLastTurn) {
            // Next turn in same scenario
            setCurrentTurnIndex(prev => prev + 1);
          } else if (!isLastScenario) {
            // Next scenario
            playSound('success');
            setCurrentTurnIndex(0);
            setCurrentScenarioIndex(prev => prev + 1);
          } else {
            // All done!
            const finalScore = totalScore + scaledScore;
            if (finalScore >= targetScore) {
              playSound('level_up');
              confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
            }
            setShowLevelComplete(true);
          }
        }, 1500);
      });
    }, 400);
  };

  const handleFinish = () => {
    const isPassed = totalScore >= targetScore;
    if (isPassed) {
      const xpEarned = totalScore * 3;
      const stars = totalScore >= targetScore + 150 ? 3 : totalScore >= targetScore + 75 ? 2 : 1;
      completeLevel(3, totalScore, stars);
      addScore(totalScore, xpEarned);
      unlockAchievement('conversation_expert');
    }
    goBack();
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingText]);

  return (
    <div className="relative min-h-[100dvh] bg-[#2B203C] overflow-hidden flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-b from-[#1A1228] via-[#2B203C] to-[#1A1228]" />

      <div className="relative z-10 flex flex-col h-[100dvh] max-w-7xl mx-auto w-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b border-white/10 bg-white/5 backdrop-blur-sm flex-shrink-0 gap-3 md:gap-0">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-3">
              <button onClick={() => { playSound('click'); goBack(); }}
                className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all flex-shrink-0">
                <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              <h1 className="text-lg md:text-xl font-black text-[#00E5FF] md:hidden">Chat Sim</h1>
            </div>
            
            <div className="flex items-center gap-2 bg-[#FFE082]/10 px-3 py-1.5 md:hidden rounded-xl border border-[#FFE082]/20 flex-shrink-0">
              <Star className="w-4 h-4 text-[#FFE082]" />
              <span className="text-[#FFE082] font-black text-base">{totalScore}</span>
            </div>
          </div>
          
          <div className="text-center w-full md:w-auto overflow-x-auto pb-1 md:pb-0 hide-scrollbar">
            <h1 className="hidden md:block text-xl font-black text-[#00E5FF]">Conversation Simulator</h1>
            <div className="flex items-center justify-start md:justify-center gap-2 mt-1 min-w-max">
              {scenarios.map((s, i) => (
                <div key={i} className={`text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-full transition-all flex-shrink-0 ${
                  i < currentScenarioIndex ? 'bg-green-500/30 text-green-400' :
                  i === currentScenarioIndex ? 'bg-[#00E5FF]/20 text-[#00E5FF]' :
                  'bg-white/10 text-white/40'
                }`}>
                  {i < currentScenarioIndex ? '✓' : i + 1}. <span>{s.title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 bg-[#FFE082]/10 px-4 py-2 rounded-xl border border-[#FFE082]/20 flex-shrink-0">
            <Star className="w-5 h-5 text-[#FFE082]" />
            <span className="text-[#FFE082] font-black text-lg">{totalScore}</span>
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="flex flex-1 overflow-hidden">

          {/* Left: NPC Panel (desktop only) */}
          <div className="hidden md:flex flex-col items-center justify-between w-72 lg:w-80 flex-shrink-0 border-r border-white/10 bg-white/3 p-6">
            <div className="flex flex-col items-center gap-4 text-center w-full">
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} className="relative">
                <div className="absolute inset-0 rounded-full bg-[#00E5FF]/20 blur-2xl scale-150" />
                <img src="/images/characters/echo-normal.png" alt="Echo"
                  className="relative w-40 h-40 lg:w-48 lg:h-48 object-contain drop-shadow-2xl" />
              </motion.div>
              <div>
                <p className="text-[#00E5FF] font-black text-xl">Echo</p>
                <p className="text-white/50 text-sm">Your conversation partner</p>
              </div>
              <div className="glass-panel rounded-2xl p-4 w-full text-left">
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Current Scenario</p>
                <p className="text-white font-bold text-sm">{currentScenario?.title}</p>
                <p className="text-white/40 text-xs mt-1">Turn {currentTurnIndex + 1} of {currentScenario?.turns.length}</p>
              </div>
            </div>
            <div className="w-full glass-panel rounded-2xl p-4">
              <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Overall Progress</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">Scenario</span>
                  <span className="text-[#00E5FF] font-bold">{currentScenarioIndex + 1} / {scenarios.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">Total Score</span>
                  <span className="text-[#FFE082] font-bold">{totalScore}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">Target</span>
                  <span className="text-white/60">{targetScore} pts</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                  <div className="h-2 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#9B4DCA] transition-all duration-700"
                    style={{ width: `${Math.min((totalScore / targetScore) * 100, 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Chat Panel */}
          <div className="flex-1 flex flex-col overflow-hidden">

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <img src="/images/characters/echo-normal.png" alt="Echo"
                    className="w-20 h-20 rounded-full mx-auto mb-4 border-2 border-[#00E5FF] md:hidden" />
                  <MessageCircle className="w-12 h-12 text-[#00E5FF]/30 mx-auto mb-3" />
                  <p className="text-white/40">Echo is getting ready to chat…</p>
                </div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div key={msg.id}
                    className={`flex ${msg.sender === 'player' ? 'justify-end' : 'justify-start'}`}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                    <div className={`flex items-end gap-3 max-w-[75%] ${msg.sender === 'player' ? 'flex-row-reverse' : ''}`}>
                      <img
                        src={msg.sender === 'player' ? '/images/characters/lexi-normal.png' : '/images/characters/echo-normal.png'}
                        alt={msg.sender}
                        className={`w-9 h-9 rounded-full border flex-shrink-0 ${msg.sender === 'player' ? 'border-[#9B4DCA]' : 'border-[#00E5FF]'}`}
                      />
                      <div>
                        <div className={`px-4 py-3 rounded-2xl shadow-lg ${
                          msg.sender === 'player'
                            ? 'bg-gradient-to-br from-[#9B4DCA] to-[#7B3FA0] text-white rounded-br-sm'
                            : 'bg-white/10 backdrop-blur text-white rounded-bl-sm border border-white/10'
                        }`}>
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                        {msg.score !== undefined && state.settings.difficulty !== 'hard' && (
                          <p className={`text-xs mt-1 font-bold flex items-center gap-1 ${msg.sender === 'player' ? 'justify-end' : ''} ${
                            msg.score >= 100 ? 'text-green-400' : msg.score > 25 ? 'text-[#FFE082]' : 'text-red-400'
                          }`}>
                            {msg.score >= 100 ? '⭐ Excellent! ' : msg.score <= 25 ? '❌ Poor ' : '✓ Good '}
                            +{msg.score} pts
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing bubble */}
              {isTyping && (
                <motion.div className="flex items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <img src="/images/characters/echo-normal.png" alt="Echo"
                    className="w-9 h-9 rounded-full border border-[#00E5FF] flex-shrink-0" />
                  <div className="bg-white/10 backdrop-blur rounded-2xl rounded-bl-sm px-4 py-3 border border-white/10 max-w-[75%]">
                    <p className="text-white text-sm">{typingText || '…'}<span className="animate-typing-cursor">|</span></p>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Choice Buttons */}
            <AnimatePresence>
              {showChoices && !isTyping && currentTurn && (
                <motion.div className="p-4 md:p-6 border-t border-white/10 bg-white/5 backdrop-blur-sm flex-shrink-0"
                  initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
                  <p className="text-white/40 text-xs mb-3 flex items-center gap-2 uppercase tracking-widest">
                    <MessageCircle className="w-3 h-3" /> Choose your response:
                  </p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                    {currentTurn.playerChoices.map((choice, i) => (
                      <motion.button key={i} onClick={() => handleChoice(i)}
                        className="w-full text-left px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm hover:bg-[#00E5FF]/10 hover:border-[#00E5FF]/40 transition-all"
                        whileHover={{ scale: 1.01, x: 4 }} whileTap={{ scale: 0.99 }}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                        <span className="text-[#00E5FF]/60 font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
                        {choice.text}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <ConversationTutorial onClose={closeTutorial} difficulty={state.settings.difficulty} targetScore={targetScore} />
        )}
      </AnimatePresence>

      {/* Tutorial Re-open Button */}
      {!showTutorial && (
        <motion.button
          onClick={() => setShowTutorial(true)}
          className="fixed bottom-4 right-4 z-40 p-3 rounded-full bg-gradient-to-br from-[#00E5FF] to-[#00B8D4] text-white shadow-lg shadow-blue-500/30 hover:scale-110 transition-transform"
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
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className={`glass-panel rounded-3xl p-8 max-w-md w-full text-center border-2 ${
              totalScore >= targetScore ? 'border-[#FFE082]/30' : 'border-red-500/30'
            }`} initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }}>
              {totalScore >= targetScore ? (
                <>
                  <Star className="w-16 h-16 text-[#FFE082] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Conversations Complete!</h2>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">❌</span>
                  </div>
                  <h2 className="text-2xl font-bold text-red-400 mb-2">Level Failed!</h2>
                  <p className="text-white/60 mb-2">Target Score: {targetScore}</p>
                </>
              )}
              <p className="text-white/60 mb-4">You completed {scenarios.length} scenarios!</p>
              <p className={`text-2xl font-black mb-2 ${totalScore >= targetScore ? 'text-[#FFE082]' : 'text-red-400'}`}>
                Score: {totalScore}
              </p>
              {totalScore >= targetScore && (
                <div className="bg-[#FFD700]/10 border border-[#FFD700]/30 rounded-xl px-4 py-3 mb-6">
                  <p className="text-[#FFD700] font-bold text-sm flex items-center justify-center gap-2">
                    <Coins className="w-4 h-4" /> Coins Earned: +{totalScore}
                  </p>
                  <p className="text-white/50 text-xs mt-1">Total: {state.player.coins + totalScore} coins</p>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => { window.location.reload(); }}
                  className="flex-1 py-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                  <RotateCcw className="w-4 h-4" /> Retry
                </button>
                {totalScore >= targetScore ? (
                  <button onClick={() => { playSound('click'); handleFinish(); }}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#00B8D4] text-white font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2">
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button onClick={() => { playSound('click'); goBack(); }}
                    className="flex-1 py-3 rounded-2xl bg-red-500/20 text-red-300 font-bold hover:bg-red-500/30 transition-all flex items-center justify-center gap-2">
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
