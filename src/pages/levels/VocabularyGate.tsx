import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, Lightbulb, RotateCcw, Trophy, ArrowRight } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import confetti from 'canvas-confetti';
import { getRandomWords } from '@/data/vocabulary';
import type { VocabularyWord } from '@/types/game';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['BACK', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'ENTER'],
];

type TileStatus = 'correct' | 'present' | 'absent' | 'empty';

interface GameTile {
  letter: string;
  status: TileStatus;
}

export default function VocabularyGate() {
  const { completeLevel, unlockAchievement, addScore, state, useItem, goBack } = useGame();
  const { playSound } = useSoundManager();
  const [initialWords] = useState(() => getRandomWords(5, state.settings.difficulty));
  const [words, setWords] = useState<VocabularyWord[]>(initialWords);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [guesses, setGuesses] = useState<GameTile[][]>(() =>
    Array(6).fill(null).map(() =>
      Array(initialWords[0]?.word.length || 5).fill(null).map(() => ({ letter: '', status: 'empty' as TileStatus }))
    )
  );
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [lives, setLives] = useState(3);
  const [totalScore, setTotalScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [keyboardStatus, setKeyboardStatus] = useState<Record<string, TileStatus>>({});
  const [shakeRow, setShakeRow] = useState(false);
  const [flippingTiles, setFlippingTiles] = useState<number[]>([]);
  const [wordsSolved, setWordsSolved] = useState(0);
  const [showLevelComplete, setShowLevelComplete] = useState(false);

  const currentWord = words[currentWordIndex]?.word?.toUpperCase() || '';

  const startWord = useCallback((index: number, activeWords: VocabularyWord[]) => {
    setCurrentWordIndex(index);
    const targetWord = activeWords[index]?.word || '';
    setGuesses(Array(6).fill(null).map(() =>
      Array(targetWord.length).fill(null).map(() => ({ letter: '', status: 'empty' as TileStatus }))
    ));
    setCurrentGuess('');
    setGameStatus('playing');
    setShowHint(false);
    setKeyboardStatus({});
  }, []);

  const getNextEmptyRow = useCallback(() => {
    return guesses.findIndex(row => row.every(tile => tile.letter === ''));
  }, [guesses]);

  const checkGuess = useCallback((guess: string, target: string): TileStatus[] => {
    const result: TileStatus[] = Array(guess.length).fill('absent');
    const targetChars = target.split('');
    const guessChars = guess.split('');

    // First pass: correct position
    guessChars.forEach((char, i) => {
      if (char === targetChars[i]) {
        result[i] = 'correct';
        targetChars[i] = '#';
        guessChars[i] = '*';
      }
    });

    // Second pass: present but wrong position
    guessChars.forEach((char, i) => {
      if (char !== '*' && targetChars.includes(char)) {
        result[i] = 'present';
        targetChars[targetChars.indexOf(char)] = '#';
      }
    });

    return result;
  }, []);

  const handleKeyPress = useCallback((key: string) => {
    if (gameStatus !== 'playing' || flippingTiles.length > 0) return;

    if (key === 'BACK' || key === 'BACKSPACE') {
      setCurrentGuess(prev => prev.slice(0, -1));
      return;
    }

    if (key === 'ENTER') {
      if (currentGuess.length !== currentWord.length) {
        playSound('error');
        setShakeRow(true);
        setTimeout(() => setShakeRow(false), 500);
        return;
      }

      const statuses = checkGuess(currentGuess, currentWord);
      const rowIndex = getNextEmptyRow();
      if (rowIndex === -1) return;

      // Animate tile flipping
      setFlippingTiles([rowIndex]);

      setTimeout(() => {
        const newGuesses = guesses.map((row, i) => {
          if (i === rowIndex) {
            return currentGuess.split('').map((letter, j) => ({
              letter,
              status: statuses[j],
            }));
          }
          return row;
        });
        setGuesses(newGuesses);

        // Update keyboard status
        const newKeyboardStatus = { ...keyboardStatus };
        currentGuess.split('').forEach((letter, i) => {
          const currentStatus = newKeyboardStatus[letter];
          const newStatus = statuses[i];
          if (!currentStatus || (currentStatus === 'absent' && newStatus !== 'absent') ||
              (currentStatus === 'present' && newStatus === 'correct')) {
            newKeyboardStatus[letter] = newStatus;
          }
        });
        setKeyboardStatus(newKeyboardStatus);

        setFlippingTiles([]);

        if (currentGuess === currentWord) {
          playSound('success');
          setGameStatus('won');
          const wordScore = 100 - rowIndex * 10;
          setTotalScore(prev => prev + wordScore);
          setWordsSolved(prev => prev + 1);

          if (rowIndex === 0) {
            unlockAchievement('word_wizard');
          }

          setTimeout(() => {
            if (currentWordIndex < words.length - 1) {
              startWord(currentWordIndex + 1, words);
            } else {
              const finalScore = totalScore + wordScore;
              if (finalScore >= 250) {
                playSound('level_up');
                confetti({
                  particleCount: 100,
                  spread: 70,
                  origin: { y: 0.6 }
                });
              }
              setShowLevelComplete(true);
            }
          }, 1500);
        } else if (rowIndex === 5) {
          playSound('error');
          setGameStatus('lost');
          setLives(prev => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setTimeout(() => setShowLevelComplete(true), 1500);
            } else {
              setTimeout(() => {
                if (currentWordIndex < words.length - 1) {
                  startWord(currentWordIndex + 1, words);
                } else {
                  setShowLevelComplete(true);
                }
              }, 2000);
            }
            return newLives;
          });
        }

        setCurrentGuess('');
      }, 800);

      return;
    }

    if (currentGuess.length < currentWord.length && /^[A-Z]$/.test(key)) {
      playSound('click');
      setCurrentGuess(prev => prev + key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentGuess, currentWord, gameStatus, guesses, getNextEmptyRow, checkGuess, keyboardStatus, flippingTiles, currentWordIndex, words.length, unlockAchievement, playSound]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACK');
      } else if (e.key.length === 1 && e.key.match(/[a-zA-Z]/)) {
        handleKeyPress(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress]);

  const handleFinish = () => {
    playSound('click');
    const isPassed = totalScore >= 250;
    
    if (isPassed) {
      const xpEarned = totalScore * 2;
      const stars = totalScore >= 450 ? 3 : totalScore >= 350 ? 2 : 1;
      completeLevel(1, totalScore, stars);
      addScore(totalScore, xpEarned);
      unlockAchievement('vocabulary_master');
      if (totalScore >= 500) {
        unlockAchievement('perfect_score');
      }
    }
    goBack();
  };

  const currentRow = getNextEmptyRow();

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-[#4C2A69]/30 to-[#2B203C]" />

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
            <h1 className="text-xl font-bold text-[#FF69B4]">Vocabulary Gate</h1>
            <p className="text-white/50 text-xs">Word {currentWordIndex + 1}/5</p>
          </div>
          <div className="flex items-center gap-2">
            {[...Array(3)].map((_, i) => (
              <Heart
                key={i}
                className={`w-5 h-5 ${i < lives ? 'text-red-500 fill-red-500' : 'text-gray-600'}`}
              />
            ))}
          </div>
        </div>

        {/* Voca Guide */}
        <div className="flex items-center gap-2 mb-2 md:mb-4 justify-center">
          <img
            src="/images/characters/voca-normal.png"
            alt="Voca"
            className="w-12 h-12 rounded-full object-cover border-2 border-[#FF69B4]"
          />
          <div className="glass-panel rounded-xl px-4 py-2">
            <p className="text-white/80 text-sm">
              {gameStatus === 'won' ? 'Amazing! You got it!' :
               gameStatus === 'lost' ? `The word was: ${currentWord}` :
               `Category: ${words[currentWordIndex]?.category || ''}`}
            </p>
          </div>
        </div>

        {/* Hint Button */}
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
          className={`self-center mb-4 flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-sm ${
            showHint ? 'bg-[#FFE082]/20 text-[#FFE082]' :
            (state.player.inventory?.hints || 0) > 0 ? 'bg-[#FFE082]/20 text-[#FFE082] hover:bg-[#FFE082]/30' : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          {showHint ? words[currentWordIndex]?.hint : `Use Hint (${state.player.inventory?.hints || 0} left)`}
        </button>

        {/* Game Area Wrapper */}
        <div className="flex-1 flex flex-col items-center justify-center w-full pb-4">
          {/* Word Grid */}
          <div className="flex flex-col items-center justify-center gap-1 md:gap-2 mb-4 md:mb-6">
          {guesses.map((row, rowIndex) => (
            <motion.div
              key={rowIndex}
              className={`flex gap-2 ${shakeRow && rowIndex === currentRow ? 'animate-shake' : ''}`}
            >
              {row.map((tile, colIndex) => {
                let letter = tile.letter;
                let status = tile.status;

                if (rowIndex === currentRow && gameStatus === 'playing') {
                  letter = currentGuess[colIndex] || '';
                  status = 'empty';
                }

                const isFlipping = flippingTiles.includes(rowIndex);

                return (
                  <motion.div
                    key={colIndex}
                    className={`wordle-tile ${status !== 'empty' ? status : ''}`}
                    animate={{
                      scale: letter ? 1.05 : 1,
                      rotateX: isFlipping ? [0, 90, 0] : 0,
                    }}
                    transition={{
                      duration: 0.5,
                      delay: isFlipping ? colIndex * 0.1 : 0,
                    }}
                  >
                    {letter}
                  </motion.div>
                );
              })}
            </motion.div>
          ))}
        </div>

        {/* Score */}
        <div className="text-center mb-2 md:mb-4">
          <p className="text-[#FFE082] font-bold">Score: {totalScore}</p>
          <p className="text-white/50 text-xs">Words Solved: {wordsSolved}/5</p>
        </div>

        {/* Virtual Keyboard */}
        <div className="flex flex-col gap-1.5 sm:gap-2 w-full max-w-[500px] mx-auto px-1 sm:px-2">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-1 sm:gap-1.5 w-full">
              {row.map((key) => {
                const status = keyboardStatus[key];
                let bgColor = 'bg-white/10';
                if (status === 'correct') bgColor = 'bg-green-600';
                else if (status === 'present') bgColor = 'bg-yellow-600';
                else if (status === 'absent') bgColor = 'bg-gray-700';

                return (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key)}
                    className={`flex items-center justify-center rounded-lg ${bgColor} text-white font-bold hover:brightness-125 transition-all active:scale-95 select-none ${
                      key === 'ENTER' || key === 'BACK' 
                        ? 'flex-[1.5] max-w-[65px] sm:max-w-[80px] h-12 sm:h-14 text-[10px] sm:text-xs' 
                        : 'flex-1 max-w-[38px] sm:max-w-[48px] h-12 sm:h-14 text-sm sm:text-lg'
                    }`}
                  >
                    {key === 'BACK' ? '<<' : key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>

      {/* Level Complete Modal */}
      <AnimatePresence>
        {showLevelComplete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`glass-panel rounded-3xl p-8 max-w-sm w-full mx-4 text-center border-2 ${
                totalScore >= 250 ? 'border-[#FFE082]/30' : 'border-red-500/30'
              }`}
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
            >
              {totalScore >= 250 ? (
                <>
                  <Trophy className="w-16 h-16 text-[#FFE082] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Level Complete!</h2>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">❌</span>
                  </div>
                  <h2 className="text-2xl font-bold text-red-400 mb-2">Level Failed!</h2>
                  <p className="text-white/60 mb-2">Target Score: 250</p>
                </>
              )}
              
              <p className="text-white/60 mb-2">Words Solved: {wordsSolved}/5</p>
              <p className={`text-xl font-bold mb-2 ${totalScore >= 250 ? 'text-[#FFE082]' : 'text-red-400'}`}>
                Score: {totalScore}
              </p>
              {totalScore >= 250 && (() => {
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
                    playSound('click');
                    setShowLevelComplete(false);
                    setTotalScore(0);
                    setWordsSolved(0);
                    setLives(3);
                    const newShuffled = getRandomWords(5, state.settings.difficulty);
                    setWords(newShuffled);
                    startWord(0, newShuffled);
                  }}
                  className="flex-1 py-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                {totalScore >= 250 ? (
                  <button
                    onClick={handleFinish}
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
