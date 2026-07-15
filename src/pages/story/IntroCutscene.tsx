import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import { storyScenes } from '@/data/story';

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

export default function IntroCutscene() {
  const { unlockAchievement, dispatch } = useGame();
  const { playSound } = useSoundManager();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [showChoices, setShowChoices] = useState(false);
  const [showContinue, setShowContinue] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState('');
  const [activeResponse, setActiveResponse] = useState<{ speaker?: string, text: string, nextScene?: number } | null>(null);

  const currentScene = storyScenes[sceneIndex];
  const currentDialogue = currentScene?.dialogues[dialogueIndex];

  useEffect(() => {
    if (currentScene && !activeResponse) {
      setBackgroundImage(currentScene.background);
    }
  }, [currentScene, activeResponse]);

  useEffect(() => {
    if (!currentDialogue && !activeResponse) return;

    setDisplayedText('');
    setIsTyping(true);
    setShowChoices(false);
    setShowContinue(false);

    const text = activeResponse ? activeResponse.text : currentDialogue!.text;
    let index = 0;

    const typeInterval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(typeInterval);
        if (!activeResponse && currentDialogue!.choices && currentDialogue!.choices.length > 0) {
          setShowChoices(true);
        } else {
          setShowContinue(true);
        }
      }
    }, 30);

    return () => clearInterval(typeInterval);
  }, [currentDialogue, activeResponse]);

  const handleAdvance = useCallback(() => {
    playSound('click');
    if (isTyping) {
      // Skip typing
      setDisplayedText(activeResponse ? activeResponse.text : currentDialogue?.text || '');
      setIsTyping(false);
      if (activeResponse || !currentDialogue?.choices) {
        setShowContinue(true);
      } else {
        setShowChoices(true);
      }
      return;
    }

    if (showChoices) return;

    if (activeResponse) {
      if (activeResponse.nextScene !== undefined) {
        const targetScene = storyScenes.findIndex(s => s.id === activeResponse.nextScene);
        setActiveResponse(null);
        if (targetScene >= 0) {
          setSceneIndex(targetScene);
          setDialogueIndex(0);
        }
      } else {
        setActiveResponse(null);
      }
      return;
    }

    if (dialogueIndex < (currentScene?.dialogues.length || 0) - 1) {
      setDialogueIndex(dialogueIndex + 1);
    } else if (sceneIndex < storyScenes.length - 1) {
      setSceneIndex(sceneIndex + 1);
      setDialogueIndex(0);
    } else {
      // End of intro — replace history so back from levelSelect goes to title, not intro
      unlockAchievement('first_steps');
      window.history.replaceState({ screen: 'levelSelect' }, '', '#levelSelect');
      dispatch({ type: 'SET_SCREEN', screen: 'levelSelect' });
    }
  }, [isTyping, showChoices, dialogueIndex, sceneIndex, currentScene, currentDialogue, activeResponse, dispatch, unlockAchievement, playSound]);

  const handleChoice = useCallback((choiceIndex: number) => {
    playSound('click');
    const choice = currentDialogue?.choices?.[choiceIndex];
    if (!choice) return;

    if (choice.response) {
      setActiveResponse({ ...choice.response, nextScene: choice.nextScene });
      return;
    }

    if (choice.nextScene !== undefined) {
      const targetScene = storyScenes.findIndex(s => s.id === choice.nextScene);
      if (targetScene >= 0) {
        setSceneIndex(targetScene);
        setDialogueIndex(0);
      }
    } else {
      handleAdvance();
    }
  }, [currentDialogue, playSound, handleAdvance]);

  const speaker = activeResponse?.speaker || currentDialogue?.speaker || 'Narrator';
  const speakerColor = characterColors[speaker] || '#FFFFFF';
  const isDisplayingChoices = showChoices && Boolean(currentDialogue?.choices) && !activeResponse;
  const showCharacter = speaker in characterImages && speaker !== 'Narrator' && !isDisplayingChoices;

  return (
    <div
      className="relative min-h-screen overflow-hidden cursor-pointer select-none"
      onClick={handleAdvance}
    >
      {/* Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={backgroundImage}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#2B203C] via-[#2B203C]/50 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content Container */}
      <div className="relative z-20 flex flex-col h-screen w-full max-w-5xl mx-auto justify-end pb-4 md:pb-8">
        
        {/* Character Portrait */}
        <div className="flex-1 flex items-end justify-start px-4 md:px-16">
          <AnimatePresence>
            {showCharacter && (
              <motion.div
                key={speaker} // Animate character change
                className="relative z-20 -mb-6 md:-mb-10"
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.4 }}
              >
                <div className="relative flex flex-col items-center">
                  <img
                    src={characterImages[speaker]}
                    alt={speaker}
                    className="w-40 md:w-72 h-auto drop-shadow-2xl relative z-10"
                    style={{ filter: `drop-shadow(0 0 20px ${speakerColor}40)` }}
                  />
                  <img 
                    src={speaker === 'Shadow Error' ? "/images/characters/cloud-dark.png" : "/images/characters/cloud.png"} 
                    alt="Cloud Base" 
                    className={`absolute w-56 md:w-96 max-w-none drop-shadow-lg z-20 pointer-events-none ${
                      speaker === 'Gram' ? '-bottom-12 md:-bottom-24' : '-bottom-8 md:-bottom-14'
                    }`}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dialogue Box */}
        <div className="relative z-30 w-full shrink-0 px-4 md:px-8">
          <motion.div
            className="dialogue-box max-w-4xl mx-auto"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Speaker Name */}
            {(currentDialogue || activeResponse) && (
              <motion.div
                key={speaker} // Re-animate when speaker changes
                className="inline-block px-4 py-1 rounded-full mb-3 font-bold text-white"
                style={{ backgroundColor: speakerColor + '40', border: `2px solid ${speakerColor}` }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {speaker}
              </motion.div>
            )}

            {/* Dialogue Text */}
            <p className="text-white text-lg md:text-xl leading-relaxed min-h-[3rem]">
              {displayedText}
              {isTyping && (
                <span className="inline-block w-0.5 h-5 bg-white ml-1 animate-typing-cursor" />
              )}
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
            {showChoices && currentDialogue?.choices && !activeResponse && (
              <motion.div
                className="flex flex-col gap-3 max-w-4xl mx-auto mt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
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

      {/* Skip Button */}
      <button
        className="absolute top-4 right-4 z-40 px-4 py-2 rounded-xl bg-white/10 text-white/60 text-sm hover:bg-white/20 hover:text-white transition-all"
        onClick={(e) => {
          e.stopPropagation();
          playSound('click');
          unlockAchievement('first_steps');
          window.history.replaceState({ screen: 'levelSelect' }, '', '#levelSelect');
          dispatch({ type: 'SET_SCREEN', screen: 'levelSelect' });
        }}
      >
        Skip Intro
      </button>

      {/* Progress Indicator */}
      <div className="absolute top-4 left-4 z-40 flex items-center gap-2">
        <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#9B4DCA] rounded-full"
            animate={{ width: `${((sceneIndex * 10 + dialogueIndex) / (storyScenes.length * 10)) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-white/60 text-xs">
          {sceneIndex + 1}/{storyScenes.length}
        </span>
      </div>
    </div>
  );
}
