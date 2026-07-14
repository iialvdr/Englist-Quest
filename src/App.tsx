import { useEffect, useState } from 'react';
import { GameProvider, useGame } from '@/context/GameContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import TitleScreen from '@/pages/menus/TitleScreen';
import IntroCutscene from '@/pages/story/IntroCutscene';
import LevelSelect from '@/pages/menus/LevelSelect';
import VocabularyGate from '@/pages/levels/VocabularyGate';
import GrammarDefense from '@/pages/levels/GrammarDefense';
import ConversationSimulator from '@/pages/levels/ConversationSimulator';
import StoryAdventure from '@/pages/levels/StoryAdventure';
import EscapeRoom from '@/pages/levels/EscapeRoom';
import FinalBoss from '@/pages/levels/FinalBoss';
import EndingScreen from '@/pages/story/EndingScreen';
import Leaderboard from '@/pages/menus/Leaderboard';
import Achievements from '@/pages/menus/Achievements';
import CharacterGallery from '@/pages/menus/CharacterGallery';
import Settings from '@/pages/menus/Settings';
import Credits from '@/pages/menus/Credits';
import Shop from './pages/menus/Shop';
import AchievementPopup from '@/components/achievement/AchievementPopup';
import AuthScreen from '@/pages/menus/AuthScreen';
import DailyChallengeScreen from '@/pages/menus/DailyChallenge';
import './App.css';

function GameRouter() {
  const { state, loadFromCloud, dispatch } = useGame();
  const { user, loading: authLoading } = useAuth();
  const [guestMode, setGuestMode] = useState(() => {
    return localStorage.getItem('english_quest_guest') === 'true';
  });
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);

  // Apply display settings
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark'); // Always dark mode
    if (state.settings.dyslexiaFont) {
      root.classList.add('font-dyslexia');
    } else {
      root.classList.remove('font-dyslexia');
    }
    root.classList.remove('text-small', 'text-medium', 'text-large');
    root.classList.add(`text-${state.settings.fontSize}`);
    if (state.settings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [state.settings]);

  // Load cloud data when user logs in
  useEffect(() => {
    if (user && !cloudLoaded && !cloudLoading) {
      setCloudLoading(true);
      loadFromCloud().then(() => {
        setCloudLoaded(true);
        setCloudLoading(false);
      });
    }
    if (!user) {
      setCloudLoaded(false);
    }
  }, [user, cloudLoaded, cloudLoading, loadFromCloud]);

  // Update username in player state when logged in
  useEffect(() => {
    if (user) {
      setGuestMode(false);
      localStorage.removeItem('english_quest_guest');
    }
  }, [user, dispatch]);

  // Show auth screen if not logged in and not in guest mode
  if (!authLoading && !user && !guestMode) {
    return (
      <AuthScreen
        onGuest={() => {
          localStorage.setItem('english_quest_guest', 'true');
          setGuestMode(true);
        }}
      />
    );
  }

  // Show loading spinner while auth is resolving or cloud is loading
  if (authLoading || cloudLoading) {
    return (
      <div className="min-h-screen bg-[#2B203C] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#9B4DCA] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/50 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (state.screen) {
      case 'title':
        return <TitleScreen />;
      case 'intro':
        return <IntroCutscene />;
      case 'levelSelect':
        return <LevelSelect />;
      case 'level1':
        return <VocabularyGate />;
      case 'level2':
        return <GrammarDefense />;
      case 'level3':
        return <ConversationSimulator />;
      case 'level4':
        return <StoryAdventure />;
      case 'level5':
        return <EscapeRoom />;
      case 'boss':
        return <FinalBoss />;
      case 'ending':
        return <EndingScreen />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'achievements':
        return <Achievements />;
      case 'gallery':
        return <CharacterGallery />;
      case 'settings':
        return <Settings />;
      case 'credits':
        return <Credits />;
      case 'shop':
        return <Shop />;
      case 'dailyChallenge':
        return <DailyChallengeScreen />;
      default:
        return <TitleScreen />;
    }
  };

  return (
    <MotionConfig reducedMotion={state.settings.reducedMotion ? "always" : "user"}>
      <div className="min-h-screen bg-[#2B203C] transition-colors duration-300">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.screen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
        <AchievementPopup />
      </div>
    </MotionConfig>
  );
}

function App() {
  return (
    <AuthProvider>
      <GameProvider>
        <GameRouter />
      </GameProvider>
    </AuthProvider>
  );
}

export default App;
