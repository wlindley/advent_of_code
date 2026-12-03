import { type AluState, runAluProgram } from './alu';
import { analyzeMonad, type MonadStructure } from './monad';
import type { AluProgram } from './parser';
import type { ModelNumberPolicy } from './policy';

/** Verified 14-digit MONAD solution with dynamically computed model string and validity. */
export class MonadSolution {
  readonly structure: MonadStructure;
  readonly digits: readonly number[];
  readonly finalState: AluState;

  constructor(structure: MonadStructure, digits: readonly number[], finalState: AluState) {
    this.structure = structure;
    this.digits = Object.freeze([...digits]);
    this.finalState = finalState;
    Object.freeze(this);
  }

  get modelNumber(): string {
    return this.digits.join('');
  }

  get isValid(): boolean {
    return this.finalState.z === 0;
  }
}

function validateModelDigit(digit: number, index: number): number {
  if (!Number.isInteger(digit) || digit < 1 || digit > 9) {
    throw new RangeError(`Model digit at index ${index} must be an integer in [1, 9], got ${digit}`);
  }
  return digit;
}

/** Solves `program` under `policy` and verifies the resulting 14 digits via real ALU execution. */
export function solveMonadModel(program: AluProgram, policy: ModelNumberPolicy): MonadSolution {
  const structure = analyzeMonad(program);
  const digits = new Array<number>(structure.digitCount);
  for (const constraint of structure.constraints) {
    const pair = policy.choosePair(constraint.delta);
    digits[constraint.pushIndex] = validateModelDigit(pair.pushDigit, constraint.pushIndex);
    digits[constraint.popIndex] = validateModelDigit(pair.popDigit, constraint.popIndex);
  }
  const finalState = runAluProgram(program.instructions, digits);
  if (finalState.z !== 0) {
    throw new Error(`Policy "${policy.id}" produced digits yielding z=${finalState.z} instead of 0`);
  }
  return new MonadSolution(structure, digits, finalState);
}
