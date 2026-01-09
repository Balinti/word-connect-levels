import { Medal, MedalType, GameRun, Contract } from '../types';
import { calculateWordPoints, RARE_LETTERS } from './letters';

// Scoring constants
const BASE_WORD_MULTIPLIER = 10;
const RARE_LETTER_BONUS = 5;
const BONUS_OBJECTIVE_MULTIPLIER = 1.5;
const CONTRACT_COMPLETION_BONUS = 100;

// Medal thresholds
const EFFICIENCY_THRESHOLD = 0.7; // Use less than 70% of max drafts
const VARIETY_THRESHOLD = 0.8; // Use 80% unique letters
const PRECISION_THRESHOLD = 1; // Meet all bonus objectives

export interface ScoreBreakdown {
  basePoints: number;
  wordLengthBonus: number;
  rareletterBonus: number;
  bonusObjectivePoints: number;
  completionBonus: number;
  totalScore: number;
}

export function calculateWordScore(word: string, bonusAchieved: boolean): ScoreBreakdown {
  const basePoints = calculateWordPoints(word);

  // Length bonus: extra points for longer words
  const wordLengthBonus = Math.max(0, (word.length - 3) * 5);

  // Rare letter bonus
  const rareCount = [...word.toUpperCase()].filter((c) => RARE_LETTERS.has(c)).length;
  const rareletterBonus = rareCount * RARE_LETTER_BONUS;

  // Bonus objective multiplier
  const bonusObjectivePoints = bonusAchieved ? Math.floor(basePoints * 0.5) : 0;

  const totalScore = basePoints + wordLengthBonus + rareletterBonus + bonusObjectivePoints;

  return {
    basePoints,
    wordLengthBonus,
    rareletterBonus,
    bonusObjectivePoints,
    completionBonus: 0,
    totalScore,
  };
}

export function calculateContractScore(
  wordsSubmitted: string[],
  contract: Contract,
  bonusObjectivesMet: number
): number {
  let totalScore = 0;

  for (const word of wordsSubmitted) {
    const breakdown = calculateWordScore(word, false);
    totalScore += breakdown.totalScore;
  }

  // Add bonus objective points
  totalScore += bonusObjectivesMet * 25;

  // Contract completion bonus
  const requiredObjectives = contract.objectives.filter((o) => !o.isBonus);
  const completedRequired = requiredObjectives.filter((o) => o.completed).length;

  if (completedRequired === requiredObjectives.length) {
    totalScore += CONTRACT_COMPLETION_BONUS;
  }

  return totalScore;
}

export function calculateCoinsEarned(score: number, contractComplete: boolean): number {
  let coins = Math.floor(score / 10);

  if (contractComplete) {
    coins += 50;
  }

  // Minimum coins for trying
  return Math.max(coins, 5);
}

export function calculateXPEarned(score: number, wordsSubmitted: number, contractComplete: boolean): number {
  let xp = score;
  xp += wordsSubmitted * 10;

  if (contractComplete) {
    xp += 100;
  }

  return xp;
}

// Medal evaluation
export function evaluateMedals(run: GameRun): Medal[] {
  const medals: Medal[] = [
    { type: 'efficiency', earned: false },
    { type: 'variety', earned: false },
    { type: 'precision', earned: false },
  ];

  // Efficiency medal: used fewer drafts than expected
  const draftEfficiency = run.draftsUsed / run.contract.maxDrafts;
  if (draftEfficiency <= EFFICIENCY_THRESHOLD && run.wordsSubmitted.length > 0) {
    medals[0].earned = true;
  }

  // Variety medal: used many unique letters
  const allLettersUsed = run.wordsSubmitted.join('').toUpperCase();
  const uniqueLetters = new Set(allLettersUsed);
  const varietyRatio = uniqueLetters.size / 26; // Max possible is 26
  if (varietyRatio >= 0.4 && run.wordsSubmitted.length >= 2) { // At least 40% of alphabet in 2+ words
    medals[1].earned = true;
  }

  // Precision medal: met bonus objective
  const bonusObjectives = run.contract.objectives.filter((o) => o.isBonus);
  const completedBonus = bonusObjectives.filter((o) => o.completed).length;
  if (completedBonus === bonusObjectives.length && bonusObjectives.length > 0) {
    medals[2].earned = true;
  }

  return medals;
}

export function getMedalDescription(type: MedalType): { name: string; description: string; icon: string } {
  switch (type) {
    case 'efficiency':
      return {
        name: 'Efficiency',
        description: 'Completed with minimal drafts',
        icon: '⚡',
      };
    case 'variety':
      return {
        name: 'Variety',
        description: 'Used many unique letters',
        icon: '🌈',
      };
    case 'precision':
      return {
        name: 'Precision',
        description: 'Met bonus objective',
        icon: '🎯',
      };
  }
}

export function countEarnedMedals(medals: Medal[]): number {
  return medals.filter((m) => m.earned).length;
}

// Level calculation based on XP
export function calculateLevel(xp: number): { level: number; currentXP: number; nextLevelXP: number } {
  // XP required for each level increases
  // Level 1: 0-100 XP
  // Level 2: 100-250 XP
  // Level 3: 250-450 XP
  // etc.

  let level = 1;
  let xpRequired = 100;
  let totalXPRequired = 0;

  while (totalXPRequired + xpRequired <= xp) {
    totalXPRequired += xpRequired;
    level++;
    xpRequired = Math.floor(xpRequired * 1.5);
  }

  return {
    level,
    currentXP: xp - totalXPRequired,
    nextLevelXP: xpRequired,
  };
}

// Streak bonus multiplier
export function getStreakMultiplier(streak: number): number {
  if (streak <= 0) return 1;
  if (streak <= 3) return 1 + (streak * 0.05); // 5% per day up to 3 days
  if (streak <= 7) return 1.15 + ((streak - 3) * 0.03); // Then 3% per day
  return 1.27 + ((streak - 7) * 0.01); // Then 1% per day, max reasonable bonus
}
