import type { AluInstruction, BinaryOpcode, Register } from './alu';
import type { AluProgram } from './parser';

export const MONAD_BLOCK_LENGTH = 18;
export const MONAD_DIGIT_COUNT = 14;
export type MonadBlockKind = 'push' | 'pop';

export const FIXED_BLOCK_TEMPLATE: readonly (readonly [number, string])[] = Object.freeze([
  [0, 'inp w'], [1, 'mul x 0'], [2, 'add x z'], [3, 'mod x 26'],
  [6, 'eql x w'], [7, 'eql x 0'], [8, 'mul y 0'], [9, 'add y 25'],
  [10, 'mul y x'], [11, 'add y 1'], [12, 'mul z y'], [13, 'mul y 0'],
  [14, 'add y w'], [16, 'mul y x'], [17, 'add z y'],
]);

/** Immutable parameter summary of one 18-instruction MONAD digit block. */
export class MonadBlock {
  readonly index: number;
  readonly divZ: 1 | 26;
  readonly addX: number;
  readonly addY: number;

  constructor(index: number, divZ: 1 | 26, addX: number, addY: number) {
    this.index = index;
    this.divZ = divZ;
    this.addX = addX;
    this.addY = addY;
    Object.freeze(this);
  }

  get kind(): MonadBlockKind {
    return this.divZ === 1 ? 'push' : 'pop';
  }
}

/** Paired LIFO base-26 stack constraint linking a PUSH digit to its matching POP digit. */
export class DigitConstraint {
  readonly pushIndex: number;
  readonly popIndex: number;
  readonly pushAddY: number;
  readonly popAddX: number;

  constructor(pushIndex: number, popIndex: number, pushAddY: number, popAddX: number) {
    this.pushIndex = pushIndex;
    this.popIndex = popIndex;
    this.pushAddY = pushAddY;
    this.popAddX = popAddX;
    Object.freeze(this);
  }

  get delta(): number {
    return this.pushAddY + this.popAddX;
  }
}

/** Validated structural decomposition of a 14-digit MONAD ALU program. */
export class MonadStructure {
  readonly blocks: readonly MonadBlock[];
  readonly constraints: readonly DigitConstraint[];

  constructor(blocks: readonly MonadBlock[], constraints: readonly DigitConstraint[]) {
    this.blocks = Object.freeze([...blocks]);
    this.constraints = Object.freeze([...constraints]);
    Object.freeze(this);
  }

  get digitCount(): number {
    return this.blocks.length;
  }
}

/** Formats a parsed ALU instruction back to canonical single-space assembly. */
export function formatInstruction(inst: AluInstruction): string {
  if (inst.opcode === 'inp') return `inp ${inst.target}`;
  const rhs = inst.operand.kind === 'register' ? inst.operand.register : String(inst.operand.value);
  return `${inst.opcode} ${inst.target} ${rhs}`;
}

function validateFixedSlots(
  instructions: readonly AluInstruction[],
  base: number,
  blockIdx: number,
): void {
  for (const [offset, expected] of FIXED_BLOCK_TEMPLATE) {
    const actual = formatInstruction(instructions[base + offset]!);
    if (actual !== expected) {
      throw new Error(
        `MONAD mismatch in block ${blockIdx} slot ${offset}: expected "${expected}", got "${actual}"`,
      );
    }
  }
}

function extractLiteralParam(
  inst: AluInstruction,
  opcode: BinaryOpcode,
  target: Register,
  blockIdx: number,
  offset: number,
): number {
  if (inst.opcode !== opcode || inst.target !== target || inst.operand.kind !== 'literal') {
    throw new Error(
      `MONAD block ${blockIdx} slot ${offset} must be "${opcode} ${target} <int>", got "${formatInstruction(inst)}"`,
    );
  }
  return inst.operand.value;
}

function parseMonadBlock(instructions: readonly AluInstruction[], blockIdx: number): MonadBlock {
  const base = blockIdx * MONAD_BLOCK_LENGTH;
  validateFixedSlots(instructions, base, blockIdx);
  const divZ = extractLiteralParam(instructions[base + 4]!, 'div', 'z', blockIdx, 4);
  if (divZ !== 1 && divZ !== 26) {
    throw new Error(`MONAD block ${blockIdx} divZ must be 1 or 26, got ${divZ}`);
  }
  const addX = extractLiteralParam(instructions[base + 5]!, 'add', 'x', blockIdx, 5);
  const addY = extractLiteralParam(instructions[base + 15]!, 'add', 'y', blockIdx, 15);
  if (addY < 0 || addY > 16) {
    throw new Error(`MONAD block ${blockIdx} addY must be in [0, 16], got ${addY}`);
  }
  if (divZ === 1 && addX < 10) {
    throw new Error(`MONAD push block ${blockIdx} must have addX >= 10, got ${addX}`);
  }
  return new MonadBlock(blockIdx, divZ, addX, addY);
}

function compareConstraintByPush(a: DigitConstraint, b: DigitConstraint): number {
  return a.pushIndex - b.pushIndex;
}

function pairMonadBlocks(blocks: readonly MonadBlock[]): readonly DigitConstraint[] {
  const stack: MonadBlock[] = [];
  const constraints: DigitConstraint[] = [];
  for (const block of blocks) {
    if (block.kind === 'push') {
      stack.push(block);
    } else {
      const pushed = stack.pop();
      if (pushed === undefined) {
        throw new Error(`MONAD stack underflow at POP block ${block.index}`);
      }
      const constraint = new DigitConstraint(pushed.index, block.index, pushed.addY, block.addX);
      if (constraint.delta < -8 || constraint.delta > 8) {
        throw new Error(
          `MONAD constraint (${pushed.index}, ${block.index}) has unsolvable delta ${constraint.delta}`,
        );
      }
      constraints.push(constraint);
    }
  }
  if (stack.length !== 0) {
    throw new Error(`MONAD has ${stack.length} unclosed PUSH block(s)`);
  }
  constraints.sort(compareConstraintByPush);
  return Object.freeze(constraints);
}

/** Validates and decomposes a 252-instruction MONAD program into 14 blocks and 7 constraints. */
export function analyzeMonad(program: AluProgram): MonadStructure {
  const expectedLength = MONAD_BLOCK_LENGTH * MONAD_DIGIT_COUNT;
  if (program.length !== expectedLength) {
    throw new Error(`Expected ${expectedLength} MONAD instructions, got ${program.length}`);
  }
  const blocks: MonadBlock[] = [];
  for (let b = 0; b < MONAD_DIGIT_COUNT; b += 1) {
    blocks.push(parseMonadBlock(program.instructions, b));
  }
  return new MonadStructure(blocks, pairMonadBlocks(blocks));
}
