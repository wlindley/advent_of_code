import type { Instruction, Opcode, RegisterInitPolicy, RegisterName } from './types';

export const DEFAULT_MAX_EXEC_STEPS = 1_000_000;

export const ZERO_INIT_POLICY: RegisterInitPolicy = Object.freeze({
  mode: 'zero',
  label: 'Initial a = 0, b = 0',
  initialRegisters: Object.freeze({ a: 0n, b: 0n }),
});

export const ONE_INIT_POLICY: RegisterInitPolicy = Object.freeze({
  mode: 'one',
  label: 'Initial a = 1, b = 0',
  initialRegisters: Object.freeze({ a: 1n, b: 0n }),
});

type LineParser = (rest: string, raw: string, lineNum: number) => Instruction;

function parseRegister(token: string, lineNum: number): RegisterName {
  if (token === 'a' || token === 'b') {
    return token;
  }
  throw new SyntaxError(`Line ${lineNum}: invalid register "${token}" (expected "a" or "b").`);
}

function parseSignedOffset(token: string, lineNum: number): number {
  if (!/^[+-]\d+$/.test(token)) {
    throw new SyntaxError(`Line ${lineNum}: expected signed offset with + or - prefix, got "${token}".`);
  }
  const offset = Number.parseInt(token, 10);
  if (!Number.isSafeInteger(offset)) {
    throw new SyntaxError(`Line ${lineNum}: offset "${token}" is not a safe integer.`);
  }
  return offset;
}

function parseUnary(op: 'hlf' | 'tpl' | 'inc', rest: string, raw: string, lineNum: number): Instruction {
  return Object.freeze({ op, reg: parseRegister(rest, lineNum), raw });
}

function parseJmp(rest: string, raw: string, lineNum: number): Instruction {
  return Object.freeze({ op: 'jmp', offset: parseSignedOffset(rest, lineNum), raw });
}

function parseCondJump(op: 'jie' | 'jio', rest: string, raw: string, lineNum: number): Instruction {
  const commaIdx = rest.indexOf(',');
  if (commaIdx === -1) {
    throw new SyntaxError(`Line ${lineNum}: expected comma between register and offset in "${raw}".`);
  }
  const regToken = rest.slice(0, commaIdx).trim();
  const offsetToken = rest.slice(commaIdx + 1).trim();
  return Object.freeze({
    op,
    reg: parseRegister(regToken, lineNum),
    offset: parseSignedOffset(offsetToken, lineNum),
    raw,
  });
}

const LINE_PARSERS: Record<Opcode, LineParser> = {
  hlf: (rest, raw, lineNum) => parseUnary('hlf', rest, raw, lineNum),
  tpl: (rest, raw, lineNum) => parseUnary('tpl', rest, raw, lineNum),
  inc: (rest, raw, lineNum) => parseUnary('inc', rest, raw, lineNum),
  jmp: parseJmp,
  jie: (rest, raw, lineNum) => parseCondJump('jie', rest, raw, lineNum),
  jio: (rest, raw, lineNum) => parseCondJump('jio', rest, raw, lineNum),
};

function parseInstruction(rawLine: string, lineNum: number): Instruction {
  const spaceIdx = rawLine.search(/\s/);
  if (spaceIdx === -1) {
    throw new SyntaxError(`Line ${lineNum}: missing operand in "${rawLine}".`);
  }
  const op = rawLine.slice(0, spaceIdx);
  if (!Object.hasOwn(LINE_PARSERS, op)) {
    throw new SyntaxError(`Line ${lineNum}: unknown opcode "${op}".`);
  }
  const rest = rawLine.slice(spaceIdx).trim();
  return LINE_PARSERS[op as Opcode](rest, rawLine, lineNum);
}

/** Parses an AoC 2015 Day 23 assembly program into frozen instruction objects. */
export function parseProgram(raw: string): readonly Instruction[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new SyntaxError('Program must contain at least one instruction.');
  }
  return Object.freeze(lines.map((line, index) => parseInstruction(line, index + 1)));
}
