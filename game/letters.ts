import { Letter } from '../types';
import { generateUUID } from '../lib/storage';

// English letter frequency weights (roughly based on actual usage)
const LETTER_WEIGHTS: Record<string, number> = {
  E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7, S: 6.3, H: 6.1, R: 6.0,
  D: 4.3, L: 4.0, C: 2.8, U: 2.8, M: 2.4, W: 2.4, F: 2.2, G: 2.0, Y: 2.0,
  P: 1.9, B: 1.5, V: 1.0, K: 0.8, J: 0.15, X: 0.15, Q: 0.10, Z: 0.07,
};

// Rare letters (higher point value)
const RARE_LETTERS = new Set(['J', 'Q', 'X', 'Z']);

// Letter point values
const LETTER_POINTS: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1,
  J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1,
  S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

// Seeded random number generator
class SeededRandom {
  private seed: number;

  constructor(seed: string) {
    this.seed = this.hashCode(seed);
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}

export function createLetter(char: string): Letter {
  return {
    id: generateUUID(),
    char: char.toUpperCase(),
    isRare: RARE_LETTERS.has(char.toUpperCase()),
    points: LETTER_POINTS[char.toUpperCase()] || 1,
  };
}

export function generateLetterBin(seed: string, size: number = 30): Letter[] {
  const rng = new SeededRandom(seed);
  const letters: Letter[] = [];

  // Calculate total weight
  const totalWeight = Object.values(LETTER_WEIGHTS).reduce((a, b) => a + b, 0);

  // Generate weighted letters
  for (let i = 0; i < size; i++) {
    const rand = rng.next() * totalWeight;
    let cumulative = 0;

    for (const [letter, weight] of Object.entries(LETTER_WEIGHTS)) {
      cumulative += weight;
      if (rand <= cumulative) {
        letters.push(createLetter(letter));
        break;
      }
    }
  }

  // Ensure at least some vowels
  const vowelCount = letters.filter((l) => 'AEIOU'.includes(l.char)).length;
  if (vowelCount < 5) {
    const vowels = ['A', 'E', 'I', 'O', 'U'];
    for (let i = 0; i < 5 - vowelCount; i++) {
      const idx = rng.nextInt(0, letters.length - 1);
      letters[idx] = createLetter(vowels[rng.nextInt(0, 4)]);
    }
  }

  // Shuffle the bin
  return rng.shuffle(letters);
}

export function generateDailyBin(date: Date): Letter[] {
  const seed = `daily-${date.toISOString().split('T')[0]}`;
  return generateLetterBin(seed, 35);
}

export function draftLetter(bin: Letter[], index: number): { letter: Letter; newBin: Letter[] } | null {
  if (index < 0 || index >= bin.length) return null;

  const letter = bin[index];
  const newBin = [...bin.slice(0, index), ...bin.slice(index + 1)];

  return { letter, newBin };
}

export function addToRack(rack: Letter[], letter: Letter, maxSize: number = 8): Letter[] | null {
  if (rack.length >= maxSize) return null;
  return [...rack, letter];
}

export function removeFromRack(rack: Letter[], index: number): { letter: Letter; newRack: Letter[] } | null {
  if (index < 0 || index >= rack.length) return null;

  const letter = rack[index];
  const newRack = [...rack.slice(0, index), ...rack.slice(index + 1)];

  return { letter, newRack };
}

export function reorderRack(rack: Letter[], fromIndex: number, toIndex: number): Letter[] {
  if (fromIndex < 0 || fromIndex >= rack.length) return rack;
  if (toIndex < 0 || toIndex >= rack.length) return rack;

  const newRack = [...rack];
  const [removed] = newRack.splice(fromIndex, 1);
  newRack.splice(toIndex, 0, removed);

  return newRack;
}

export function swapRackLetters(rack: Letter[], index1: number, index2: number): Letter[] {
  if (index1 < 0 || index1 >= rack.length) return rack;
  if (index2 < 0 || index2 >= rack.length) return rack;

  const newRack = [...rack];
  [newRack[index1], newRack[index2]] = [newRack[index2], newRack[index1]];

  return newRack;
}

export function duplicateConsonant(rack: Letter[], index: number, maxSize: number = 8): Letter[] | null {
  if (index < 0 || index >= rack.length) return null;
  if (rack.length >= maxSize) return null;

  const letter = rack[index];
  if ('AEIOU'.includes(letter.char)) return null; // Must be consonant

  const newLetter = createLetter(letter.char);
  return [...rack, newLetter];
}

export function addVowelToRack(rack: Letter[], vowel: string, maxSize: number = 8): Letter[] | null {
  if (rack.length >= maxSize) return null;
  if (!'AEIOU'.includes(vowel.toUpperCase())) return null;

  return [...rack, createLetter(vowel)];
}

export function getRackWord(rack: Letter[]): string {
  return rack.map((l) => l.char).join('');
}

export function calculateWordPoints(word: string): number {
  let points = 0;
  for (const char of word.toUpperCase()) {
    points += LETTER_POINTS[char] || 1;
  }
  return points;
}

export function getLetterInfo(char: string): { points: number; isRare: boolean } {
  const upper = char.toUpperCase();
  return {
    points: LETTER_POINTS[upper] || 1,
    isRare: RARE_LETTERS.has(upper),
  };
}

export { SeededRandom, RARE_LETTERS, LETTER_POINTS };
