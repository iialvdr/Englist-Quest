/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import type { PlayerData, GameSettings, GameScreen, LeaderboardEntry, DailyChallenge, Achievement } from '@/types/game';
import { allAchievements } from '@/data/achievements';
import { supabase } from '@/lib/supabase';

interface GameState {
  screen: GameScreen;
  player: PlayerData;
  settings: GameSettings;
  leaderboard: LeaderboardEntry[];
  dailyChallenge: DailyChallenge | null;
  achievements: Achievement[];
  lastDailyCheck: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
}

type GameAction =
  | { type: 'SET_SCREEN'; screen: GameScreen }
  | { type: 'UPDATE_PLAYER'; player: Partial<PlayerData> }
  | { type: 'ADD_SCORE'; score: number; xp: number }
  | { type: 'ADD_XP'; xp: number }
  | { type: 'COMPLETE_LEVEL'; level: number; score: number; stars: number }
  | { type: 'UNLOCK_ACHIEVEMENT'; achievementId: string }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<GameSettings> }
  | { type: 'UPDATE_LEADERBOARD'; entry: LeaderboardEntry }
  | { type: 'SET_DAILY_CHALLENGE'; challenge: DailyChallenge }
  | { type: 'COMPLETE_DAILY' }
  | { type: 'SET_STORY_CHOICE'; sceneId: number; choiceIndex: number }
  | { type: 'LOSE_LIFE' }
  | { type: 'RESET_LIVES' }
  | { type: 'UPDATE_STREAK'; streak: number }
  | { type: 'ADD_GEM'; gem: string }
  | { type: 'RESET_PROGRESS' }
  | { type: 'LOAD_SAVE'; state: GameState }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_MUSIC' }
  | { type: 'USE_ITEM'; item: keyof PlayerData['inventory'] }
  | { type: 'ADD_ITEM'; item: keyof PlayerData['inventory']; amount: number }
  | { type: 'BUY_ITEM'; item: keyof PlayerData['inventory']; cost: number };

const defaultPlayer: PlayerData = {
  username: 'Traveler',
  level: 1,
  xp: 0,
  score: 0,
  coins: 0,
  lives: 3,
  streak: 0,
  achievements: [],
  completedLevels: [],
  endingsUnlocked: [],
  gems: [],
  storyChoices: [],
  levelScores: {},
  levelStars: {},
  inventory: {
    hints: 3,
    shields: 1,
    freezes: 1,
  },
};

const defaultSettings: GameSettings = {
  musicVolume: 0.5,
  sfxVolume: 0.7,
  textSpeed: 'normal',
  fontSize: 'medium',
  dyslexiaFont: false,
  reducedMotion: false,
  difficulty: 'medium',
};

const defaultState: GameState = {
  screen: 'title',
  player: defaultPlayer,
  settings: defaultSettings,
  leaderboard: [
    { name: 'Alice', score: 5000, xp: 2000, level: 5, date: '2024-12-01' },
    { name: 'Bob', score: 3500, xp: 1500, level: 4, date: '2024-12-02' },
    { name: 'Charlie', score: 2800, xp: 1200, level: 3, date: '2024-12-03' },
    { name: 'Diana', score: 4200, xp: 1800, level: 4, date: '2024-12-04' },
    { name: 'Eve', score: 6000, xp: 2500, level: 6, date: '2024-12-05' },
  ],
  dailyChallenge: null,
  achievements: allAchievements.map(a => ({ ...a })),
  lastDailyCheck: '',
  soundEnabled: true,
  musicEnabled: true,
};

