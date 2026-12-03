import { GEN_MODULUS, type GeneratorSeeds } from './types';

const SEED_LINE_RE = /^Generator (A|B) starts with (\d+)$/;

function parseSeedLine(line: string): readonly ['A' | 'B', number] {
  const match = SEED_LINE_RE.exec(line);
  if (match === null) {
    throw new Error(`Invalid generator seed line: "${line}"`);
  }
  const label = match[1] as 'A' | 'B';
  const seed = Number(match[2]);
  if (!Number.isSafeInteger(seed) || seed < 1 || seed >= GEN_MODULUS) {
    throw new RangeError(`Generator ${label} seed must be in 1..${GEN_MODULUS - 1}, got ${match[2]}`);
  }
  return [label, seed];
}

/** Parses starting seeds for Generator A and Generator B from puzzle input. */
export function parseGeneratorSeeds(raw: string): GeneratorSeeds {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length !== 2) {
    throw new Error(`Expected exactly 2 generator seed lines, got ${lines.length}`);
  }

  let startA = 0;
  let startB = 0;
  for (const line of lines) {
    const [label, seed] = parseSeedLine(line);
    if (label === 'A') {
      if (startA !== 0) throw new Error('Duplicate Generator A seed line');
      startA = seed;
    } else {
      if (startB !== 0) throw new Error('Duplicate Generator B seed line');
      startB = seed;
    }
  }
  return Object.freeze({ startA, startB });
}
