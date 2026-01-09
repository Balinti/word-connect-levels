import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storage, generateUUID } from './storage';
import { HighScore, PlayerProfile, SyncQueueItem } from '../types';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

class SupabaseManager {
  private client: SupabaseClient | null = null;
  private user: User | null = null;
  private syncInProgress = false;
  private isConfigured = false;

  initialize(): boolean {
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        this.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: {
            storage: AsyncStorage,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false,
          },
        });
        this.isConfigured = true;
        return true;
      } catch (error) {
        console.error('Failed to initialize Supabase:', error);
        this.isConfigured = false;
        return false;
      }
    }
    this.isConfigured = false;
    return false;
  }

  isAvailable(): boolean {
    return this.isConfigured && this.client !== null;
  }

  async signInAnonymously(): Promise<User | null> {
    if (!this.client) return null;

    try {
      // Check for existing session first
      const { data: { session } } = await this.client.auth.getSession();

      if (session?.user) {
        this.user = session.user;
        return this.user;
      }

      // Create anonymous user
      const { data, error } = await this.client.auth.signInAnonymously();

      if (error) {
        console.error('Anonymous sign in failed:', error);
        return null;
      }

      this.user = data.user;

      // Create profile record
      if (this.user) {
        await this.createProfile(this.user.id);
      }

      return this.user;
    } catch (error) {
      console.error('Sign in error:', error);
      return null;
    }
  }

  async signUpWithEmail(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    if (!this.client) return { user: null, error: 'Supabase not configured' };

    try {
      const { data, error } = await this.client.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { user: null, error: error.message };
      }

      // If user was anonymous, link the accounts and preserve data
      if (this.user && data.user) {
        await this.migrateAnonymousData(this.user.id, data.user.id);
      }

      this.user = data.user;
      return { user: data.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message || 'Sign up failed' };
    }
  }

  async signInWithEmail(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    if (!this.client) return { user: null, error: 'Supabase not configured' };

    try {
      const { data, error } = await this.client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { user: null, error: error.message };
      }

      this.user = data.user;
      return { user: data.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message || 'Sign in failed' };
    }
  }

  async signOut(): Promise<void> {
    if (!this.client) return;

    await this.client.auth.signOut();
    this.user = null;
  }

  private async createProfile(userId: string): Promise<void> {
    if (!this.client) return;

    const profile = storage.getProfile();

    try {
      await this.client.from('profiles').upsert({
        id: userId,
        anonymous: true,
        display_name: profile.displayName,
        created_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to create profile:', error);
    }
  }

  private async migrateAnonymousData(oldUserId: string, newUserId: string): Promise<void> {
    if (!this.client) return;

    try {
      // Update profile
      await this.client.from('profiles')
        .update({ id: newUserId, anonymous: false })
        .eq('id', oldUserId);

      // Update high scores
      await this.client.from('high_scores')
        .update({ user_id: newUserId })
        .eq('user_id', oldUserId);

      // Update achievements
      await this.client.from('achievements')
        .update({ user_id: newUserId })
        .eq('user_id', oldUserId);

      // Update game saves
      await this.client.from('game_saves')
        .update({ user_id: newUserId })
        .eq('user_id', oldUserId);

    } catch (error) {
      console.error('Failed to migrate anonymous data:', error);
    }
  }

  getUser(): User | null {
    return this.user;
  }

  async syncGameSave(): Promise<void> {
    if (!this.client || !this.user) return;

    const gameSave = storage.getGameSave();
    if (!gameSave) return;

    try {
      await this.client.from('game_saves').upsert({
        id: generateUUID(),
        user_id: this.user.id,
        save_data: gameSave,
        updated_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to sync game save:', error);
    }
  }

  async loadCloudSave(): Promise<any | null> {
    if (!this.client || !this.user) return null;

    try {
      const { data, error } = await this.client
        .from('game_saves')
        .select('save_data')
        .eq('user_id', this.user.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !data) return null;
      return data.save_data;
    } catch (error) {
      console.error('Failed to load cloud save:', error);
      return null;
    }
  }

  async submitHighScore(score: number, level: number): Promise<void> {
    if (!this.client || !this.user) return;

    try {
      await this.client.from('high_scores').insert({
        id: generateUUID(),
        user_id: this.user.id,
        score,
        level,
        created_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to submit high score:', error);
    }
  }

  async getLeaderboard(limit: number = 100): Promise<HighScore[]> {
    if (!this.client) return [];

    try {
      const { data, error } = await this.client
        .from('high_scores')
        .select(`
          id,
          user_id,
          score,
          level,
          created_at,
          profiles!inner(display_name)
        `)
        .order('score', { ascending: false })
        .limit(limit);

      if (error || !data) return [];

      return data.map((item: any) => ({
        id: item.id,
        userId: item.user_id,
        displayName: item.profiles?.display_name || 'Anonymous',
        score: item.score,
        level: item.level,
        createdAt: new Date(item.created_at).getTime(),
      }));
    } catch (error) {
      console.error('Failed to get leaderboard:', error);
      return [];
    }
  }

  async getUserRank(): Promise<number | null> {
    if (!this.client || !this.user) return null;

    try {
      // Get user's best score
      const { data: userScore } = await this.client
        .from('high_scores')
        .select('score')
        .eq('user_id', this.user.id)
        .order('score', { ascending: false })
        .limit(1)
        .single();

      if (!userScore) return null;

      // Count how many users have higher scores
      const { count } = await this.client
        .from('high_scores')
        .select('*', { count: 'exact', head: true })
        .gt('score', userScore.score);

      return (count || 0) + 1;
    } catch (error) {
      console.error('Failed to get user rank:', error);
      return null;
    }
  }

  async syncAchievement(key: string, unlockedAt: number): Promise<void> {
    if (!this.client || !this.user) return;

    try {
      await this.client.from('achievements').upsert({
        id: generateUUID(),
        user_id: this.user.id,
        achievement_key: key,
        unlocked_at: new Date(unlockedAt).toISOString(),
      });
    } catch (error) {
      console.error('Failed to sync achievement:', error);
    }
  }

  async processSyncQueue(): Promise<void> {
    if (!this.client || !this.user || this.syncInProgress) return;

    this.syncInProgress = true;
    const queue = storage.getSyncQueue();

    for (const item of queue) {
      try {
        switch (item.type) {
          case 'profile':
            await this.syncProfile(item.data);
            break;
          case 'score':
            await this.submitHighScore(item.data.score, item.data.level);
            break;
          case 'achievement':
            await this.syncAchievement(item.data.key, item.data.unlockedAt);
            break;
          case 'save':
            await this.syncGameSave();
            break;
        }
        await storage.clearSyncItem(item.id);
      } catch (error) {
        console.error(`Failed to sync item ${item.id}:`, error);
        // Item stays in queue for retry
      }
    }

    this.syncInProgress = false;
  }

  private async syncProfile(profile: PlayerProfile): Promise<void> {
    if (!this.client || !this.user) return;

    await this.client.from('profiles').upsert({
      id: this.user.id,
      display_name: profile.displayName,
      anonymous: profile.isAnonymous,
      email: profile.email || null,
    });
  }

  async recordPurchase(productId: string, platform: string): Promise<void> {
    if (!this.client || !this.user) return;

    try {
      await this.client.from('purchases').insert({
        id: generateUUID(),
        user_id: this.user.id,
        product_id: productId,
        platform,
        purchased_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to record purchase:', error);
    }
  }
}

export const supabase = new SupabaseManager();
