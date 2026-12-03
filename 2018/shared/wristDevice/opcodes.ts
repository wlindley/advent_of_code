/** Canonical mnemonic list for the 16-opcode 2018 wrist device VM. */
export const OPCODE_NAMES = [
  'addr',
  'addi',
  'mulr',
  'muli',
  'banr',
  'bani',
  'borr',
  'bori',
  'setr',
  'seti',
  'gtir',
  'gtri',
  'gtrr',
  'eqir',
  'eqri',
  'eqrr',
] as const;

export type OpcodeName = (typeof OPCODE_NAMES)[number];

export interface OpcodeSpec {
  readonly readsRegA: boolean;
  readonly readsRegB: boolean;
  readonly evalOp: (aVal: number, bVal: number) => number;
}

const OPCODE_NAME_SET: ReadonlySet<string> = new Set(OPCODE_NAMES);

const opAdd = (x: number, y: number): number => x + y;
const opMul = (x: number, y: number): number => x * y;
// Keep bitwise outputs unsigned 32-bit integers to avoid signed negative JS numbers.
const opBan = (x: number, y: number): number => (x & y) >>> 0;
const opBor = (x: number, y: number): number => (x | y) >>> 0;
const opSet = (x: number): number => x;
const opGt = (x: number, y: number): number => (x > y ? 1 : 0);
const opEq = (x: number, y: number): number => (x === y ? 1 : 0);

/** Operand-mode metadata and pure operation semantics for each opcode mnemonic. */
export const OPCODE_SPECS: Readonly<Record<OpcodeName, OpcodeSpec>> = Object.freeze({
  addr: Object.freeze({ readsRegA: true, readsRegB: true, evalOp: opAdd }),
  addi: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opAdd }),
  mulr: Object.freeze({ readsRegA: true, readsRegB: true, evalOp: opMul }),
  muli: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opMul }),
  banr: Object.freeze({ readsRegA: true, readsRegB: true, evalOp: opBan }),
  bani: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opBan }),
  borr: Object.freeze({ readsRegA: true, readsRegB: true, evalOp: opBor }),
  bori: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opBor }),
  setr: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opSet }),
  seti: Object.freeze({ readsRegA: false, readsRegB: false, evalOp: opSet }),
  gtir: Object.freeze({ readsRegA: false, readsRegB: true, evalOp: opGt }),
  gtri: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opGt }),
  gtrr: Object.freeze({ readsRegA: true, readsRegB: true, evalOp: opGt }),
  eqir: Object.freeze({ readsRegA: false, readsRegB: true, evalOp: opEq }),
  eqri: Object.freeze({ readsRegA: true, readsRegB: false, evalOp: opEq }),
  eqrr: Object.freeze({ readsRegA: true, readsRegB: true, evalOp: opEq }),
});

/** Type guard verifying whether a string is one of the 16 wrist-device opcodes. */
export function isOpcodeName(value: string): value is OpcodeName {
  return OPCODE_NAME_SET.has(value);
}

function isValidRegisterIndex(index: number, registerCount: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < registerCount;
}

function hasValidRegisters(spec: OpcodeSpec, a: number, b: number, c: number, registerCount: number): boolean {
  if (!isValidRegisterIndex(c, registerCount)) return false;
  if (spec.readsRegA && !isValidRegisterIndex(a, registerCount)) return false;
  if (spec.readsRegB && !isValidRegisterIndex(b, registerCount)) return false;
  return true;
}

function applyResolved(spec: OpcodeSpec, a: number, b: number, c: number, regs: number[]): void {
  const lhs = spec.readsRegA ? regs[a]! : a;
  const rhs = spec.readsRegB ? regs[b]! : b;
  regs[c] = spec.evalOp(lhs, rhs);
}

/**
 * Purely executes an instruction against a register snapshot.
 * Returns a new frozen register array, or `null` if any register operand is out of bounds.
 */
export function tryExecuteInstruction(
  op: OpcodeName,
  a: number,
  b: number,
  c: number,
  regs: readonly number[],
): readonly number[] | null {
  const spec = OPCODE_SPECS[op];
  if (!hasValidRegisters(spec, a, b, c, regs.length)) return null;
  const next = regs.slice();
  applyResolved(spec, a, b, c, next);
  return Object.freeze(next);
}

/** Mutates `regs[c]` in place for a tight simulation loop, throwing `RangeError` if any register operand is OOB. */
export function applyInstructionInPlace(op: OpcodeName, a: number, b: number, c: number, regs: number[]): void {
  const spec = OPCODE_SPECS[op];
  if (!hasValidRegisters(spec, a, b, c, regs.length)) {
    throw new RangeError(`Register operand out of bounds for ${op} (${a}, ${b}, ${c}) on ${regs.length} registers`);
  }
  applyResolved(spec, a, b, c, regs);
}