function xpToLevel(xp: number): number {
  if (xp >= 2000) return 6;
  if (xp >= 1000) return 5;
  if (xp >= 500) return 4;
  if (xp >= 250) return 3;
  if (xp >= 100) return 2;
  return 1;
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.screen };

    case 'UPDATE_PLAYER':
      return {
        ...state,
        player: { ...state.player, ...action.player },
      };

    case 'USE_ITEM': {
      if (state.player.inventory[action.item] > 0) {
        return {
          ...state,
          player: {
            ...state.player,
            inventory: {
              ...state.player.inventory,
              [action.item]: state.player.inventory[action.item] - 1,
            }
          }
        };
      }
      return state;
    }

    case 'ADD_ITEM':
      return {
        ...state,
        player: {
          ...state.player,
          inventory: {
            ...state.player.inventory,
            [action.item]: (state.player.inventory[action.item] || 0) + action.amount,
          }
        }
      };

    case 'BUY_ITEM': {
      if (state.player.coins >= action.cost) {
        return {
          ...state,
          player: {
            ...state.player,
            coins: state.player.coins - action.cost,
            inventory: {
              ...state.player.inventory,
              [action.item]: (state.player.inventory[action.item] || 0) + 1,
            }
          }
        };
      }
      return state;
    }

    case 'ADD_SCORE': {
      // 10% bonus per streak
      const multiplier = 1 + (state.player.streak * 0.1);
      const finalScore = Math.floor(action.score * multiplier);
      const newScore = state.player.score + finalScore;
      const newCoins = (state.player.coins || 0) + finalScore;
      const newXp = state.player.xp + action.xp;
      const newLevel = xpToLevel(newXp);
      return {
        ...state,
        player: {
          ...state.player,
          score: newScore,
          coins: newCoins,
          xp: newXp,
          level: newLevel,
        },
      };
    }

    case 'ADD_XP': {
      const newXp = state.player.xp + action.xp;
      const newLevel = xpToLevel(newXp);
      return {
        ...state,
        player: {
          ...state.player,
          xp: newXp,
          level: newLevel,
        },
      };
    }

    case 'COMPLETE_LEVEL': {
      const completedLevels = state.player.completedLevels.includes(action.level)
        ? state.player.completedLevels
        : [...state.player.completedLevels, action.level];
      const levelScores = {
        ...state.player.levelScores,
        [action.level]: Math.max(state.player.levelScores[action.level] || 0, action.score),
      };
      const levelStars = {
        ...state.player.levelStars,
        [action.level]: Math.max(state.player.levelStars?.[action.level] || 0, action.stars),
      };
      
      return {
        ...state,
        player: {
          ...state.player,
          completedLevels,
          levelScores,
          levelStars,
        },
      };
    }

    case 'UNLOCK_ACHIEVEMENT': {
      if (state.player.achievements.includes(action.achievementId)) return state;
      const achievement = state.achievements.find(a => a.id === action.achievementId);
      const achievements = state.achievements.map(a =>
        a.id === action.achievementId ? { ...a, unlocked: true } : a
      );
      return {
        ...state,
        player: {
          ...state.player,
          achievements: [...state.player.achievements, action.achievementId],
          xp: state.player.xp + (achievement?.reward || 0),
        },
        achievements,
      };
    }

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };

    case 'UPDATE_LEADERBOARD': {
      const newLeaderboard = [...state.leaderboard, action.entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 20);
      return { ...state, leaderboard: newLeaderboard };
    }

    case 'SET_DAILY_CHALLENGE':
      return {
        ...state,
        dailyChallenge: action.challenge,
        lastDailyCheck: new Date().toISOString().split('T')[0],
      };

    case 'COMPLETE_DAILY': {
      const today = new Date().toISOString().split('T')[0];
      // Increment streak since they completed the daily challenge
      const newStreak = state.player.streak + 1;
      
      return {
        ...state,
        dailyChallenge: state.dailyChallenge
          ? { ...state.dailyChallenge, completed: true }
          : null,
        player: {
          ...state.player,
          streak: newStreak,
          lastDailyCompleteDate: today,
        },
      };
    }

    case 'SET_STORY_CHOICE': {
      const storyChoices = [...state.player.storyChoices];
      storyChoices[action.sceneId] = action.choiceIndex;
      return {
        ...state,
        player: { ...state.player, storyChoices },
      };
    }

    case 'LOSE_LIFE':
      return {
        ...state,
        player: { ...state.player, lives: Math.max(0, state.player.lives - 1) },
      };

    case 'RESET_LIVES':
      return {
        ...state,
        player: { ...state.player, lives: 3 },
      };

    case 'UPDATE_STREAK':
      return {
        ...state,
        player: { ...state.player, streak: action.streak },
      };

    case 'ADD_GEM': {
      if (state.player.gems.includes(action.gem)) return state;
      return {
        ...state,
        player: {
          ...state.player,
          gems: [...state.player.gems, action.gem],
        },
      };
    }

    case 'RESET_PROGRESS':
      return {
        ...defaultState,
        screen: 'title' as GameScreen,
        leaderboard: state.leaderboard,
      };

    case 'LOAD_SAVE':
      return { ...action.state };

    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled };

    case 'TOGGLE_MUSIC':
      return { ...state, musicEnabled: !state.musicEnabled };

    default:
      return state;
  }
}

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  navigateTo: (screen: GameScreen) => void;
  goBack: () => void;
  addScore: (score: number, xp: number) => void;
  completeLevel: (level: number, score: number, stars: number) => void;
  unlockAchievement: (achievementId: string) => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
  setDailyChallenge: (challenge: DailyChallenge) => void;
  completeDaily: () => void;
  setStoryChoice: (sceneId: number, choiceIndex: number) => void;
  loseLife: () => void;
  resetLives: () => void;
  updateStreak: (streak: number) => void;
  addGem: (gem: string) => void;
  resetProgress: () => void;
  loadSave: (state: GameState) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  useItem: (item: keyof PlayerData['inventory']) => void;
  buyItem: (item: keyof PlayerData['inventory'], cost: number) => void;
  saveGame: () => void;
  loadGame: () => boolean;
  syncToCloud: () => Promise<void>;
  loadFromCloud: () => Promise<boolean>;
  submitLeaderboard: () => Promise<void>;
  fetchCloudLeaderboard: () => Promise<void>;
  cloudLeaderboard: LeaderboardEntry[];
  cloudLoading: boolean;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, defaultState, (initial) => {
    try {
      const saved = localStorage.getItem('english_quest_save');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Always force the screen to 'title' on fresh load so users aren't dropped into random pages
        return { ...initial, ...parsed, screen: 'title' };
      }
    } catch {
      // ignore
    }
    return initial;
  });

  const [cloudLeaderboard, setCloudLeaderboard] = React.useState<LeaderboardEntry[]>([]);
  const [cloudLoading, setCloudLoading] = React.useState(false);

  const navigateTo = useCallback((screen: GameScreen) => {
    window.history.pushState({ screen }, '', `#${screen}`);
    dispatch({ type: 'SET_SCREEN', screen });
  }, []);

  const goBack = useCallback(() => {
    if (window.history.length > 2) {
      // If we have history within the app, go back
      window.history.back();
    } else {
      // Fallback to title screen if accessed directly via URL
      window.history.replaceState({ screen: 'title' }, '', '#title');
      dispatch({ type: 'SET_SCREEN', screen: 'title' });
    }
  }, []);

  // Sync browser back/forward buttons with game screen state
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.screen) {
        dispatch({ type: 'SET_SCREEN', screen: event.state.screen });
      } else {
        const hash = window.location.hash.replace('#', '');
        if (hash) {
           dispatch({ type: 'SET_SCREEN', screen: hash as GameScreen });
        } else {
           dispatch({ type: 'SET_SCREEN', screen: 'title' });
        }
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    
    // Sync on initial load
    const hash = window.location.hash.replace('#', '');
    if (hash && hash !== state.screen) {
       dispatch({ type: 'SET_SCREEN', screen: hash as GameScreen });
    } else {
       window.history.replaceState({ screen: state.screen }, '', `#${state.screen}`);
    }

    return () => window.removeEventListener('popstate', handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Daily Challenge Streak Checker (Resets if missed a day)
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    
    if (state.player.lastDailyCompleteDate && state.player.lastDailyCompleteDate !== today) {
      const lastDate = new Date(state.player.lastDailyCompleteDate);
      const currDate = new Date(today);
      const diffDays = Math.floor((currDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      
      if (diffDays > 1 && state.player.streak > 0) {
        // Missed a day of daily challenge, reset streak to 0
        dispatch({ 
          type: 'UPDATE_PLAYER', 
          player: { streak: 0 } 
        });
      }
    } else if (!state.player.lastDailyCompleteDate && state.player.streak > 0) {
       // Legacy accounts migration: they have streak but no date tracking yet. 
       // We don't reset it yet to be fair, they will get their date stamped next time they complete daily.
    }
  }, [state.player.lastDailyCompleteDate, state.player.streak]);

  const addScore = useCallback((score: number, xp: number) => {
    dispatch({ type: 'ADD_SCORE', score, xp });
  }, []);



  const completeLevel = useCallback((level: number, score: number, _ignoredStars: number) => {
    const diffStars = state.settings.difficulty === 'hard' ? 3 : state.settings.difficulty === 'medium' ? 2 : 1;
    dispatch({ type: 'COMPLETE_LEVEL', level, score, stars: diffStars });
  }, [state.settings.difficulty]);

  const unlockAchievement = useCallback((achievementId: string) => {
    if (!state.player.achievements.includes(achievementId)) {
      dispatch({ type: 'UNLOCK_ACHIEVEMENT', achievementId });
    }
  }, [state.player.achievements]);

  const loseLife = useCallback(() => {
    dispatch({ type: 'LOSE_LIFE' });
  }, []);

  const saveGame = useCallback(() => {
    try {
      localStorage.setItem('english_quest_save', JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const loadGame = useCallback(() => {
    try {
      const saved = localStorage.getItem('english_quest_save');
      if (saved) {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'LOAD_SAVE', state: parsed });
        return true;
      }
    } catch {
      // ignore
    }
    return false;
  }, []);

  const toggleMusic = useCallback(() => {
    dispatch({ type: 'TOGGLE_MUSIC' });
  }, []);

  const useItem = useCallback((item: keyof PlayerData['inventory']) => {
    dispatch({ type: 'USE_ITEM', item });
  }, []);

  const buyItem = useCallback((item: keyof PlayerData['inventory'], cost: number) => {
    dispatch({ type: 'BUY_ITEM', item, cost });
  }, []);

  // ── Cloud sync functions ──────────────────────────────────────
  const hasLoadedCloudSave = useRef(false);

  const syncToCloud = useCallback(async () => {
    if (!hasLoadedCloudSave.current) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const playerPayload = {
      id: user.id,
      xp: state.player.xp,
      level: state.player.level,
      score: state.player.score,
      coins: state.player.coins,
      lives: state.player.lives,
      streak: state.player.streak,
      achievements: state.player.achievements,
      completed_levels: state.player.completedLevels,
      endings_unlocked: state.player.endingsUnlocked,
      gems: state.player.gems,
      story_choices: state.player.storyChoices,
      level_scores: state.player.levelScores,
      level_stars: state.player.levelStars,
      inventory: state.player.inventory,
      last_daily_complete_date: state.player.lastDailyCompleteDate,
      updated_at: new Date().toISOString(),
    };

    await supabase.from('player_data').upsert(playerPayload);
  }, [state.player]);

  const loadFromCloud = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      hasLoadedCloudSave.current = true;
      return false;
    }

    const [profileRes, playerRes] = await Promise.all([
      supabase.from('profiles').select('username').eq('id', user.id).single(),
      supabase.from('player_data').select('*').eq('id', user.id).single(),
    ]);

    if (playerRes.data) {
      const d = playerRes.data;
      const cloudPlayer = {
        username: profileRes.data?.username ?? 'Traveler',
        xp: d.xp ?? 0,
        level: d.level ?? 1,
        score: d.score ?? 0,
        coins: d.coins ?? 0,
        lives: d.lives ?? 3,
        streak: d.streak ?? 0,
        achievements: d.achievements ?? [],
        completedLevels: d.completed_levels ?? [],
        endingsUnlocked: d.endings_unlocked ?? [],
        gems: d.gems ?? [],
        storyChoices: d.story_choices ?? [],
        levelScores: d.level_scores ?? {},
        levelStars: d.level_stars ?? {},
        lastDailyCompleteDate: d.last_daily_complete_date ?? undefined,
        inventory: d.inventory ?? { hints: 3, shields: 1, freezes: 1 },
      };
      dispatch({ type: 'UPDATE_PLAYER', player: cloudPlayer });
      hasLoadedCloudSave.current = true;
      return true;
    }
    hasLoadedCloudSave.current = true;
    return false;
  }, []);

  const submitLeaderboard = useCallback(async () => {
    // Guard: only submit after cloud data has been loaded to avoid overwriting with stale state
    if (!hasLoadedCloudSave.current) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || state.player.score === 0) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('username')
      .eq('id', user.id)
      .single();

    const { error } = await supabase.from('leaderboard').upsert({
      user_id: user.id,
      name: profile?.username ?? state.player.username,
      score: state.player.score,
      xp: state.player.xp,
      level: state.player.level,
      date: new Date().toISOString().split('T')[0],
    }, { onConflict: 'user_id' });

    if (error) {
      console.error('[Leaderboard] Failed to submit:', error.message);
    }
  }, [state.player]);

  // Load cloud leaderboard
  const fetchCloudLeaderboard = useCallback(async () => {
    setCloudLoading(true);
    const { data } = await supabase
      .from('leaderboard')
      .select('*')
      .order('score', { ascending: false })
      .limit(50);
    if (data) {
      setCloudLeaderboard(data.map(e => ({
        name: e.name,
        score: e.score,
        xp: e.xp,
        level: e.level,
        date: e.date,
      })));
    }
    setCloudLoading(false);
  }, []);

  // Subscribe to leaderboard screen — submit own score then fetch
  useEffect(() => {
    if (state.screen === 'leaderboard') {
      submitLeaderboard().then(() => fetchCloudLeaderboard());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.screen]);

  // ── Persistence ───────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        localStorage.setItem('english_quest_save', JSON.stringify(state));
      } catch {
        // ignore
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [state]);

  // Instant save + cloud sync on critical progress
  useEffect(() => {
    try {
      localStorage.setItem('english_quest_save', JSON.stringify(state));
    } catch {
      // ignore
    }
    syncToCloud();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.player.completedLevels.length, state.player.achievements.length, state.player.level, state.screen, state.settings]);

  // Submit leaderboard when score changes — debounced 2s to avoid race conditions
  useEffect(() => {
    if (state.player.score <= 0) return;
    const timer = setTimeout(() => {
      submitLeaderboard();
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.player.score]);

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        navigateTo,
        goBack,
        addScore,
        completeLevel,
        unlockAchievement,
        updateSettings: (s) => dispatch({ type: 'UPDATE_SETTINGS', settings: s }),
        setDailyChallenge: (c) => dispatch({ type: 'SET_DAILY_CHALLENGE', challenge: c }),
        completeDaily: () => dispatch({ type: 'COMPLETE_DAILY' }),
        setStoryChoice: (s, c) => dispatch({ type: 'SET_STORY_CHOICE', sceneId: s, choiceIndex: c }),
        loseLife,
        resetLives: () => dispatch({ type: 'RESET_LIVES' }),
        updateStreak: (s) => dispatch({ type: 'UPDATE_STREAK', streak: s }),
        addGem: (g) => dispatch({ type: 'ADD_GEM', gem: g }),
        resetProgress: () => dispatch({ type: 'RESET_PROGRESS' }),
        loadSave: (s) => dispatch({ type: 'LOAD_SAVE', state: s }),
        toggleSound: () => dispatch({ type: 'TOGGLE_SOUND' }),
        saveGame,
        loadGame,
        syncToCloud,
        loadFromCloud,
        submitLeaderboard,
        fetchCloudLeaderboard,
        cloudLeaderboard,
        cloudLoading,
        toggleMusic,
        useItem,
        buyItem,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
