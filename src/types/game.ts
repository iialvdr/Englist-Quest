export interface PlayerData {
  username: string;
  level: number;
  xp: number;
  score: number;
  coins: number;
  lives: number;
  streak: number;
  achievements: string[];
  completedLevels: number[];
  endingsUnlocked: string[];
  gems: string[];
  storyChoices: number[];
  levelScores: Record<number, number>;
  levelStars: Record<number, number>;
  lastDailyCompleteDate?: string;
  inventory: {
    hints: number;
    shields: number;
    freezes: number;
  };
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant';
  fontSize: 'small' | 'medium' | 'large';
  dyslexiaFont: boolean;
  reducedMotion: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  xp: number;
  level: number;
  date: string;
}

export interface DailyChallenge {
  type: string;
  description: string;
  target: number;
  reward: number;
  completed: boolean;
  progress: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  reward: number;
  unlocked: boolean;
  icon: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  expression?: string;
  choices?: DialogueChoice[];
}

export interface DialogueChoice {
  text: string;
  nextScene?: number;
  score?: number;
  response?: {
    speaker?: string;
    text: string;
  };
}

export interface GrammarQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ConversationScenario {
  id: string;
  title: string;
  npcMessage: string;
  playerChoices: {
    text: string;
    score: number;
    response: string;
  }[];
}

export interface StoryScene {
  id: number;
  background: string;
  dialogues: DialogueLine[];
}

export interface VocabularyWord {
  word: string;
  category: string;
  hint: string;
}

export interface EscapePuzzle {
  type: 'unscramble' | 'grammar' | 'conversation' | 'vocabulary' | 'reading';
  question: string;
  answer: string;
  options?: string[];
  hint?: string;
  passage?: string;
}

export type GameScreen =
  | 'title'
  | 'intro'
  | 'levelSelect'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'level4'
  | 'level5'
  | 'boss'
  | 'ending'
  | 'leaderboard'
  | 'achievements'
  | 'gallery'
  | 'settings'
  | 'dailyChallenge'
  | 'shop'
  | 'credits';

export interface BattleState {
  playerHp: number;
  playerMaxHp: number;
  bossHp: number;
  bossMaxHp: number;
  bossName: string;
  bossImage: string;
  phase: number;
  combo: number;
  isPlayerTurn: boolean;
  animating: boolean;
  damageNumbers: DamageNumber[];
}

export interface DamageNumber {
  id: number;
  value: number;
  x: number;
  y: number;
  type: 'damage' | 'heal' | 'miss';
}
