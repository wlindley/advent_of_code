import type { MicrowaveButton, MicrowaveButtonKind } from './types';

const DIGITS_RE = /^\d+$/;
const MULTIPLY_RE = /^\*(\d+)$/;
const DIVIDE_RE = /^\/(\d+)$/;
const REPLACE_RE = /^(\d+)->(\d+)$/;

/** Appends a digit sequence to the display (or replaces 0 with that sequence). */
export class AppendButton implements MicrowaveButton {
  readonly kind: MicrowaveButtonKind = 'append';
  readonly label: string;
  private readonly digitValue: bigint;
  private readonly multiplier: bigint;

  constructor(digits: string) {
    this.label = `[${digits}]`;
    this.digitValue = BigInt(digits);
    this.multiplier = 10n ** BigInt(digits.length);
    Object.freeze(this);
  }

  apply(value: bigint): bigint {
    return value === 0n ? this.digitValue : value * this.multiplier + this.digitValue;
  }
}

/** Multiplies the displayed value by a non-negative integer constant. */
export class MultiplyButton implements MicrowaveButton {
  readonly kind: MicrowaveButtonKind = 'multiply';
  readonly label: string;
  private readonly factor: bigint;

  constructor(digits: string) {
    this.label = `[*${digits}]`;
    this.factor = BigInt(digits);
    Object.freeze(this);
  }

  apply(value: bigint): bigint {
    return value * this.factor;
  }
}

/** Divides the displayed value by a positive integer, rounding down. */
export class DivideButton implements MicrowaveButton {
  readonly kind: MicrowaveButtonKind = 'divide';
  readonly label: string;
  private readonly divisor: bigint;

  constructor(digits: string) {
    const parsed = BigInt(digits);
    if (parsed <= 0n) {
      throw new Error(`Divide button divisor must be positive, got ${digits}`);
    }
    this.label = `[/${digits}]`;
    this.divisor = parsed;
    Object.freeze(this);
  }

  apply(value: bigint): bigint {
    return value / this.divisor;
  }
}

/** Replaces every non-overlapping decimal occurrence of `fromDigits` with `toDigits`. */
export class ReplaceButton implements MicrowaveButton {
  readonly kind: MicrowaveButtonKind = 'replace';
  readonly label: string;
  private readonly fromDigits: string;
  private readonly toDigits: string;

  constructor(fromDigits: string, toDigits: string) {
    this.label = `[${fromDigits}->${toDigits}]`;
    this.fromDigits = fromDigits;
    this.toDigits = toDigits;
    Object.freeze(this);
  }

  apply(value: bigint): bigint {
    return BigInt(value.toString().replaceAll(this.fromDigits, this.toDigits));
  }
}

/** Reinterprets the displayed value's octal digits as a base-10 integer. */
export class OctalButton implements MicrowaveButton {
  readonly kind: MicrowaveButtonKind = 'octal';
  readonly label = '[oct]';

  constructor() {
    Object.freeze(this);
  }

  apply(value: bigint): bigint {
    return BigInt(value.toString(8));
  }
}

/** Removes the rightmost decimal digit of the displayed value (single digits become 0). */
export class BackspaceButton implements MicrowaveButton {
  readonly kind: MicrowaveButtonKind = 'backspace';
  readonly label = '[bksp]';

  constructor() {
    Object.freeze(this);
  }

  apply(value: bigint): bigint {
    return value / 10n;
  }
}

/** Parses one bracketed microwave button token such as `[9]`, `[*7]`, `[1->9]`, `[oct]`, or `[bksp]`. */
export function parseButtonToken(token: string): MicrowaveButton {
  if (!token.startsWith('[') || !token.endsWith(']')) {
    throw new Error(`Microwave button token must be wrapped in brackets: ${token}`);
  }
  const inner = token.slice(1, -1);
  if (inner === 'oct') return new OctalButton();
  if (inner === 'bksp') return new BackspaceButton();
  if (DIGITS_RE.test(inner)) return new AppendButton(inner);

  const mulMatch = MULTIPLY_RE.exec(inner);
  if (mulMatch !== null) return new MultiplyButton(mulMatch[1]!);

  const divMatch = DIVIDE_RE.exec(inner);
  if (divMatch !== null) return new DivideButton(divMatch[1]!);

  const repMatch = REPLACE_RE.exec(inner);
  if (repMatch !== null) return new ReplaceButton(repMatch[1]!, repMatch[2]!);

  throw new Error(`Unknown microwave button syntax: ${token}`);
}

/** Parses whitespace-separated microwave button definitions into a frozen array. */
export function parseMicrowaveButtons(rawInput: string): readonly MicrowaveButton[] {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    throw new Error('Microwave button list cannot be empty');
  }
  return Object.freeze(trimmed.split(/\s+/).map(parseButtonToken));
}
