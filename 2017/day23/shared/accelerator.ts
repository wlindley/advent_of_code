import type { CompositeLoopPattern, CoprocessorInstruction, RegisterName } from './types';

const COMPOSITE_LOOP_LENGTH = 16;

/** Finds the smallest prime factor of `n >= 2n`, returning `null` when `n` is prime. */
export function findSmallestFactor(n: bigint): bigint | null {
  if (n < 2n) {
    throw new RangeError(`Factor check requires n >= 2n, got ${n}`);
  }
  if (n === 2n) return null;
  if (n % 2n === 0n) return 2n;
  for (let k = 3n; k * k <= n; k += 2n) {
    if (n % k === 0n) return k;
  }
  return null;
}

/** Builds the canonical 16-instruction composite-check loop strings for 5 registers. */
export function buildCompositeLoopTemplate(
  f: RegisterName,
  d: RegisterName,
  e: RegisterName,
  g: RegisterName,
  b: RegisterName,
): readonly string[] {
  return [
    `set ${f} 1`,
    `set ${d} 2`,
    `set ${e} 2`,
    `set ${g} ${d}`,
    `mul ${g} ${e}`,
    `sub ${g} ${b}`,
    `jnz ${g} 2`,
    `set ${f} 0`,
    `sub ${e} -1`,
    `set ${g} ${e}`,
    `sub ${g} ${b}`,
    `jnz ${g} -8`,
    `sub ${d} -1`,
    `set ${g} ${d}`,
    `sub ${g} ${b}`,
    `jnz ${g} -13`,
  ];
}

function readArithReg(instr: CoprocessorInstruction): RegisterName | null {
  return instr.op === 'jnz' ? null : instr.reg;
}

function readRhsReg(instr: CoprocessorInstruction): RegisterName | null {
  if (instr.op === 'jnz' || instr.rhs.kind !== 'reg') return null;
  return instr.rhs.name;
}

function matchLoopAt(
  instructions: readonly CoprocessorInstruction[],
  formattedLines: readonly string[],
  start: number,
): CompositeLoopPattern | null {
  const candidates = [
    readArithReg(instructions[start]!),
    readArithReg(instructions[start + 1]!),
    readArithReg(instructions[start + 2]!),
    readArithReg(instructions[start + 3]!),
    readRhsReg(instructions[start + 5]!),
  ].filter((reg): reg is RegisterName => reg !== null);
  if (candidates.length !== 5 || new Set(candidates).size !== 5) return null;

  const [f, d, e, g, b] = candidates as [RegisterName, RegisterName, RegisterName, RegisterName, RegisterName];
  const expected = buildCompositeLoopTemplate(f, d, e, g, b);
  const matches = expected.every((line, offset) => formattedLines[start + offset] === line);
  if (!matches) return null;

  return Object.freeze({
    startIp: start,
    exitIp: start + COMPOSITE_LOOP_LENGTH,
    flagReg: f,
    outerReg: d,
    innerReg: e,
    scratchReg: g,
    targetReg: b,
  });
}

/** Detects the canonical O(b^2) trial-division loop in a Coprocessor program. */
export function detectCompositeLoop(
  instructions: readonly CoprocessorInstruction[],
  formattedLines: readonly string[],
): CompositeLoopPattern | null {
  for (let start = 0; start <= instructions.length - COMPOSITE_LOOP_LENGTH; start += 1) {
    const matched = matchLoopAt(instructions, formattedLines, start);
    if (matched !== null) return matched;
  }
  return null;
}
