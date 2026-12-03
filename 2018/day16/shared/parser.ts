import { ClassificationInput, OpcodeSample, RawInstruction, type RegisterTuple } from './types';

const BEFORE_RE = /^Before:\s*\[\s*(-?\d+),\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)\s*\]$/;
const AFTER_RE = /^After:\s*\[\s*(-?\d+),\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)\s*\]$/;
const INSTRUCTION_RE = /^(-?\d+)\s+(-?\d+)\s+(-?\d+)\s+(-?\d+)$/;

function parseRegisterLine(line: string, pattern: RegExp, label: string, lineNumber: number): RegisterTuple {
  const match = pattern.exec(line);
  if (!match) {
    throw new SyntaxError(`Malformed ${label} line at line ${lineNumber}: "${line}"`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])] as const;
}

function parseRawInstruction(line: string, lineNumber: number): RawInstruction {
  const match = INSTRUCTION_RE.exec(line);
  if (!match) {
    throw new SyntaxError(`Malformed instruction at line ${lineNumber}: "${line}"`);
  }
  return new RawInstruction(Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4]));
}

/** Parses Day 16 sample blocks and optional test program instructions. */
export function parseClassificationInput(raw: string): ClassificationInput {
  const lines = raw.split(/\r?\n/).map((line) => line.trim());
  const samples: OpcodeSample[] = [];
  const program: RawInstruction[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (line.length === 0) continue;
    if (line.startsWith('Before:')) {
      if (program.length > 0) {
        throw new SyntaxError(`Sample block found after test program at line ${i + 1}`);
      }
      if (i + 2 >= lines.length) {
        throw new SyntaxError(`Truncated sample block at line ${i + 1}`);
      }
      const before = parseRegisterLine(line, BEFORE_RE, 'Before', i + 1);
      const instruction = parseRawInstruction(lines[i + 1]!, i + 2);
      const after = parseRegisterLine(lines[i + 2]!, AFTER_RE, 'After', i + 3);
      samples.push(new OpcodeSample(before, instruction, after));
      i += 2;
      continue;
    }
    program.push(parseRawInstruction(line, i + 1));
  }

  if (samples.length === 0) {
    throw new SyntaxError('Input contains no opcode samples');
  }
  return new ClassificationInput(samples, program);
}
