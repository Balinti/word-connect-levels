import { Contract, Objective, ObjectiveType, DifficultyTier } from '../types';
import { generateUUID } from '../lib/storage';
import { SeededRandom } from './letters';

// Objective templates
const OBJECTIVE_TEMPLATES: Record<ObjectiveType, (value: any) => { description: string }> = {
  min_length: (value: number) => ({
    description: `Use at least ${value} letters`,
  }),
  must_include_prefix: (value: string) => ({
    description: `Start with "${value.toUpperCase()}"`,
  }),
  must_include_suffix: (value: string) => ({
    description: `End with "${value.toUpperCase()}"`,
  }),
  must_include_rare: (value: string) => ({
    description: `Include the letter ${value.toUpperCase()}`,
  }),
  avoid_letter: (value: string) => ({
    description: `Avoid using "${value.toUpperCase()}"`,
  }),
  exact_vowels: (value: number) => ({
    description: `Use exactly ${value} vowel${value !== 1 ? 's' : ''}`,
  }),
  exact_consonants: (value: number) => ({
    description: `Use exactly ${value} consonant${value !== 1 ? 's' : ''}`,
  }),
};

// Possible values for objectives
const PREFIXES = ['RE', 'UN', 'PRE', 'DIS', 'IN', 'EX', 'DE', 'CO'];
const SUFFIXES = ['LY', 'ED', 'ING', 'ER', 'EST', 'TION', 'NESS', 'MENT'];
const RARE_LETTERS = ['J', 'Q', 'X', 'Z'];
const COMMON_LETTERS = ['E', 'T', 'A', 'O', 'I', 'N', 'S', 'R'];

function createObjective(
  type: ObjectiveType,
  value: string | number,
  isBonus: boolean
): Objective {
  const template = OBJECTIVE_TEMPLATES[type](value);
  return {
    id: generateUUID(),
    type,
    description: template.description,
    value,
    isBonus,
    completed: false,
  };
}

// Generate objectives based on difficulty
function generateObjectives(
  seed: string,
  difficulty: DifficultyTier,
  objectiveCount: number
): Objective[] {
  const rng = new SeededRandom(seed);
  const objectives: Objective[] = [];
  const usedTypes = new Set<ObjectiveType>();

  // Main objectives
  const mainCount = Math.min(objectiveCount - 1, difficulty === 'apprentice' ? 2 : 3);

  for (let i = 0; i < mainCount; i++) {
    const objective = generateSingleObjective(rng, difficulty, usedTypes, false);
    if (objective) {
      objectives.push(objective);
      usedTypes.add(objective.type);
    }
  }

  // Bonus objective
  const bonusObjective = generateSingleObjective(rng, difficulty, usedTypes, true);
  if (bonusObjective) {
    objectives.push(bonusObjective);
  }

  return objectives;
}

function generateSingleObjective(
  rng: SeededRandom,
  difficulty: DifficultyTier,
  usedTypes: Set<ObjectiveType>,
  isBonus: boolean
): Objective | null {
  const availableTypes: ObjectiveType[] = [
    'min_length',
    'must_include_prefix',
    'must_include_suffix',
    'must_include_rare',
    'avoid_letter',
    'exact_vowels',
    'exact_consonants',
  ].filter((t) => !usedTypes.has(t as ObjectiveType)) as ObjectiveType[];

  if (availableTypes.length === 0) return null;

  const type = availableTypes[rng.nextInt(0, availableTypes.length - 1)];

  switch (type) {
    case 'min_length':
      const minLen = difficulty === 'apprentice'
        ? rng.nextInt(4, 5)
        : rng.nextInt(5, 7);
      return createObjective(type, minLen, isBonus);

    case 'must_include_prefix':
      const prefix = PREFIXES[rng.nextInt(0, PREFIXES.length - 1)];
      return createObjective(type, prefix, isBonus);

    case 'must_include_suffix':
      const suffix = SUFFIXES[rng.nextInt(0, SUFFIXES.length - 1)];
      return createObjective(type, suffix, isBonus);

    case 'must_include_rare':
      const rare = RARE_LETTERS[rng.nextInt(0, RARE_LETTERS.length - 1)];
      return createObjective(type, rare, isBonus);

    case 'avoid_letter':
      const avoid = COMMON_LETTERS[rng.nextInt(0, COMMON_LETTERS.length - 1)];
      return createObjective(type, avoid, isBonus);

    case 'exact_vowels':
      const vowelCount = difficulty === 'apprentice'
        ? rng.nextInt(2, 3)
        : rng.nextInt(2, 4);
      return createObjective(type, vowelCount, isBonus);

    case 'exact_consonants':
      const consonantCount = difficulty === 'apprentice'
        ? rng.nextInt(3, 4)
        : rng.nextInt(3, 5);
      return createObjective(type, consonantCount, isBonus);

    default:
      return null;
  }
}

// Contract names
const CONTRACT_NAMES = {
  apprentice: [
    'Simple Commission',
    'Basic Order',
    'Starter Task',
    'Training Assignment',
    'Beginner\'s Quest',
  ],
  journeyman: [
    'Guild Contract',
    'Master\'s Challenge',
    'Expert Commission',
    'Artisan\'s Task',
    'Skilled Order',
  ],
};

