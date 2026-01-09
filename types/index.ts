// Game Types for Wordsmith's Workshop

export interface Letter {
  id: string;
  char: string;
  isRare: boolean;
  points: number;
}

export interface Tool {
  id: ToolType;
  name: string;
  description: string;
  charges: number;
  maxCharges: number;
}

export type ToolType = 'wildcard_vowel' | 'swap' | 'duplicate_consonant';

export interface Objective {
  id: string;
  type: ObjectiveType;
  description: string;
  value: string | number;
  isBonus: boolean;
  completed: boolean;
}

export type ObjectiveType =
  | 'min_length'
  | 'must_include_prefix'
  | 'must_include_suffix'
  | 'must_include_rare'
  | 'avoid_letter'
  | 'exact_vowels'
  | 'exact_consonants';

export interface Contract {
  id: string;
  name: string;
  objectives: Objective[];
  difficulty: DifficultyTier;
  isDaily: boolean;
  seed: string;
  completedWords: string[];
  maxDrafts: number;
  remainingDrafts: number;
}

export type DifficultyTier = 'apprentice' | 'journeyman';

export interface Medal {
  type: MedalType;
  earned: boolean;
}

export type MedalType = 'efficiency' | 'variety' | 'precision';

export interface GameRun {
  id: string;
  contract: Contract;
  letterBin: Letter[];
  rack: Letter[];
  currentWord: Letter[];
  tools: Tool[];
  score: number;
  wordsSubmitted: string[];
  draftsUsed: number;
  uniqueLettersUsed: Set<string>;
  bonusObjectivesMet: number;
  isComplete: boolean;
  medals: Medal[];
  startedAt: number;
  completedAt?: number;
}

export interface LearnCard {
  word: string;
  definition: string;
  example: string;
}

export interface GameResults {
  score: number;
  wordsSubmitted: string[];
  medals: Medal[];
  learnCards: LearnCard[];
  coinsEarned: number;
  xpEarned: number;
}

export interface PlayerProfile {
  id: string;
  displayName: string;
  isAnonymous: boolean;
  email?: string;
  coins: number;
  xp: number;
  level: number;
  totalGamesPlayed: number;
  totalWordsSubmitted: number;
  highScore: number;
  currentStreak: number;
  longestStreak: number;
  lastPlayedAt?: number;
  createdAt: number;
}

export interface Achievement {
  id: string;
  key: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress: number;
  target: number;
}

export interface HighScore {
  id: string;
  userId: string;
  displayName: string;
  score: number;
  level: number;
  createdAt: number;
}

export interface GameSave {
  activeRun?: GameRun;
  profile: PlayerProfile;
  settings: GameSettings;
  achievements: Achievement[];
  purchasedItems: string[];
  lastSyncedAt?: number;
  version: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface SyncQueueItem {
  id: string;
  type: 'profile' | 'score' | 'achievement' | 'save';
  data: any;
  timestamp: number;
  retries: number;
}

// Navigation types
export type RootStackParamList = {
  Home: undefined;
  Game: { contractId?: string; isDaily?: boolean };
  GameOver: { results: GameResults };
  Shop: undefined;
  Leaderboard: undefined;
  Settings: undefined;
  Achievements: undefined;
};

// IAP types
export interface IAPProduct {
  id: string;
  title: string;
  description: string;
  price: string;
  type: 'consumable' | 'non-consumable';
}

export const IAP_PRODUCTS = {
  REMOVE_ADS: 'remove_ads',
  COIN_PACK_SMALL: 'coin_pack_small',
  COIN_PACK_MEDIUM: 'coin_pack_medium',
  COIN_PACK_LARGE: 'coin_pack_large',
  COSMETIC_BUNDLE_1: 'cosmetic_bundle_1',
  PREMIUM_UNLOCK: 'premium_unlock',
} as const;
