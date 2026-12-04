import { euclideanMod } from '../../../shared/core/math';
import type { ScrambleOperation } from './types';

function validateIndex(index: number, length: number, label: string): void {
  if (!Number.isInteger(index) || index < 0 || index >= length) {
    throw new RangeError(`${label} ${index} out of bounds for length ${length}`);
  }
}

function findLetterIndex(chars: readonly string[], letter: string): number {
  const index = chars.indexOf(letter);
  if (index < 0) {
    throw new RangeError(`Letter "${letter}" not found in password`);
  }
  return index;
}

function rotateByOffset(chars: readonly string[], rightShift: number): readonly string[] {
  if (chars.length === 0) {
    throw new RangeError('Cannot rotate empty character array');
  }
  const len = chars.length;
  const shift = euclideanMod(rightShift, len);
  return Object.freeze(chars.map((_, i) => chars[euclideanMod(i - shift, len)]!));
}

function letterRotationShift(index: number): number {
  return 1 + index + (index >= 4 ? 1 : 0);
}

function moveChar(chars: readonly string[], src: number, dst: number): readonly string[] {
  validateIndex(src, chars.length, 'source position');
  validateIndex(dst, chars.length, 'destination position');
  const copy = [...chars];
  const [removed] = copy.splice(src, 1);
  copy.splice(dst, 0, removed!);
  return Object.freeze(copy);
}

/** Swaps characters at two zero-based positions. */
export class SwapPositionOp implements ScrambleOperation {
  readonly description: string;
  constructor(private readonly posX: number, private readonly posY: number) {
    this.description = `swap position ${posX} with position ${posY}`;
  }
  apply(chars: readonly string[]): readonly string[] {
    validateIndex(this.posX, chars.length, 'position X');
    validateIndex(this.posY, chars.length, 'position Y');
    const copy = [...chars];
    const temp = copy[this.posX]!;
    copy[this.posX] = copy[this.posY]!;
    copy[this.posY] = temp;
    return Object.freeze(copy);
  }
  invert(chars: readonly string[]): readonly string[] { return this.apply(chars); }
}

/** Swaps occurrences of two distinct letters in the password. */
export class SwapLetterOp implements ScrambleOperation {
  readonly description: string;
  constructor(private readonly letterX: string, private readonly letterY: string) {
    this.description = `swap letter ${letterX} with letter ${letterY}`;
  }
  apply(chars: readonly string[]): readonly string[] {
    const indexX = findLetterIndex(chars, this.letterX);
    const indexY = findLetterIndex(chars, this.letterY);
    const copy = [...chars];
    copy[indexX] = this.letterY;
    copy[indexY] = this.letterX;
    return Object.freeze(copy);
  }
  invert(chars: readonly string[]): readonly string[] { return this.apply(chars); }
}

/** Rotates the password cyclically left or right by `steps`. */
export class RotateStepsOp implements ScrambleOperation {
  readonly description: string;
  constructor(private readonly dir: 'left' | 'right', private readonly steps: number) {
    if (!Number.isInteger(steps) || steps < 0) {
      throw new RangeError(`Rotation steps must be a non-negative integer, got ${steps}`);
    }
    this.description = `rotate ${dir} ${steps} ${steps === 1 ? 'step' : 'steps'}`;
  }
  apply(chars: readonly string[]): readonly string[] {
    return rotateByOffset(chars, this.dir === 'right' ? this.steps : -this.steps);
  }
  invert(chars: readonly string[]): readonly string[] {
    return rotateByOffset(chars, this.dir === 'right' ? -this.steps : this.steps);
  }
}

/** Rotates right based on the current index of `letter` (`1 + i + (i >= 4 ? 1 : 0)`). */
export class RotateByLetterOp implements ScrambleOperation {
  readonly description: string;
  constructor(private readonly letter: string) {
    this.description = `rotate based on position of letter ${letter}`;
  }
  apply(chars: readonly string[]): readonly string[] {
    return rotateByOffset(chars, letterRotationShift(findLetterIndex(chars, this.letter)));
  }
  invert(chars: readonly string[]): readonly string[] {
    const targetIndex = findLetterIndex(chars, this.letter);
    const matches: number[] = [];
    for (let i = 0; i < chars.length; i += 1) {
      const shift = letterRotationShift(i);
      if (euclideanMod(i + shift, chars.length) === targetIndex) matches.push(shift);
    }
    if (matches.length !== 1) {
      throw new RangeError(
        `Non-unique reverse rotation for "${this.letter}" at index ${targetIndex} (length ${chars.length})`,
      );
    }
    return rotateByOffset(chars, -matches[0]!);
  }
}

/** Reverses the inclusive index slice `[start..end]`. */
export class ReverseSpanOp implements ScrambleOperation {
  readonly description: string;
  constructor(private readonly start: number, private readonly end: number) {
    this.description = `reverse positions ${start} through ${end}`;
  }
  apply(chars: readonly string[]): readonly string[] {
    validateIndex(this.start, chars.length, 'start');
    validateIndex(this.end, chars.length, 'end');
    if (this.start > this.end) {
      throw new RangeError(`Reverse span start ${this.start} exceeds end ${this.end}`);
    }
    const copy = [...chars];
    for (let lo = this.start, hi = this.end; lo < hi; lo += 1, hi -= 1) {
      const temp = copy[lo]!;
      copy[lo] = copy[hi]!;
      copy[hi] = temp;
    }
    return Object.freeze(copy);
  }
  invert(chars: readonly string[]): readonly string[] { return this.apply(chars); }
}

/** Removes the character at `from` and inserts it at `to`. */
export class MovePositionOp implements ScrambleOperation {
  readonly description: string;
  constructor(private readonly from: number, private readonly to: number) {
    this.description = `move position ${from} to position ${to}`;
  }
  apply(chars: readonly string[]): readonly string[] { return moveChar(chars, this.from, this.to); }
  invert(chars: readonly string[]): readonly string[] { return moveChar(chars, this.to, this.from); }
}
