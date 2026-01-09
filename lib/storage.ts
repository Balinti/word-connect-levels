import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus } from 'react-native';
import {
  GameSave,
  GameRun,
  PlayerProfile,
  GameSettings,
  Achievement,
  SyncQueueItem,
} from '../types';

const STORAGE_KEYS = {
  GAME_SAVE: '@wordsmith:game_save',
  SYNC_QUEUE: '@wordsmith:sync_queue',
  LAST_DAILY_DATE: '@wordsmith:last_daily',
  FREE_RETRY_USED: '@wordsmith:free_retry_date',
} as const;

const CURRENT_VERSION = 1;

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticEnabled: true,
  musicVolume: 0.7,
  sfxVolume: 1.0,
};

const DEFAULT_PROFILE: PlayerProfile = {
  id: generateUUID(),
  displayName: 'Wordsmith',
  isAnonymous: true,
  coins: 100,
  xp: 0,
  level: 1,
  totalGamesPlayed: 0,
  totalWordsSubmitted: 0,
  highScore: 0,
  currentStreak: 0,
  longestStreak: 0,
  createdAt: Date.now(),
};

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: '1',
    key: 'first_word',
    name: 'First Steps',
    description: 'Submit your first word',
    icon: '📝',
    progress: 0,
    target: 1,
  },
  {
    id: '2',
    key: 'ten_words',
    name: 'Getting Warmed Up',
    description: 'Submit 10 words',
    icon: '🔥',
    progress: 0,
    target: 10,
  },
  {
    id: '3',
    key: 'hundred_words',
    name: 'Wordsmith Apprentice',
    description: 'Submit 100 words',
    icon: '📚',
    progress: 0,
    target: 100,
  },
  {
    id: '4',
    key: 'first_contract',
    name: 'Contract Fulfilled',
    description: 'Complete your first contract',
    icon: '📜',
    progress: 0,
    target: 1,
  },
  {
    id: '5',
    key: 'daily_streak_3',
    name: 'Consistent',
    description: 'Maintain a 3-day streak',
    icon: '⭐',
    progress: 0,
    target: 3,
  },
  {
    id: '6',
    key: 'daily_streak_7',
    name: 'Dedicated',
    description: 'Maintain a 7-day streak',
    icon: '🌟',
    progress: 0,
    target: 7,
  },
  {
    id: '7',
    key: 'rare_master',
    name: 'Rare Master',
    description: 'Use 10 rare letters (J, Q, X, Z)',
    icon: '💎',
    progress: 0,
    target: 10,
  },
  {
    id: '8',
    key: 'efficiency_medals',
    name: 'Efficient Crafter',
    description: 'Earn 5 efficiency medals',
    icon: '⚡',
    progress: 0,
    target: 5,
  },
  {
    id: '9',
    key: 'high_scorer',
    name: 'High Scorer',
    description: 'Score 500 points in a single run',
    icon: '🏆',
    progress: 0,
    target: 500,
  },
  {
    id: '10',
    key: 'long_word',
    name: 'Linguist',
    description: 'Submit a word with 8+ letters',
    icon: '📖',
    progress: 0,
    target: 8,
  },
];

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

class StorageManager {
  private gameSave: GameSave | null = null;
  private syncQueue: SyncQueueItem[] = [];
  private listeners: Set<(save: GameSave) => void> = new Set();
  private initialized = false;

  async initialize(): Promise<GameSave> {
    if (this.initialized && this.gameSave) {
      return this.gameSave;
    }

    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEYS.GAME_SAVE);

      if (savedData) {
        const parsed = JSON.parse(savedData);
        this.gameSave = this.migrateIfNeeded(parsed);
      } else {
        this.gameSave = this.createDefaultSave();
      }

      // Load sync queue
      const queueData = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      if (queueData) {
        this.syncQueue = JSON.parse(queueData);
      }

      this.initialized = true;
      this.setupAppStateListener();

