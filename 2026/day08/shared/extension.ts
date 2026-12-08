import { bigintIsqrt } from '../../../shared/core';
import type { BackstepHop, PositionLineage, WordPassSpec } from './types';

export const MAX_PASSWORD_LENGTH = 100_000n;

/** Polymorphic extension rule mapping a generated 1-based index back to its source index. */
export interface ExtensionRule {
  readonly name: string;
  backstep(pos: bigint, seedLength: bigint): BackstepHop;
}

/** Reversed N-character slice starting at 1-based position N appended on step N. */
export class ReverseSliceRule implements ExtensionRule {
  readonly name = 'reverse-slice';

  constructor() {
    Object.freeze(this);
  }

  backstep(pos: bigint, seedLength: bigint): BackstepHop {
    if (pos <= seedLength) {
      throw new RangeError(`Position ${pos} must exceed seed length ${seedLength}`);
    }
    const delta = pos - seedLength;
    const step = (bigintIsqrt(8n * delta - 7n) + 1n) / 2n;
    const bandEnd = seedLength + (step * (step + 1n)) / 2n;
    const bandStart = bandEnd - step + 1n;
    return Object.freeze({
      pos,
      step,
      bandStart,
      bandEnd,
      sourceStart: step,
      sourceEnd: 2n * step - 1n,
      parentPos: bandEnd + step - pos,
    });
  }
}

export const REVERSE_SLICE_RULE: ExtensionRule = new ReverseSliceRule();

/** Traces a 1-based position back through extension steps to its originating seed letter. */
export function tracePositionToSeed(
  seed: string,
  targetPos: bigint,
  rule: ExtensionRule,
): PositionLineage {
  if (seed.length < 2) {
    throw new RangeError(`Seed must have at least 2 characters, got ${seed.length}`);
  }
  if (targetPos < 1n) {
    throw new RangeError(`Target position must be at least 1, got ${targetPos}`);
  }
  const seedLength = BigInt(seed.length);
  const hops: BackstepHop[] = [];
  let cur = targetPos;
  while (cur > seedLength) {
    const hop = rule.backstep(cur, seedLength);
    hops.push(hop);
    cur = hop.parentPos;
  }
  const seedIndex = Number(cur - 1n);
  return Object.freeze({
    targetPos,
    seedIndex,
    char: seed[seedIndex]!,
    hops: Object.freeze(hops),
  });
}

/** Extracts the requested password substring directly via O(log log p) backward tracing. */
export function extractPasswordWindow(spec: WordPassSpec, rule: ExtensionRule): string {
  if (spec.passwordLength > MAX_PASSWORD_LENGTH) {
    throw new RangeError(`Password length ${spec.passwordLength} exceeds maximum ${MAX_PASSWORD_LENGTH}`);
  }
  const count = Number(spec.passwordLength);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    out += tracePositionToSeed(spec.seed, spec.passwordStart + BigInt(i), rule).char;
  }
  return out;
}
