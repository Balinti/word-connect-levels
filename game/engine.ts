import { GameRun, GameResults, Contract, Letter, Tool, LearnCard } from '../types';
import { generateUUID, storage } from '../lib/storage';
import { dictionary } from '../lib/dictionary';
import { audio } from '../lib/audio';
import { haptics } from '../lib/haptics';
import { ads } from '../lib/ads';
import { supabase } from '../lib/supabase';
import {
  generateLetterBin,
  generateDailyBin,
  draftLetter,
  addToRack,
  removeFromRack,
  reorderRack,
  getRackWord,
} from './letters';
import {
  generateContract,
  generateDailyContract,
  generateProgressionContract,
  evaluateWord,
  completeWordInContract,
  isContractComplete,
  getUnfulfilledObjectives,
  generatePatternHints,
} from './contracts';
import {
  createDefaultTools,
  applyWildcardVowel,
  applySwap,
  applyDuplicateConsonant,
  ToolApplicationResult,
} from './tools';
import {
  calculateWordScore,
  calculateContractScore,
  calculateCoinsEarned,
  calculateXPEarned,
  evaluateMedals,
  calculateLevel,
} from './scoring';

const MAX_RACK_SIZE = 8;

export class GameEngine {
  private currentRun: GameRun | null = null;

  async initialize(): Promise<void> {
    // Check for existing run to resume
    const savedRun = storage.getActiveRun();
    if (savedRun) {
      // Restore the run with proper Set reconstruction
      this.currentRun = {
        ...savedRun,
        uniqueLettersUsed: new Set(
          Array.isArray(savedRun.uniqueLettersUsed)
            ? savedRun.uniqueLettersUsed
            : Array.from(savedRun.uniqueLettersUsed || [])
        ),
      };
    }
  }

  // Start a new game
  async startNewGame(isDaily: boolean = false, level?: number): Promise<GameRun> {
    let contract: Contract;
    let letterBin: Letter[];

    if (isDaily) {
      const today = new Date();
      contract = generateDailyContract(today);
      letterBin = generateDailyBin(today);
      ads.setDailyFlow(true);
    } else {
      const playerLevel = level ?? storage.getProfile().level;
      contract = generateProgressionContract(playerLevel);
      letterBin = generateLetterBin(contract.seed, 30);
      ads.setDailyFlow(false);
    }

    const tools = createDefaultTools();

    this.currentRun = {
      id: generateUUID(),
      contract,
      letterBin,
      rack: [],
      currentWord: [],
      tools,
      score: 0,
      wordsSubmitted: [],
      draftsUsed: 0,
      uniqueLettersUsed: new Set(),
      bonusObjectivesMet: 0,
      isComplete: false,
      medals: [],
      startedAt: Date.now(),
    };

    await storage.saveActiveRun(this.currentRun);
    await haptics.onTap();

    return this.currentRun;
  }

  // Resume existing game
  getCurrentRun(): GameRun | null {
    return this.currentRun;
  }

  hasActiveRun(): boolean {
    return this.currentRun !== null && !this.currentRun.isComplete;
  }

  // Draft a letter from the bin
  async draftFromBin(binIndex: number): Promise<{
    success: boolean;
    error?: string;
  }> {
    if (!this.currentRun) {
      return { success: false, error: 'No active game' };
    }

    if (this.currentRun.contract.remainingDrafts <= 0) {
      return { success: false, error: 'No drafts remaining' };
    }

    if (this.currentRun.rack.length >= MAX_RACK_SIZE) {
      return { success: false, error: 'Rack is full' };
    }

    const result = draftLetter(this.currentRun.letterBin, binIndex);
    if (!result) {
      return { success: false, error: 'Invalid bin position' };
    }

    const newRack = addToRack(this.currentRun.rack, result.letter, MAX_RACK_SIZE);
    if (!newRack) {
      return { success: false, error: 'Could not add to rack' };
    }

    this.currentRun.letterBin = result.newBin;
    this.currentRun.rack = newRack;
    this.currentRun.contract.remainingDrafts--;
    this.currentRun.draftsUsed++;

    await storage.saveActiveRun(this.currentRun);
    await audio.play('draft');
    await haptics.onDraft();

    return { success: true };
  }

  // Remove letter from rack back to bin (undo draft)
  async returnToBin(rackIndex: number): Promise<{
    success: boolean;
    error?: string;
  }> {
    if (!this.currentRun) {
      return { success: false, error: 'No active game' };
    }

    const result = removeFromRack(this.currentRun.rack, rackIndex);
    if (!result) {
      return { success: false, error: 'Invalid rack position' };
    }

    // Add letter back to start of bin
    this.currentRun.letterBin = [result.letter, ...this.currentRun.letterBin];
    this.currentRun.rack = result.newRack;

    await storage.saveActiveRun(this.currentRun);
    await haptics.onTap();

    return { success: true };
  }

