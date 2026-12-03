import { AffineMap } from './affine';

export type ShuffleOperationKind = 'deal-new-stack' | 'cut' | 'deal-increment';

export interface ShuffleInstruction {
  readonly kind: ShuffleOperationKind;
  readonly label: string;
  toAffine(modulus: bigint): AffineMap;
}

/** Reverses the entire deck: `x -> (-x - 1) mod M`. */
export class DealNewStackInstruction implements ShuffleInstruction {
  readonly kind = 'deal-new-stack' as const;
  readonly label = 'deal into new stack';

  constructor() {
    Object.freeze(this);
  }

  toAffine(modulus: bigint): AffineMap {
    return new AffineMap(-1n, -1n, modulus);
  }
}

/** Shifts cards by `count`: `x -> (x - count) mod M`. */
export class CutInstruction implements ShuffleInstruction {
  readonly kind = 'cut' as const;
  readonly count: bigint;

  constructor(count: bigint) {
    this.count = count;
    Object.freeze(this);
  }

  get label(): string {
    return `cut ${this.count}`;
  }

  toAffine(modulus: bigint): AffineMap {
    return new AffineMap(1n, -this.count, modulus);
  }
}

/** Deals cards with positive step `increment`: `x -> (increment * x) mod M`. */
export class DealIncrementInstruction implements ShuffleInstruction {
  readonly kind = 'deal-increment' as const;
  readonly increment: bigint;

  constructor(increment: bigint) {
    if (increment <= 0n) {
      throw new RangeError(`Deal increment must be positive, got ${increment}`);
    }
    this.increment = increment;
    Object.freeze(this);
  }

  get label(): string {
    return `deal with increment ${this.increment}`;
  }

  toAffine(modulus: bigint): AffineMap {
    return new AffineMap(this.increment, 0n, modulus);
  }
}

/** Immutable non-empty sequence of shuffle instructions. */
export class ShuffleScript {
  readonly instructions: readonly ShuffleInstruction[];

  constructor(instructions: readonly ShuffleInstruction[]) {
    if (instructions.length === 0) {
      throw new RangeError('Shuffle script cannot be empty');
    }
    this.instructions = Object.freeze([...instructions]);
    Object.freeze(this);
  }

  get length(): number {
    return this.instructions.length;
  }

  compose(modulus: bigint): AffineMap {
    let acc = AffineMap.identity(modulus);
    for (const instruction of this.instructions) {
      acc = acc.then(instruction.toAffine(modulus));
    }
    return acc;
  }
}

function parseInstructionLine(line: string, lineNumber: number): ShuffleInstruction {
  if (line === 'deal into new stack') {
    return new DealNewStackInstruction();
  }
  const cutMatch = /^cut (-?\d+)$/.exec(line);
  if (cutMatch !== null) {
    return new CutInstruction(BigInt(cutMatch[1]!));
  }
  const incMatch = /^deal with increment (-?\d+)$/.exec(line);
  if (incMatch !== null) {
    return new DealIncrementInstruction(BigInt(incMatch[1]!));
  }
  throw new SyntaxError(`Invalid shuffle instruction on line ${lineNumber}: ${line}`);
}

/** Parses newline-delimited AoC shuffle instructions into a validated `ShuffleScript`. */
export function parseShuffleScript(raw: string): ShuffleScript {
  const lines = raw.split(/\r?\n/);
  const instructions: ShuffleInstruction[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    instructions.push(parseInstructionLine(trimmed, i + 1));
  }
  return new ShuffleScript(instructions);
}
