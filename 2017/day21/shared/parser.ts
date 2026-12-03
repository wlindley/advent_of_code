import type { RuleBook } from './types';

function rotateCw(mask: number, size: number): number {
  let out = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (((mask >>> (r * size + c)) & 1) !== 0) {
        out |= 1 << (c * size + (size - 1 - r));
      }
    }
  }
  return out;
}

function flipH(mask: number, size: number): number {
  let out = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (((mask >>> (r * size + c)) & 1) !== 0) {
        out |= 1 << (r * size + (size - 1 - c));
      }
    }
  }
  return out;
}

/** Returns all 8 D4 dihedral orientations (4 rotations x 2 horizontal flips) for a 2x2 or 3x3 mask. */
export function d4Orientations(mask: number, size: number): readonly number[] {
  if (size !== 2 && size !== 3) {
    throw new RangeError(`D4 symmetry is only supported for 2x2 or 3x3 blocks, got ${size}`);
  }
  const out: number[] = [];
  let cur = mask;
  let flipped = flipH(mask, size);
  for (let i = 0; i < 4; i += 1) {
    out.push(cur, flipped);
    cur = rotateCw(cur, size);
    flipped = rotateCw(flipped, size);
  }
  return Object.freeze(out);
}

/** Parses a slash-delimited `.`/`#` grid pattern of dimension `expectedSize` into a row-major bitmask. */
export function parsePatternMask(pattern: string, expectedSize: number): number {
  const rows = pattern.split('/');
  if (rows.length !== expectedSize) {
    throw new RangeError(`Expected ${expectedSize} rows in pattern "${pattern}", got ${rows.length}`);
  }
  let mask = 0;
  for (let r = 0; r < expectedSize; r += 1) {
    const row = rows[r]!;
    if (row.length !== expectedSize) {
      throw new RangeError(`Expected row width ${expectedSize} in pattern "${pattern}", got ${row.length}`);
    }
    for (let c = 0; c < expectedSize; c += 1) {
      const ch = row[c]!;
      if (ch === '#') {
        mask |= 1 << (r * expectedSize + c);
      } else if (ch !== '.') {
        throw new SyntaxError(`Invalid pixel character "${ch}" in pattern "${pattern}"`);
      }
    }
  }
  return mask;
}

function registerRuleLine(line: string, rules2: Int32Array, rules3: Int32Array): void {
  const parts = line.split('=>');
  if (parts.length !== 2) {
    throw new SyntaxError(`Invalid rule syntax: "${line}"`);
  }
  const lhs = parts[0]!.trim();
  const rhs = parts[1]!.trim();
  const inSize = lhs.split('/').length;
  if (inSize !== 2 && inSize !== 3) {
    throw new RangeError(`Rule input must be 2x2 or 3x3, got ${inSize} rows in "${line}"`);
  }
  const outSize = inSize + 1;
  const inMask = parsePatternMask(lhs, inSize);
  const outMask = parsePatternMask(rhs, outSize);
  const table = inSize === 2 ? rules2 : rules3;
  for (const oriented of d4Orientations(inMask, inSize)) {
    const existing = table[oriented]!;
    if (existing !== -1 && existing !== outMask) {
      throw new Error(`Conflicting rule outputs for symmetry class of "${lhs}"`);
    }
    table[oriented] = outMask;
  }
}

/** Parses an enhancement rule book and expands all 8 D4 symmetries into flat lookup tables. */
export function parseRuleBook(raw: string): RuleBook {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Rule book cannot be empty');
  }
  const rules2 = new Int32Array(16).fill(-1);
  const rules3 = new Int32Array(512).fill(-1);
  for (const line of lines) {
    registerRuleLine(line, rules2, rules3);
  }
  return { rules2, rules3, ruleCount: lines.length };
}