  // Reorder letters in rack
  async reorderRack(fromIndex: number, toIndex: number): Promise<void> {
    if (!this.currentRun) return;

    this.currentRun.rack = reorderRack(this.currentRun.rack, fromIndex, toIndex);
    await storage.saveActiveRun(this.currentRun);
    await haptics.onTap();
  }

  // Use tools
  async useWildcardVowel(vowel: string): Promise<ToolApplicationResult> {
    if (!this.currentRun) {
      return { success: false, error: 'No active game' };
    }

    const result = applyWildcardVowel(
      this.currentRun.tools,
      this.currentRun.rack,
      vowel,
      MAX_RACK_SIZE
    );

    if (result.success && result.newRack && result.newTools) {
      this.currentRun.rack = result.newRack;
      this.currentRun.tools = result.newTools;
      await storage.saveActiveRun(this.currentRun);
      await audio.play('tool');
      await haptics.onTool();
    }

    return result;
  }

  async useSwap(index1: number, index2: number): Promise<ToolApplicationResult> {
    if (!this.currentRun) {
      return { success: false, error: 'No active game' };
    }

    const result = applySwap(this.currentRun.tools, this.currentRun.rack, index1, index2);

    if (result.success && result.newRack && result.newTools) {
      this.currentRun.rack = result.newRack;
      this.currentRun.tools = result.newTools;
      await storage.saveActiveRun(this.currentRun);
      await audio.play('tool');
      await haptics.onTool();
    }

    return result;
  }

  async useDuplicateConsonant(letterIndex: number): Promise<ToolApplicationResult> {
    if (!this.currentRun) {
      return { success: false, error: 'No active game' };
    }

    const result = applyDuplicateConsonant(
      this.currentRun.tools,
      this.currentRun.rack,
      letterIndex,
      MAX_RACK_SIZE
    );

    if (result.success && result.newRack && result.newTools) {
      this.currentRun.rack = result.newRack;
      this.currentRun.tools = result.newTools;
      await storage.saveActiveRun(this.currentRun);
      await audio.play('tool');
      await haptics.onTool();
    }

    return result;
  }

  // Submit current word
  async submitWord(): Promise<{
    success: boolean;
    score?: number;
    error?: string;
    invalidReason?: string;
  }> {
    if (!this.currentRun) {
      return { success: false, error: 'No active game' };
    }

    const word = getRackWord(this.currentRun.rack);

    if (word.length < 3) {
      return { success: false, invalidReason: 'Word must be at least 3 letters' };
    }

    // Check if word is valid
    if (!dictionary.isValidWord(word)) {
      await audio.play('fail');
      await haptics.onFail();
      return { success: false, invalidReason: 'Not a valid word' };
    }

    // Check if word was already submitted
    if (this.currentRun.wordsSubmitted.includes(word.toUpperCase())) {
      return { success: false, invalidReason: 'Word already submitted' };
    }

    // Evaluate against contract objectives
    const evaluation = evaluateWord(this.currentRun.contract, word);

    // Calculate score
    const scoreBreakdown = calculateWordScore(word, evaluation.bonusAchieved);

    // Update run state
    this.currentRun.wordsSubmitted.push(word.toUpperCase());
    this.currentRun.score += scoreBreakdown.totalScore;
    this.currentRun.contract = completeWordInContract(this.currentRun.contract, word);

    // Track unique letters
    for (const char of word.toUpperCase()) {
      this.currentRun.uniqueLettersUsed.add(char);
    }

    if (evaluation.bonusAchieved) {
      this.currentRun.bonusObjectivesMet++;
    }

    // Clear rack after successful submission
    this.currentRun.rack = [];

    await storage.saveActiveRun(this.currentRun);
    await audio.play('submit');
    await haptics.onSuccess();

    return { success: true, score: scoreBreakdown.totalScore };
  }

  // Check if game should end
  shouldEndGame(): boolean {
    if (!this.currentRun) return false;

    // Contract completed
    if (isContractComplete(this.currentRun.contract)) {
      return true;
    }

    // Out of drafts and empty rack
    if (
      this.currentRun.contract.remainingDrafts <= 0 &&
      this.currentRun.rack.length === 0
    ) {
      return true;
    }

    // Out of letters in bin and empty rack
    if (
      this.currentRun.letterBin.length === 0 &&
      this.currentRun.rack.length === 0
    ) {
      return true;
    }

    return false;
  }

