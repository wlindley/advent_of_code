import {
  md5AsciiSingleBlock,
  md5WordsToHex,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseDoorId } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type DoorTraceFrame,
  type HitStatus,
  type PasswordPolicy,
  type PasswordPolicyMode,
  type PolicyDecision,
} from './types';

const HEX_CHARS = '0123456789abcdef';

interface RawHit {
  readonly index: number;
  readonly candidateInput: string;
  readonly hashHex: string;
  readonly position: number;
  readonly char: string;
  readonly status: Exclude<HitStatus, 'init'>;
  readonly slots: readonly (string | null)[];
  readonly filledCount: number;
}

/** Appends decimal ASCII digits of a non-negative integer into `bytes` in-place and returns total length. */
export function writeDecimalAscii(bytes: Uint8Array, prefixLen: number, index: number): number {
  if (index === 0) {
    bytes[prefixLen] = 48;
    return prefixLen + 1;
  }
  let n = index;
  let pos = prefixLen;
  while (n > 0) {
    bytes[pos] = 48 + (n % 10);
    pos += 1;
    n = Math.floor(n / 10);
  }
  for (let lo = prefixLen, hi = pos - 1; lo < hi; lo += 1, hi -= 1) {
    const tmp = bytes[lo]!;
    bytes[lo] = bytes[hi]!;
    bytes[hi] = tmp;
  }
  return pos;
}

export const SEQUENTIAL_PASSWORD_POLICY: PasswordPolicy = Object.freeze({
  mode: 'sequential',
  evaluateHit(sixthNibble: number, _seventhNibble: number, _slots: readonly (string | null)[], filledCount: number): PolicyDecision {
    return Object.freeze({ accepted: true, status: 'accepted', position: filledCount, char: HEX_CHARS[sixthNibble]! });
  },
});

export const POSITIONAL_PASSWORD_POLICY: PasswordPolicy = Object.freeze({
  mode: 'positional',
  evaluateHit(sixthNibble: number, seventhNibble: number, slots: readonly (string | null)[]): PolicyDecision {
    const char = HEX_CHARS[seventhNibble]!;
    if (sixthNibble >= slots.length) {
      return Object.freeze({ accepted: false, status: 'ignored-range', position: sixthNibble, char });
    }
    if (slots[sixthNibble] !== null) {
      return Object.freeze({ accepted: false, status: 'ignored-filled', position: sixthNibble, char });
    }
    return Object.freeze({ accepted: true, status: 'accepted', position: sixthNibble, char });
  },
});

function writeDoorIdBytes(doorId: string, bytes: Uint8Array): number {
  for (let i = 0; i < doorId.length; i += 1) {
    bytes[i] = doorId.charCodeAt(i);
  }
  return doorId.length;
}

function handleMatch(
  doorId: string,
  index: number,
  out: Uint32Array,
  policy: PasswordPolicy,
  slots: (string | null)[],
  filledCount: number,
  hits: RawHit[] | null,
): number {
  const word0 = out[0]!;
  const decision = policy.evaluateHit((word0 >>> 16) & 0x0f, (word0 >>> 28) & 0x0f, slots, filledCount);
  const nextFilled = decision.accepted ? filledCount + 1 : filledCount;
  if (decision.accepted) slots[decision.position] = decision.char;
  if (hits !== null) {
    hits.push({
      index, candidateInput: `${doorId}${index}`, hashHex: md5WordsToHex(out),
      position: decision.position, char: decision.char, status: decision.status,
      slots: Object.freeze(slots.slice()), filledCount: nextFilled,
    });
  }
  return nextFilled;
}

function executeSearch(
  doorId: string,
  policy: PasswordPolicy,
  passwordLength: number,
  startIndex: number,
  hits: RawHit[] | null,
): string {
  const validDoorId = parseDoorId(doorId);
  const bytes = new Uint8Array(64);
  const prefixLen = writeDoorIdBytes(validDoorId, bytes);
  const words = new Uint32Array(16);
  const out = new Uint32Array(4);
  const slots = new Array<string | null>(passwordLength).fill(null);
  let filledCount = 0;
  let index = startIndex;
  while (filledCount < passwordLength) {
    const totalLen = writeDecimalAscii(bytes, prefixLen, index);
    md5AsciiSingleBlock(bytes, totalLen, words, out);
    if ((out[0]! & 0x00f0ffff) === 0) {
      filledCount = handleMatch(validDoorId, index, out, policy, slots, filledCount, hits);
    }
    index += 1;
  }
  return slots.join('');
}

function buildSampledTraceFrames(
  passwordLength: number,
  hits: readonly RawHit[],
  maxSteps: number,
): readonly DoorTraceFrame[] {
  const totalHits = hits.length;
  const sampled = sampleTraceIndices(totalHits + 1, maxSteps);
  const initialSlots = Object.freeze(new Array<string | null>(passwordLength).fill(null));
  const frames: DoorTraceFrame[] = [];
  for (const eventIdx of sampled) {
    if (eventIdx === 0) {
      frames.push(Object.freeze({
        step: 0, totalHits, index: null, candidateInput: null, hashHex: null,
        position: null, char: null, status: 'init', slots: initialSlots, filledCount: 0,
      }));
    } else {
      frames.push(Object.freeze({ step: eventIdx, totalHits, ...hits[eventIdx - 1]! }));
    }
  }
  return Object.freeze(frames);
}

/** Policy-parameterized MD5 Door password solver for AoC 2016 Day 5. */
export class DoorPasswordSolver implements PuzzleSolver<string, string, DoorTraceFrame> {
  private readonly policy: PasswordPolicy;
  private readonly passwordLength: number;
  private readonly startIndex: number;

  constructor(policy: PasswordPolicy, passwordLength: number, startIndex: number) {
    if (!Number.isInteger(passwordLength) || passwordLength < 1 || passwordLength > 16) {
      throw new RangeError(`passwordLength must be an integer in 1..16, got ${passwordLength}`);
    }
    if (!Number.isSafeInteger(startIndex) || startIndex < 0) {
      throw new RangeError(`startIndex must be a non-negative safe integer, got ${startIndex}`);
    }
    this.policy = policy;
    this.passwordLength = passwordLength;
    this.startIndex = startIndex;
  }

  get mode(): PasswordPolicyMode { return this.policy.mode; }
  parse(rawInput: string): string { return parseDoorId(rawInput); }
  solve(doorId: string): string {
    return executeSearch(doorId, this.policy, this.passwordLength, this.startIndex, null);
  }
  trace(doorId: string, options?: TraceOptions): readonly DoorTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const hits: RawHit[] = [];
    executeSearch(doorId, this.policy, this.passwordLength, this.startIndex, hits);
    return buildSampledTraceFrames(this.passwordLength, hits, maxSteps);
  }
}