export function generateContract(
  seed: string,
  difficulty: DifficultyTier,
  isDaily: boolean = false
): Contract {
  const rng = new SeededRandom(seed);
  const names = CONTRACT_NAMES[difficulty];
  const name = isDaily ? 'Daily Challenge' : names[rng.nextInt(0, names.length - 1)];

  const objectiveCount = difficulty === 'apprentice' ? 3 : 4;
  const objectives = generateObjectives(seed, difficulty, objectiveCount);

  const maxDrafts = difficulty === 'apprentice' ? 12 : 10;

  return {
    id: generateUUID(),
    name,
    objectives,
    difficulty,
    isDaily,
    seed,
    completedWords: [],
    maxDrafts,
    remainingDrafts: maxDrafts,
  };
}

export function generateDailyContract(date: Date): Contract {
  const seed = `daily-contract-${date.toISOString().split('T')[0]}`;
  // Alternate between difficulties based on day of week
  const dayOfWeek = date.getDay();
  const difficulty: DifficultyTier = dayOfWeek % 2 === 0 ? 'apprentice' : 'journeyman';

  return generateContract(seed, difficulty, true);
}

export function generateProgressionContract(level: number): Contract {
  const seed = `progression-${level}-${Date.now()}`;
  // Difficulty increases every 5 levels
  const difficulty: DifficultyTier = level >= 5 ? 'journeyman' : 'apprentice';

  return generateContract(seed, difficulty, false);
}

// Evaluate if a word meets an objective
export function evaluateObjective(objective: Objective, word: string): boolean {
  const upperWord = word.toUpperCase();

  switch (objective.type) {
    case 'min_length':
      return upperWord.length >= (objective.value as number);

    case 'must_include_prefix':
      return upperWord.startsWith((objective.value as string).toUpperCase());

    case 'must_include_suffix':
      return upperWord.endsWith((objective.value as string).toUpperCase());

    case 'must_include_rare':
      return upperWord.includes((objective.value as string).toUpperCase());

    case 'avoid_letter':
      return !upperWord.includes((objective.value as string).toUpperCase());

    case 'exact_vowels':
      const vowelCount = (upperWord.match(/[AEIOU]/g) || []).length;
      return vowelCount === (objective.value as number);

    case 'exact_consonants':
      const consonantCount = (upperWord.match(/[BCDFGHJKLMNPQRSTVWXYZ]/g) || []).length;
      return consonantCount === (objective.value as number);

    default:
      return false;
  }
}

// Check all objectives for a word
export function evaluateWord(contract: Contract, word: string): {
  validObjectives: Objective[];
  failedObjectives: Objective[];
  bonusAchieved: boolean;
} {
  const validObjectives: Objective[] = [];
  const failedObjectives: Objective[] = [];
  let bonusAchieved = false;

  for (const objective of contract.objectives) {
    const passed = evaluateObjective(objective, word);

    if (passed) {
      validObjectives.push(objective);
      if (objective.isBonus) {
        bonusAchieved = true;
      }
    } else {
      failedObjectives.push(objective);
    }
  }

  return { validObjectives, failedObjectives, bonusAchieved };
}

// Update contract with completed word
export function completeWordInContract(contract: Contract, word: string): Contract {
  const evaluation = evaluateWord(contract, word);

  const updatedObjectives = contract.objectives.map((obj) => {
    if (evaluation.validObjectives.some((v) => v.id === obj.id)) {
      return { ...obj, completed: true };
    }
    return obj;
  });

  return {
    ...contract,
    objectives: updatedObjectives,
    completedWords: [...contract.completedWords, word],
  };
}

// Check if contract is complete (all non-bonus objectives met)
export function isContractComplete(contract: Contract): boolean {
  const requiredObjectives = contract.objectives.filter((o) => !o.isBonus);
  return requiredObjectives.every((o) => o.completed);
}

// Get unfulfilled objectives for smart assist hints
export function getUnfulfilledObjectives(contract: Contract): Objective[] {
  return contract.objectives.filter((o) => !o.completed && !o.isBonus);
}

// Generate pattern hints for smart assist (never give full solution)
export function generatePatternHints(
  objective: Objective
): string[] {
  const hints: string[] = [];

  switch (objective.type) {
    case 'min_length':
      hints.push(`Try longer words with ${objective.value}+ letters`);
      hints.push(`Think of compound words or adding suffixes`);
      break;

    case 'must_include_prefix':
      hints.push(`Start your word with ${(objective.value as string).toUpperCase()}...`);
      hints.push(`Try _ _ ${(objective.value as string).toUpperCase()} _ _ patterns`);
      break;

    case 'must_include_suffix':
      hints.push(`End your word with ...${(objective.value as string).toUpperCase()}`);
      hints.push(`Try _ _ _ ${(objective.value as string).toUpperCase()} endings`);
      break;

    case 'must_include_rare':
      hints.push(`Include the letter ${objective.value} somewhere`);
      hints.push(`The letter ${objective.value} can be at start, middle, or end`);
      break;

    case 'avoid_letter':
      hints.push(`Rearrange to avoid using ${objective.value}`);
      hints.push(`Find synonyms that don't use ${objective.value}`);
      break;

    case 'exact_vowels':
      hints.push(`Count your vowels (A,E,I,O,U) - need exactly ${objective.value}`);
      break;

    case 'exact_consonants':
      hints.push(`Balance your consonants - need exactly ${objective.value}`);
      break;
  }

  return hints.slice(0, 2); // Return max 2 hints
}
