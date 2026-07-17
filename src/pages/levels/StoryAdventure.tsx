import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Star, RotateCcw, ArrowRight, BookOpen, X } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { adventureScenes as storyScenes, endings } from '@/data/story';

// ─── Tutorial Steps ────────────────────────────────────────
const getTutorialSteps = () => {
  return [
    {
      id: 0,
      title: '📖 Welcome to Story Adventure!',
      description: 'Experience an interactive story where your choices shape the outcome. Read the dialogue and immerse yourself in the world!',
      charText: "I'm Lexi, and I'll be guiding you through this story. Let's explore together! ✨",
    },
    {
      id: 1,
      title: '👆 How to Play',
      description: 'Click or tap anywhere on the screen to advance the dialogue to the next line.',
      charText: 'Take your time reading, then tap to continue when you are ready. 📖',
    },
    {
      id: 2,
      title: '🔀 Making Choices',
      description: 'Sometimes you will be presented with choices. Your decisions will affect the story and determine which ending you get!',
      charText: 'Think carefully before you choose! Every decision matters. 🤔',
    },
    {
      id: 3,
      title: '🏆 Endings & Score',
      description: 'Your choices will earn you points. Collect enough points to unlock the Good or True ending. Beware of the Bad ending!',
      charText: 'Aim for the True Ending! Good luck on your adventure! 🌟',
    }
  ];
};

