import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string;
        };
        Update: {
          username?: string;
          updated_at?: string;
        };
      };
      player_data: {
        Row: {
          id: string;
          xp: number;
          level: number;
          score: number;
          lives: number;
          streak: number;
          achievements: string[];
          completed_levels: number[];
          endings_unlocked: string[];
          gems: string[];
          story_choices: number[];
          level_scores: Record<number, number>;
          last_daily_complete_date?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          xp?: number;
          level?: number;
          score?: number;
          lives?: number;
          streak?: number;
          achievements?: string[];
          completed_levels?: number[];
          endings_unlocked?: string[];
          gems?: string[];
          story_choices?: number[];
          level_scores?: Record<number, number>;
          last_daily_complete_date?: string;
        };
        Update: {
          xp?: number;
          level?: number;
          score?: number;
          lives?: number;
          streak?: number;
          achievements?: string[];
          completed_levels?: number[];
          endings_unlocked?: string[];
          gems?: string[];
          story_choices?: number[];
          level_scores?: Record<number, number>;
          last_daily_complete_date?: string;
          updated_at?: string;
        };
      };
      leaderboard: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          score: number;
          xp: number;
          level: number;
          date: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          score: number;
          xp?: number;
          level?: number;
          date?: string;
        };
        Update: {
          name?: string;
          score?: number;
          xp?: number;
          level?: number;
          date?: string;
        };
      };
    };
  };
};
