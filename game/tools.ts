import { Tool, ToolType, Letter } from '../types';
import { generateUUID } from '../lib/storage';
import { createLetter, swapRackLetters, addVowelToRack, duplicateConsonant } from './letters';

// Tool definitions
const TOOL_DEFINITIONS: Record<ToolType, { name: string; description: string; maxCharges: number }> = {
  wildcard_vowel: {
    name: 'Vowel Forge',
    description: 'Add any vowel (A, E, I, O, U) to your rack',
    maxCharges: 2,
  },
  swap: {
    name: 'Letter Swap',
    description: 'Swap the positions of any two letters in your rack',
    maxCharges: 3,
  },
  duplicate_consonant: {
    name: 'Echo Stone',
    description: 'Duplicate any consonant from your rack',
    maxCharges: 2,
  },
};

export function createTool(type: ToolType): Tool {
  const def = TOOL_DEFINITIONS[type];
  return {
    id: type,
    name: def.name,
    description: def.description,
    charges: def.maxCharges,
    maxCharges: def.maxCharges,
  };
}

export function createDefaultTools(): Tool[] {
  return [
    createTool('wildcard_vowel'),
    createTool('swap'),
    createTool('duplicate_consonant'),
  ];
}

export function useTool(tools: Tool[], toolId: ToolType): Tool[] | null {
  const toolIndex = tools.findIndex((t) => t.id === toolId);
  if (toolIndex === -1) return null;

  const tool = tools[toolIndex];
  if (tool.charges <= 0) return null;

  const updatedTools = [...tools];
  updatedTools[toolIndex] = {
    ...tool,
    charges: tool.charges - 1,
  };

  return updatedTools;
}

export function canUseTool(tools: Tool[], toolId: ToolType): boolean {
  const tool = tools.find((t) => t.id === toolId);
  return tool !== undefined && tool.charges > 0;
}

export function getToolCharges(tools: Tool[], toolId: ToolType): number {
  const tool = tools.find((t) => t.id === toolId);
  return tool?.charges ?? 0;
}

export function restoreToolCharge(tools: Tool[], toolId: ToolType): Tool[] {
  const toolIndex = tools.findIndex((t) => t.id === toolId);
  if (toolIndex === -1) return tools;

  const tool = tools[toolIndex];
  if (tool.charges >= tool.maxCharges) return tools;

  const updatedTools = [...tools];
  updatedTools[toolIndex] = {
    ...tool,
    charges: tool.charges + 1,
  };

  return updatedTools;
}

// Tool application functions
export interface ToolApplicationResult {
  success: boolean;
  newRack?: Letter[];
  newTools?: Tool[];
  error?: string;
}

export function applyWildcardVowel(
  tools: Tool[],
  rack: Letter[],
  vowel: string,
  maxRackSize: number = 8
): ToolApplicationResult {
  if (!canUseTool(tools, 'wildcard_vowel')) {
    return { success: false, error: 'No charges remaining' };
  }

  if (rack.length >= maxRackSize) {
    return { success: false, error: 'Rack is full' };
  }

  if (!'AEIOU'.includes(vowel.toUpperCase())) {
    return { success: false, error: 'Must select a vowel (A, E, I, O, U)' };
  }

  const newRack = addVowelToRack(rack, vowel, maxRackSize);
  if (!newRack) {
    return { success: false, error: 'Failed to add vowel' };
  }

  const newTools = useTool(tools, 'wildcard_vowel');
  if (!newTools) {
    return { success: false, error: 'Failed to use tool' };
  }

  return { success: true, newRack, newTools };
}

export function applySwap(
  tools: Tool[],
  rack: Letter[],
  index1: number,
  index2: number
): ToolApplicationResult {
  if (!canUseTool(tools, 'swap')) {
    return { success: false, error: 'No charges remaining' };
  }

  if (index1 < 0 || index1 >= rack.length || index2 < 0 || index2 >= rack.length) {
    return { success: false, error: 'Invalid letter positions' };
  }

  if (index1 === index2) {
    return { success: false, error: 'Must select two different letters' };
  }

  const newRack = swapRackLetters(rack, index1, index2);
  const newTools = useTool(tools, 'swap');

  if (!newTools) {
    return { success: false, error: 'Failed to use tool' };
  }

  return { success: true, newRack, newTools };
}

export function applyDuplicateConsonant(
  tools: Tool[],
  rack: Letter[],
  letterIndex: number,
  maxRackSize: number = 8
): ToolApplicationResult {
  if (!canUseTool(tools, 'duplicate_consonant')) {
    return { success: false, error: 'No charges remaining' };
  }

  if (letterIndex < 0 || letterIndex >= rack.length) {
    return { success: false, error: 'Invalid letter position' };
  }

  if (rack.length >= maxRackSize) {
    return { success: false, error: 'Rack is full' };
  }

  const letter = rack[letterIndex];
  if ('AEIOU'.includes(letter.char.toUpperCase())) {
    return { success: false, error: 'Must select a consonant' };
  }

  const newRack = duplicateConsonant(rack, letterIndex, maxRackSize);
  if (!newRack) {
    return { success: false, error: 'Failed to duplicate consonant' };
  }

  const newTools = useTool(tools, 'duplicate_consonant');
  if (!newTools) {
    return { success: false, error: 'Failed to use tool' };
  }

  return { success: true, newRack, newTools };
}

// Get tool info for display
export function getToolInfo(toolId: ToolType): { name: string; description: string } {
  return {
    name: TOOL_DEFINITIONS[toolId].name,
    description: TOOL_DEFINITIONS[toolId].description,
  };
}

// Check total remaining tool charges
export function getTotalRemainingCharges(tools: Tool[]): number {
  return tools.reduce((sum, tool) => sum + tool.charges, 0);
}
