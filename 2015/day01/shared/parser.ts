import type { ElevatorInput } from './types';

const VALID_INSTRUCTIONS = /^[()]+$/;

/** Parses parenthesis elevator instructions after trimming outer whitespace. */
export function parseElevatorInstructions(raw: string): ElevatorInput {
  const instructions = raw.trim();
  if (instructions.length === 0) {
    throw new Error('Elevator input must not be empty');
  }
  if (!VALID_INSTRUCTIONS.test(instructions)) {
    throw new Error('Invalid elevator instruction: only "(" and ")" are allowed');
  }
  return Object.freeze({ instructions });
}