// ─── Tutorial Component ─────────────────────────────────────
function StoryTutorial({ onClose }: { onClose: () => void }) {
  const steps = getTutorialSteps();
  const [step, setStep] = useState(0);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div key={step}
        className="relative z-10 w-full max-w-lg mx-4 rounded-3xl bg-gradient-to-br from-[#1e1030] via-[#2B203C] to-[#1a0f28] border border-white/10 shadow-2xl overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
        
        <div className="h-1 w-full bg-gradient-to-r from-[#9B4DCA] via-[#7B3FA0] to-[#FFE082]" />
        
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className={`rounded-full transition-all duration-300 ${i === step ? 'w-6 h-2 bg-[#9B4DCA]' : i < step ? 'w-2 h-2 bg-[#9B4DCA]/40' : 'w-2 h-2 bg-white/20'}`} />
            ))}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-3 px-5 pb-3">
          <motion.img src="/images/characters/lexi-normal.png" alt="Lexi"
            className="w-14 h-14 rounded-full object-cover border-2 border-[#9B4DCA] flex-shrink-0 bg-[#2B203C]"
            animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} />
          <div className="bg-white/10 rounded-2xl rounded-tl-none px-4 py-2.5 flex-1 border border-[#9B4DCA]/30">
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
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#9B4DCA] to-[#7B3FA0] text-white font-bold hover:opacity-90 hover:shadow-lg transition-all text-sm flex items-center justify-center gap-2">
            {isLast ? 'Start Adventure!' : 'Next →'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const characterColors: Record<string, string> = {
  Narrator: '#FFFFFF',
  '???': '#FF00FF',
  Lexi: '#9B4DCA',
  Voca: '#FF69B4',
  Gram: '#4488FF',
  Echo: '#00E5FF',
  'Shadow Error': '#FF0000',
};

const characterImages: Record<string, string> = {
  Lexi: '/images/characters/lexi-normal.png',
  Voca: '/images/characters/voca-normal.png',
  Gram: '/images/characters/gram-normal.png',
  Echo: '/images/characters/echo-normal.png',
  'Shadow Error': '/images/characters/shadow-error.png',
};

export default function StoryAdventure() {
  const { state, completeLevel, unlockAchievement, addScore, dispatch, goBack } = useGame();
  const { playSound } = useSoundManager();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [showChoices, setShowChoices] = useState(false);
  const [showContinue, setShowContinue] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [storyComplete, setStoryComplete] = useState(false);
  const [endingType, setEndingType] = useState<'bad' | 'good' | 'true'>('good');

  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem('storyTutorialSeen');
  });

  const closeTutorial = useCallback(() => {
    localStorage.setItem('storyTutorialSeen', 'true');
    setShowTutorial(false);
  }, []);

  // Calculate which scenes to show based on player choices
  const getScenesForPlaythrough = useCallback(() => {
    return storyScenes;
  }, []);

  const scenes = getScenesForPlaythrough();
  // We use the scene's actual ID to find it, but sceneIndex tracks the array index.
  const currentScene = scenes[sceneIndex];
  const currentDialogue = currentScene?.dialogues[dialogueIndex];

  useEffect(() => {
    if (!currentDialogue || showTutorial) return;

    setDisplayedText('');
    setIsTyping(true);
    setShowChoices(false);
    setShowContinue(false);

    const text = currentDialogue.text;
    let index = 0;

    if (state.settings.textSpeed === 'instant') {
      setDisplayedText(text);
      setIsTyping(false);
      if (currentDialogue.choices && currentDialogue.choices.length > 0) {
        setShowChoices(true);
      } else {
        setShowContinue(true);
      }
      return;
    }

    const delay = state.settings.textSpeed === 'slow' ? 50 : state.settings.textSpeed === 'fast' ? 10 : 25;

    const typeInterval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(typeInterval);
        if (currentDialogue.choices && currentDialogue.choices.length > 0) {
          setShowChoices(true);
        } else {
          setShowContinue(true);
        }
      }
    }, delay);

    return () => clearInterval(typeInterval);
  }, [currentDialogue, showTutorial, state.settings.textSpeed]);

  const handleAdvance = useCallback((e?: React.MouseEvent) => {
    if (showTutorial) return;
    playSound('click');
    if (isTyping) {
      setDisplayedText(currentDialogue?.text || '');
      setIsTyping(false);
      if (currentDialogue?.choices) {
        setShowChoices(true);
      } else {
        setShowContinue(true);
      }
      return;
    }

    if (showChoices) return;

    if (dialogueIndex < (currentScene?.dialogues.length || 0) - 1) {
      setDialogueIndex(dialogueIndex + 1);
    } else {
      // Story complete - determine ending
      const percentage = Math.min(100, (totalScore / 100) * 100);
      let ending: 'bad' | 'good' | 'true' = 'good';
      if (percentage < 30) ending = 'bad';
      else if (percentage >= 80) ending = 'true';

      setEndingType(ending);
      if (ending !== 'bad') {
        playSound('level_up');
        confetti({ particleCount: ending === 'true' ? 300 : 200, spread: 120, origin: { y: 0.6 } });
      }
      setStoryComplete(true);

      // Unlock achievement
      unlockAchievement('story_explorer');
      if (ending === 'true') {
        unlockAchievement('perfect_score');
      }

      dispatch({
        type: 'UPDATE_PLAYER',
        player: {
          endingsUnlocked: [...state.player.endingsUnlocked, ending],
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTyping, showChoices, dialogueIndex, sceneIndex, currentScene, scenes.length, currentDialogue, totalScore, unlockAchievement, dispatch, state.player.endingsUnlocked, showTutorial]);

  const handleChoice = useCallback((choiceIndex: number) => {
    playSound('click');
    const choice = currentDialogue?.choices?.[choiceIndex];
    if (!choice) return;

    setTotalScore(prev => prev + (choice.score || 0));
    dispatch({
      type: 'SET_STORY_CHOICE',
      sceneId: currentScene?.id || 0,
      choiceIndex: choiceIndex,
    });

    if (choice.nextScene) {
      const targetIndex = scenes.findIndex(s => s.id === choice.nextScene);
      if (targetIndex >= 0) {
        setSceneIndex(targetIndex);
        setDialogueIndex(0);
      }
    } else {
      handleAdvance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDialogue, currentScene, scenes, dispatch, handleAdvance]);

  const handleFinish = () => {
    const isPassed = endingType !== 'bad';
    if (isPassed) {
      const score = (totalScore * 5) + (endingType === 'true' ? 200 : endingType === 'good' ? 100 : 50);
      const xpEarned = score * 4;
      const stars = score >= 800 ? 3 : score >= 500 ? 2 : 1;
      completeLevel(4, score, stars);
      addScore(score, xpEarned);
      unlockAchievement('bookworm');
    }
    goBack();
  };

  const speakerColor = characterColors[currentDialogue?.speaker || 'Narrator'] || '#FFFFFF';
  const showCharacter = currentDialogue && currentDialogue.speaker in characterImages && currentDialogue.speaker !== 'Narrator' && !(showChoices && currentDialogue.choices);

  if (storyComplete) {
    const ending = endings[endingType];
    return (
      <div className="relative min-h-screen bg-[#2B203C] overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#9B4DCA]/20 to-[#2B203C]" />
        <motion.div
          className={`relative z-10 glass-panel rounded-3xl p-8 max-w-lg w-full mx-4 text-center border-2 ${
            endingType !== 'bad' ? 'border-[#9B4DCA]/30' : 'border-red-500/30'
          }`}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          {endingType !== 'bad' ? (
            <BookOpen className="w-16 h-16 text-[#9B4DCA] mx-auto mb-4" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">❌</span>
            </div>
          )}
          <h2 className={`text-3xl font-black mb-2 ${endingType !== 'bad' ? 'text-white' : 'text-red-400'}`}>
            {endingType !== 'bad' ? ending.title : 'Level Failed!'}
          </h2>
          <p className="text-white/60 text-sm mb-4">{endingType !== 'bad' ? ending.requirement : 'Target: Get Good/True Ending'}</p>
          <p className="text-white mb-6">{ending.description}</p>

          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="text-center">
              <Star className="w-8 h-8 text-[#FFE082] mx-auto mb-1" />
              <p className="text-[#FFE082] font-bold">{totalScore + 25}</p>
              <p className="text-white/50 text-xs">Score</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setSceneIndex(0);
                setDialogueIndex(0);
                setTotalScore(0);
                setStoryComplete(false);
              }}
              className="flex-1 py-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Replay
            </button>
            {endingType !== 'bad' ? (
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
      </div>
    );
  }

  return (
    <div
      className="relative h-[100dvh] overflow-hidden cursor-pointer select-none flex flex-col"
      onClick={handleAdvance}
    >
      {/* Background */}
      <div className="absolute inset-0 bg-[#1a1025]">
        <AnimatePresence mode="wait">
          {currentScene?.background && (
            <motion.div
              key={currentScene.background}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentScene.background})` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B203C] via-[#2B203C]/40 to-[#1a1025]/50" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Back Button */}
      <div className="absolute top-4 left-4 z-40">
        <button
          onClick={(e) => {
            e.stopPropagation();
            playSound('click');
            goBack();
          }}
          className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all backdrop-blur-md border border-white/10"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      </div>

      {/* Score */}
      <div className="absolute top-4 right-4 z-40 flex items-center gap-2 glass-panel rounded-xl px-4 py-2 pointer-events-none">
        <Star className="w-4 h-4 text-[#FFE082]" />
        <span className="text-[#FFE082] font-bold">{totalScore}</span>
      </div>

      {/* Content Container */}
      <div className="relative z-20 flex flex-col flex-1 w-full max-w-5xl mx-auto justify-end pb-2 md:pb-8 pointer-events-none">
        
        {/* Character Portrait */}
        <div className="flex-1 flex items-end justify-start px-2 md:px-16">
          <AnimatePresence>
            {showCharacter && (
              <motion.div
                key={currentDialogue.speaker}
                className="relative z-20 -mb-6 md:-mb-10"
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.4 }}
              >
                <div className="relative flex flex-col items-center">
                  <img
                    src={characterImages[currentDialogue.speaker]}
                    alt={currentDialogue.speaker}
                    className="w-24 md:w-56 h-auto drop-shadow-2xl relative z-10"
                    style={{ filter: `drop-shadow(0 0 20px ${speakerColor}40)` }}
                  />
                  <img 
                    src="/images/characters/cloud.png" 
                    alt="Cloud Base" 
                    className="absolute -bottom-6 md:-bottom-8 w-32 md:w-72 opacity-90 drop-shadow-lg z-20 pointer-events-none"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dialogue Box */}
        <div className="relative z-30 w-full shrink-0 px-2 md:px-8 pointer-events-auto">
          <motion.div
            className="dialogue-box max-w-4xl mx-auto"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Progress */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#9B4DCA] rounded-full"
                  animate={{ width: `${((dialogueIndex + 1) / (currentScene?.dialogues.length || 1)) * 100}%` }}
                />
              </div>
              <span className="text-white/40 text-xs">Scene {currentScene?.id}</span>
            </div>

            {/* Speaker Name */}
            {currentDialogue && (
              <motion.div
                key={currentDialogue.speaker}
                className="inline-block px-4 py-1 rounded-full mb-3 font-bold text-white"
                style={{ backgroundColor: speakerColor + '40', border: `2px solid ${speakerColor}` }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {currentDialogue.speaker}
              </motion.div>
            )}

            {/* Dialogue Text */}
            <p className="text-white text-base md:text-xl leading-relaxed min-h-[2.5rem]">
              {displayedText}
              {isTyping && <span className="inline-block w-0.5 h-5 bg-white ml-1 animate-typing-cursor" />}
            </p>

            {/* Continue Indicator */}
            {showContinue && !isTyping && (
              <motion.div
                className="flex justify-end mt-2"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <span className="text-[#00E5FF] text-sm">Click to continue</span>
              </motion.div>
            )}
          </motion.div>

          {/* Choices */}
          <AnimatePresence>
            {showChoices && currentDialogue?.choices && (
              <motion.div
                className="flex flex-col gap-3 max-w-4xl mx-auto mt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {currentDialogue.choices.map((choice, index) => (
                  <motion.button
                    key={index}
                    className="w-full text-left px-6 py-4 rounded-2xl bg-gradient-to-r from-[#9B4DCA]/60 to-[#7B3FA0]/60 border-2 border-[#9B4DCA]/50 text-white font-semibold hover:shadow-[0_0_20px_rgba(155,77,202,0.4)] transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChoice(index);
                    }}
                    whileHover={{ scale: 1.02, x: 10 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.15 }}
                  >
                    {choice.text}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <StoryTutorial onClose={closeTutorial} />
        )}
      </AnimatePresence>

      {/* Tutorial Re-open Button */}
      {!showTutorial && (
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            setShowTutorial(true);
          }}
          className="absolute bottom-4 right-4 z-40 p-3 rounded-full bg-gradient-to-br from-[#9B4DCA] to-[#7B3FA0] text-white shadow-lg shadow-[#9B4DCA]/30 hover:scale-110 transition-transform pointer-events-auto"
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