      return this.gameSave;
    } catch (error) {
      console.error('Failed to initialize storage:', error);
      this.gameSave = this.createDefaultSave();
      this.initialized = true;
      return this.gameSave;
    }
  }

  private createDefaultSave(): GameSave {
    return {
      profile: { ...DEFAULT_PROFILE, id: generateUUID() },
      settings: { ...DEFAULT_SETTINGS },
      achievements: [...DEFAULT_ACHIEVEMENTS],
      purchasedItems: [],
      version: CURRENT_VERSION,
    };
  }

  private migrateIfNeeded(save: GameSave): GameSave {
    // Handle version migrations here
    if (!save.version || save.version < CURRENT_VERSION) {
      // Merge with defaults for any missing fields
      return {
        ...this.createDefaultSave(),
        ...save,
        profile: { ...DEFAULT_PROFILE, ...save.profile },
        settings: { ...DEFAULT_SETTINGS, ...save.settings },
        version: CURRENT_VERSION,
      };
    }
    return save;
  }

  private setupAppStateListener() {
    AppState.addEventListener('change', this.handleAppStateChange);
  }

  private handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === 'background' || nextAppState === 'inactive') {
      await this.persist();
    }
  };

  async persist(): Promise<void> {
    if (!this.gameSave) return;

    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.GAME_SAVE,
        JSON.stringify(this.gameSave)
      );
      await AsyncStorage.setItem(
        STORAGE_KEYS.SYNC_QUEUE,
        JSON.stringify(this.syncQueue)
      );
    } catch (error) {
      console.error('Failed to persist storage:', error);
    }
  }

  getGameSave(): GameSave | null {
    return this.gameSave;
  }

  getProfile(): PlayerProfile {
    return this.gameSave?.profile ?? DEFAULT_PROFILE;
  }

  getSettings(): GameSettings {
    return this.gameSave?.settings ?? DEFAULT_SETTINGS;
  }

  getAchievements(): Achievement[] {
    return this.gameSave?.achievements ?? DEFAULT_ACHIEVEMENTS;
  }

  getActiveRun(): GameRun | undefined {
    return this.gameSave?.activeRun;
  }

  async updateProfile(updates: Partial<PlayerProfile>): Promise<void> {
    if (!this.gameSave) return;

    this.gameSave.profile = {
      ...this.gameSave.profile,
      ...updates,
    };

    this.notifyListeners();
    await this.persist();
    this.queueSync('profile', this.gameSave.profile);
  }

  async updateSettings(updates: Partial<GameSettings>): Promise<void> {
    if (!this.gameSave) return;

    this.gameSave.settings = {
      ...this.gameSave.settings,
      ...updates,
    };

    this.notifyListeners();
    await this.persist();
  }

  async saveActiveRun(run: GameRun | undefined): Promise<void> {
    if (!this.gameSave) return;

    this.gameSave.activeRun = run;
    this.notifyListeners();
    await this.persist();
  }

  async clearActiveRun(): Promise<void> {
    await this.saveActiveRun(undefined);
  }

  async updateAchievement(
    key: string,
    progress: number,
    unlock: boolean = false
  ): Promise<Achievement | null> {
    if (!this.gameSave) return null;

    const achievement = this.gameSave.achievements.find((a) => a.key === key);
    if (!achievement) return null;

    achievement.progress = Math.max(achievement.progress, progress);

    if (unlock || achievement.progress >= achievement.target) {
      if (!achievement.unlockedAt) {
        achievement.unlockedAt = Date.now();
        this.queueSync('achievement', { key, unlockedAt: achievement.unlockedAt });
      }
    }

    this.notifyListeners();
    await this.persist();
    return achievement;
  }

  async addPurchasedItem(productId: string): Promise<void> {
    if (!this.gameSave) return;

    if (!this.gameSave.purchasedItems.includes(productId)) {
      this.gameSave.purchasedItems.push(productId);
      this.notifyListeners();
      await this.persist();
    }
  }

  hasPurchased(productId: string): boolean {
    return this.gameSave?.purchasedItems.includes(productId) ?? false;
  }

  async recordHighScore(score: number): Promise<void> {
    if (!this.gameSave) return;

    if (score > this.gameSave.profile.highScore) {
      this.gameSave.profile.highScore = score;
      this.queueSync('score', {
        userId: this.gameSave.profile.id,
        score,
        level: this.gameSave.profile.level,
      });
    }

    this.notifyListeners();
    await this.persist();
  }

  async checkAndUpdateDailyStreak(): Promise<{ isNewDay: boolean; streakBroken: boolean }> {
    const lastDaily = await AsyncStorage.getItem(STORAGE_KEYS.LAST_DAILY_DATE);
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    let isNewDay = false;
    let streakBroken = false;

    if (lastDaily !== today) {
      isNewDay = true;

      if (lastDaily === yesterday) {
        // Continue streak
        await this.updateProfile({
          currentStreak: this.getProfile().currentStreak + 1,
          longestStreak: Math.max(
            this.getProfile().longestStreak,
            this.getProfile().currentStreak + 1
          ),
        });
      } else if (lastDaily) {
        // Streak broken
        streakBroken = true;
        await this.updateProfile({ currentStreak: 1 });
      } else {
        // First day
        await this.updateProfile({ currentStreak: 1 });
      }

      await AsyncStorage.setItem(STORAGE_KEYS.LAST_DAILY_DATE, today);
    }

    return { isNewDay, streakBroken };
  }

  async canUseFreeRetry(): Promise<boolean> {
    const lastUsed = await AsyncStorage.getItem(STORAGE_KEYS.FREE_RETRY_USED);
    const today = new Date().toDateString();
    return lastUsed !== today;
  }

  async useFreeRetry(): Promise<void> {
    const today = new Date().toDateString();
    await AsyncStorage.setItem(STORAGE_KEYS.FREE_RETRY_USED, today);
  }

  // Sync queue management
  queueSync(type: SyncQueueItem['type'], data: any): void {
    this.syncQueue.push({
      id: generateUUID(),
      type,
      data,
      timestamp: Date.now(),
      retries: 0,
    });
  }

  getSyncQueue(): SyncQueueItem[] {
    return [...this.syncQueue];
  }

  async clearSyncItem(id: string): Promise<void> {
    this.syncQueue = this.syncQueue.filter((item) => item.id !== id);
    await this.persist();
  }

  async clearSyncQueue(): Promise<void> {
    this.syncQueue = [];
    await this.persist();
  }

  // Listeners for state changes
  subscribe(listener: (save: GameSave) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    if (this.gameSave) {
      this.listeners.forEach((listener) => listener(this.gameSave!));
    }
  }

  // Full reset (for development/testing)
  async reset(): Promise<void> {
    this.gameSave = this.createDefaultSave();
    this.syncQueue = [];
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.GAME_SAVE,
      STORAGE_KEYS.SYNC_QUEUE,
      STORAGE_KEYS.LAST_DAILY_DATE,
      STORAGE_KEYS.FREE_RETRY_USED,
    ]);
    this.notifyListeners();
  }
}

export const storage = new StorageManager();
export { generateUUID };
