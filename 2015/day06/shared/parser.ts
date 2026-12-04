import { GRID_SIZE, type LightAction, type LightGridInput, type LightInstruction } from './types';

const LINE_PATTERN = /^(turn on|turn off|toggle)\s+(\d+),(\d+)\s+through\s+(\d+),(\d+)$/;

const ACTION_MAP: Readonly<Record<'turn on' | 'turn off' | 'toggle', LightAction>> = {
  'turn on': 'on',
  'turn off': 'off',
  toggle: 'toggle',
};

function parseInstructionLine(line: string, lineNumber: number): LightInstruction {
  const match = LINE_PATTERN.exec(line);
  if (match === null) {
    throw new SyntaxError(`Invalid light instruction on line ${lineNumber}: "${line}"`);
  }
  const action = ACTION_MAP[match[1] as keyof typeof ACTION_MAP];
  const x1 = Number.parseInt(match[2]!, 10);
  const y1 = Number.parseInt(match[3]!, 10);
  const x2 = Number.parseInt(match[4]!, 10);
  const y2 = Number.parseInt(match[5]!, 10);

  if (x1 > x2 || y1 > y2) {
    throw new RangeError(`Inverted coordinate range on line ${lineNumber}: "${line}"`);
  }
  if (x2 >= GRID_SIZE || y2 >= GRID_SIZE) {
    throw new RangeError(`Coordinates out of bounds [0..${GRID_SIZE - 1}] on line ${lineNumber}: "${line}"`);
  }
  return Object.freeze({ action, x1, y1, x2, y2, text: line });
}

/** Parses and validates Advent of Code 2015 Day 6 light-grid instructions. */
export function parseLightInstructions(raw: string): LightGridInput {
  const instructions: LightInstruction[] = [];
  const lines = raw.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    instructions.push(parseInstructionLine(trimmed, i + 1));
  }

  if (instructions.length === 0) {
    throw new Error('Light instruction input must not be empty');
  }

  return Object.freeze({ instructions: Object.freeze(instructions) });
}
