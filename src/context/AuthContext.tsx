/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  username: string;
  signUp: (email: string, password: string, username: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateUsername: (username: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('Traveler');

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUsername(session.user.id);
      }
      setLoading(false);
    });

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUsername(session.user.id);
      } else {
        setUsername('Traveler');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUsername = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('username')
      .eq('id', userId)
      .single();
    if (data?.username) {
      setUsername(data.username);
    }
  };

  const signUp = useCallback(async (email: string, password: string, usernameInput: string) => {
    // Check if username exists first
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('username')
      .ilike('username', usernameInput)
      .maybeSingle();

    if (existingUser) {
      return { error: 'Username is already taken' };
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username: usernameInput },
      },
    });
    if (error) return { error: error.message };

    // Update profile username after signup
    const { data: { user: newUser } } = await supabase.auth.getUser();
    if (newUser) {
      await supabase
        .from('profiles')
        .upsert({ id: newUser.id, username: usernameInput });
      setUsername(usernameInput);
    }

    return { error: null };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const updateUsername = useCallback(async (newUsername: string) => {
    if (!user) return { error: 'Not logged in' };
    
    // Check uniqueness
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('username')
      .ilike('username', newUsername)
      .neq('id', user.id)
      .maybeSingle();

    if (existingUser) {
      return { error: 'Username is already taken' };
    }

    const { error } = await supabase
      .from('profiles')
      .update({ username: newUsername })
      .eq('id', user.id);
      
    if (error) {
      if (error.code === '23505') return { error: 'Username is already taken' };
      return { error: error.message };
    }
    
    setUsername(newUsername);
    return { error: null };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        username,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        updateUsername,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
