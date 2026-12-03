import type { TaxicabInstruction, Turn } from './types';

const INSTRUCTION_PATTERN = /^([LR])(\d+)$/;

function parseSingleInstruction(rawToken: string, index: number): TaxicabInstruction {
  const token = rawToken.trim();
  if (token.length === 0) {
    throw new Error(`Empty instruction at index ${index}`);
  }
  const match = INSTRUCTION_PATTERN.exec(token);
  if (match === null) {
    throw new Error(`Invalid instruction "${token}" at index ${index}`);
  }
  const blocks = Number(match[2]!);
  if (!Number.isSafeInteger(blocks) || blocks < 1) {
    throw new Error(`Block count must be a positive integer in "${token}"`);
  }
  return Object.freeze({ turn: match[1] as Turn, blocks });
}

/** Parses comma-separated `L<n>` / `R<n>` instructions into a frozen list. */
export function parseTaxicabInstructions(raw: string): readonly TaxicabInstruction[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Taxicab input must not be empty');
  }
  const tokens = trimmed.split(',');
  const instructions: TaxicabInstruction[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    instructions.push(parseSingleInstruction(tokens[i]!, i));
  }
  return Object.freeze(instructions);
}
