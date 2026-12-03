import { popcount32 } from '../../../shared/core';
import {
  OPCODE_NAMES,
  applyInstructionInPlace,
  tryExecuteInstruction,
  type OpcodeName,
} from '../../shared/wristDevice';
import {
  OPCODE_COUNT,
  type OpcodeSample,
  type RawInstruction,
  type RegisterTuple,
} from './types';

export const ALL_OPCODES_MASK = (1 << OPCODE_COUNT) - 1;

function registersEqual(a: readonly number[], b: RegisterTuple): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
}

/** Computes a 16-bit mask of all `OPCODE_NAMES` indices whose behavior matches `sample`. */
export function matchingMaskForSample(sample: OpcodeSample): number {
  const { a, b, c } = sample.instruction;
  let mask = 0;
  for (let idx = 0; idx < OPCODE_COUNT; idx += 1) {
    const out = tryExecuteInstruction(OPCODE_NAMES[idx]!, a, b, c, sample.before);
    if (out !== null && registersEqual(out, sample.after)) {
      mask |= 1 << idx;
    }
  }
  return mask;
}

/** Returns all opcode mnemonics whose behavior matches a single observed sample. */
export function matchingOpcodesForSample(sample: OpcodeSample): readonly OpcodeName[] {
  const mask = matchingMaskForSample(sample);
  const matches: OpcodeName[] = [];
  for (let idx = 0; idx < OPCODE_COUNT; idx += 1) {
    if ((mask & (1 << idx)) !== 0) {
      matches.push(OPCODE_NAMES[idx]!);
    }
  }
  return Object.freeze(matches);
}

/** Counts how many samples behave like at least `minMatches` distinct opcodes. */
export function countAmbiguousSamples(samples: readonly OpcodeSample[], minMatches: number): number {
  let count = 0;
  for (const sample of samples) {
    if (popcount32(matchingMaskForSample(sample)) >= minMatches) {
      count += 1;
    }
  }
  return count;
}

/** Intersects candidate bitmasks across all samples to narrow each numeric code `0..15`. */
export function buildCandidateMasks(samples: readonly OpcodeSample[]): number[] {
  const candidates = new Array<number>(OPCODE_COUNT).fill(ALL_OPCODES_MASK);
  for (const sample of samples) {
    const code = sample.instruction.code;
    candidates[code] = candidates[code]! & matchingMaskForSample(sample);
    if (candidates[code] === 0) {
      throw new RangeError(`Opcode ${code} has no valid matching mnemonics`);
    }
  }
  return candidates;
}

/** Peels one uniquely determined `(code, opcodeName)` pair from `candidates` and clears its bit elsewhere. */
export function peelNextOpcode(
  candidates: number[],
  resolved: Array<OpcodeName | null>,
): { readonly code: number; readonly op: OpcodeName; readonly bitMask: number } {
  for (let code = 0; code < OPCODE_COUNT; code += 1) {
    const mask = candidates[code]!;
    if (resolved[code] !== null || popcount32(mask) !== 1) continue;
    const opIdx = 31 - Math.clz32(mask);
    const op = OPCODE_NAMES[opIdx]!;
    resolved[code] = op;
    for (let other = 0; other < OPCODE_COUNT; other += 1) {
      if (other === code) continue;
      candidates[other] = candidates[other]! & ~mask;
      if (candidates[other] === 0) {
        throw new RangeError(`Opcode ${other} lost all candidates after assigning ${code} -> ${op}`);
      }
    }
    return { code, op, bitMask: mask };
  }
  throw new RangeError('Opcode mapping is ambiguous across the provided samples');
}

/** Deduces the unique 16-opcode bijection mapping numeric code `0..15` to `OpcodeName`. */
export function deduceOpcodeMap(samples: readonly OpcodeSample[]): readonly OpcodeName[] {
  const candidates = buildCandidateMasks(samples);
  const resolved = new Array<OpcodeName | null>(OPCODE_COUNT).fill(null);
  for (let step = 0; step < OPCODE_COUNT; step += 1) {
    peelNextOpcode(candidates, resolved);
  }
  return Object.freeze(resolved as OpcodeName[]);
}

/** Executes a numeric test program from zeroed 4-register state using a deduced opcode map. */
export function executeTestProgram(
  program: readonly RawInstruction[],
  opcodeMap: readonly OpcodeName[],
): RegisterTuple {
  const regs = [0, 0, 0, 0];
  for (const inst of program) {
    applyInstructionInPlace(opcodeMap[inst.code]!, inst.a, inst.b, inst.c, regs);
  }
  return Object.freeze([regs[0]!, regs[1]!, regs[2]!, regs[3]!] as const);
}