  // End the game and calculate results
  async endGame(): Promise<GameResults> {
    if (!this.currentRun) {
      throw new Error('No active game to end');
    }

    this.currentRun.isComplete = true;
    this.currentRun.completedAt = Date.now();

    // Evaluate medals
    this.currentRun.medals = evaluateMedals(this.currentRun);

    // Calculate final score
    const finalScore = calculateContractScore(
      this.currentRun.wordsSubmitted,
      this.currentRun.contract,
      this.currentRun.bonusObjectivesMet
    );

    const contractComplete = isContractComplete(this.currentRun.contract);
    const coinsEarned = calculateCoinsEarned(finalScore, contractComplete);
    const xpEarned = calculateXPEarned(
      finalScore,
      this.currentRun.wordsSubmitted.length,
      contractComplete
    );

    // Get learn cards
    const learnCards = dictionary.getLearnCards(this.currentRun.wordsSubmitted, 2);

    const results: GameResults = {
      score: finalScore,
      wordsSubmitted: this.currentRun.wordsSubmitted,
      medals: this.currentRun.medals,
      learnCards,
      coinsEarned,
      xpEarned,
    };

    // Update profile
    const profile = storage.getProfile();
    await storage.updateProfile({
      coins: profile.coins + coinsEarned,
      xp: profile.xp + xpEarned,
      level: calculateLevel(profile.xp + xpEarned).level,
      totalGamesPlayed: profile.totalGamesPlayed + 1,
      totalWordsSubmitted: profile.totalWordsSubmitted + this.currentRun.wordsSubmitted.length,
      lastPlayedAt: Date.now(),
    });

    // Record high score if applicable
    if (finalScore > profile.highScore) {
      await storage.recordHighScore(finalScore);
    }

    // Update achievements
    await this.updateAchievements(results, contractComplete);

    // Clear active run
    await storage.clearActiveRun();
    this.currentRun = null;

    // Handle ads
    if (contractComplete) {
      ads.onContractCompleted();
    }

    // Sync with Supabase if available
    if (supabase.isAvailable()) {
      supabase.processSyncQueue();
    }

    await audio.play('complete');
    await haptics.onSuccess();

    return results;
  }

  private async updateAchievements(results: GameResults, contractComplete: boolean): Promise<void> {
    const profile = storage.getProfile();

    // First word
    if (profile.totalWordsSubmitted === 0 && results.wordsSubmitted.length > 0) {
      await storage.updateAchievement('first_word', 1, true);
    }

    // Word count achievements
    const totalWords = profile.totalWordsSubmitted + results.wordsSubmitted.length;
    await storage.updateAchievement('ten_words', totalWords);
    await storage.updateAchievement('hundred_words', totalWords);

    // First contract
    if (contractComplete && profile.totalGamesPlayed === 0) {
      await storage.updateAchievement('first_contract', 1, true);
    }

    // Streak achievements
    const streak = profile.currentStreak;
    await storage.updateAchievement('daily_streak_3', streak);
    await storage.updateAchievement('daily_streak_7', streak);

    // Medal achievements
    const efficiencyMedals = results.medals.filter(m => m.type === 'efficiency' && m.earned).length;
    if (efficiencyMedals > 0) {
      const achievements = storage.getAchievements();
      const existing = achievements.find(a => a.key === 'efficiency_medals');
      if (existing) {
        await storage.updateAchievement('efficiency_medals', existing.progress + efficiencyMedals);
      }
    }

    // High score achievement
    if (results.score >= 500) {
      await storage.updateAchievement('high_scorer', results.score);
    }

    // Long word achievement
    const longestWord = results.wordsSubmitted.reduce(
      (max, word) => (word.length > max ? word.length : max),
      0
    );
    if (longestWord >= 8) {
      await storage.updateAchievement('long_word', longestWord, true);
    }

    // Rare letter usage
    let rareCount = 0;
    for (const word of results.wordsSubmitted) {
      rareCount += (word.match(/[JQXZ]/gi) || []).length;
    }
    if (rareCount > 0) {
      const achievements = storage.getAchievements();
      const existing = achievements.find(a => a.key === 'rare_master');
      if (existing) {
        await storage.updateAchievement('rare_master', existing.progress + rareCount);
      }
    }
  }

  // Smart assist - get hints without giving solution
  getSmartAssistHints(): { failingObjective: string; hints: string[] } | null {
    if (!this.currentRun) return null;

    const unfulfilled = getUnfulfilledObjectives(this.currentRun.contract);
    if (unfulfilled.length === 0) return null;

    const objective = unfulfilled[0];
    const hints = generatePatternHints(objective);

    return {
      failingObjective: objective.description,
      hints,
    };
  }

  // Retry with bonus (for rewarded ad or coins)
  async retryWithBonus(bonusType: 'draft' | 'tool'): Promise<boolean> {
    if (!this.currentRun) return false;

    if (bonusType === 'draft') {
      this.currentRun.contract.remainingDrafts++;
      this.currentRun.contract.maxDrafts++;
    } else if (bonusType === 'tool') {
      // Restore one charge to a random depleted tool
      for (const tool of this.currentRun.tools) {
        if (tool.charges < tool.maxCharges) {
          tool.charges++;
          break;
        }
      }
    }

    this.currentRun.isComplete = false;
    await storage.saveActiveRun(this.currentRun);

    return true;
  }

  // Abandon current game without rewards
  async abandonGame(): Promise<void> {
    await storage.clearActiveRun();
    this.currentRun = null;
  }
}

// Singleton instance
export const gameEngine = new GameEngine();
