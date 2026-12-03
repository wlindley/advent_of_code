import { describe, expect, it } from 'vitest';
import {
  AMBIGUOUS_SAMPLES_POLICY,
  ChronalClassificationSolver,
  ClassificationInput,
  OpcodeSample,
  RUN_PROGRAM_POLICY,
  RawInstruction,
  countAmbiguousSamples,
  deduceOpcodeMap,
  executeTestProgram,
  matchingOpcodesForSample,
  parseClassificationInput,
} from './index';

const SINGLE_SAMPLE_INPUT = ['Before: [3, 2, 1, 1]', '9 2 1 2', 'After:  [3, 2, 2, 1]'].join('\n');

// Assign numeric code i -> OPCODE_NAMES[(i + 5) % 16] with multi-pass peeling dependencies.
const FULL_DEDUCTION_INPUT = [
  'Before: [5, 3, 10, 0]', '11 0 1 3', 'After:  [5, 3, 10, 8]', // 11 -> addr
  'Before: [5, 0, 0, 0]', '12 0 100 3', 'After:  [5, 0, 0, 105]', // 12 -> addi
  'Before: [5, 3, 10, 0]', '13 0 1 3', 'After:  [5, 3, 10, 15]', // 13 -> mulr
  'Before: [5, 0, 0, 0]', '14 0 100 3', 'After:  [5, 0, 0, 500]', // 14 -> muli
  'Before: [6, 3, 10, 0]', '15 0 1 3', 'After:  [6, 3, 10, 2]', // 15 -> banr | bani
  'Before: [15, 0, 0, 0]', '0 0 6 3', 'After:  [15, 0, 0, 6]', // 0 -> bani
  'Before: [6, 3, 10, 0]', '1 0 1 3', 'After:  [6, 3, 10, 7]', // 1 -> addi | borr | bori
  'Before: [5, 0, 0, 0]', '2 0 10 3', 'After:  [5, 0, 0, 15]', // 2 -> addi | bori
  'Before: [77, 0, 0, 0]', '3 0 99 3', 'After:  [77, 0, 0, 77]', // 3 -> setr
  'Before: [0, 0, 0, 0]', '4 99 99 3', 'After:  [0, 0, 0, 99]', // 4 -> seti
  'Before: [10, 2, 0, 0]', '5 5 1 3', 'After:  [10, 2, 0, 1]', // 5 -> gtir
  'Before: [10, 2, 0, 0]', '6 0 5 3', 'After:  [10, 2, 0, 1]', // 6 -> gtri
  'Before: [10, 2, 0, 0]', '7 0 1 3', 'After:  [10, 2, 0, 1]', // 7 -> gtri | gtrr
  'Before: [10, 5, 0, 0]', '8 5 1 3', 'After:  [10, 5, 0, 1]', // 8 -> eqir
  'Before: [10, 5, 0, 0]', '9 0 10 3', 'After:  [10, 5, 0, 1]', // 9 -> eqri
  'Before: [10, 10, 0, 0]', '10 0 1 3', 'After:  [10, 10, 0, 1]', // 10 -> gtri | eqrr
  '',
  '',
  '',
  '4 10 0 1', // seti 10 -> R1 = 10
  '4 5 0 2', // seti 5 -> R2 = 5
  '11 1 2 0', // addr R1, R2 -> R0 = 15
  '12 0 7 0', // addi R0, 7 -> R0 = 22
].join('\n');

describe('2018 Day 16 classification & deduction', () => {
  it('classifies the official Part 1 sample as matching addi, mulr, seti', () => {
    const parsed = parseClassificationInput(SINGLE_SAMPLE_INPUT);
    expect(parsed.samples).toHaveLength(1);
    expect(parsed.program).toHaveLength(0);
    expect(Object.isFrozen(parsed)).toBe(true);

    const sample = parsed.samples[0]!;
    expect(matchingOpcodesForSample(sample)).toEqual(['addi', 'mulr', 'seti']);
    expect(countAmbiguousSamples(parsed.samples, 3)).toBe(1);
    expect(countAmbiguousSamples(parsed.samples, 4)).toBe(0);
  });

  it('deduces a full 16-opcode bijection via iterative peeling and executes the program', () => {
    const parsed = parseClassificationInput(FULL_DEDUCTION_INPUT);
    expect(parsed.samples).toHaveLength(16);
    expect(parsed.program).toHaveLength(4);

    const map = deduceOpcodeMap(parsed.samples);
    expect(map).toHaveLength(16);
    expect(new Set(map).size).toBe(16);
    expect(map[4]).toBe('seti');
    expect(map[11]).toBe('addr');

    const finalRegs = executeTestProgram(parsed.program, map);
    expect(finalRegs).toEqual([22, 10, 5, 0]);
    expect(Object.isFrozen(finalRegs)).toBe(true);
  });

  it('runs both Part 1 and Part 2 policies and generates bounded trace frames', () => {
    const part1Solver = new ChronalClassificationSolver(AMBIGUOUS_SAMPLES_POLICY);
    const single = part1Solver.parse(SINGLE_SAMPLE_INPUT);
    expect(part1Solver.mode).toBe('count-ambiguous');
    expect(part1Solver.policyLabel).toBe('Ambiguous Samples (>= 3)');
    expect(part1Solver.solve(single)).toBe(1);

    const p1Frames = part1Solver.trace(single);
    expect(p1Frames).toHaveLength(1);
    expect(p1Frames[0]!.targetAnswer).toBe(1);
    expect(p1Frames[0]!.resolvedCount).toBe(0);

    const full = part1Solver.parse(FULL_DEDUCTION_INPUT);
    const p1Capped = part1Solver.trace(full, { maxSteps: 5 });
    expect(p1Capped).toHaveLength(5);
    expect(p1Capped[4]!.targetAnswer).toBe(1);

    const part2Solver = new ChronalClassificationSolver(RUN_PROGRAM_POLICY);
    expect(part2Solver.mode).toBe('run-program');
    expect(part2Solver.solve(full)).toBe(22);

    const p2Full = part2Solver.trace(full);
    expect(p2Full.length).toBe(36);
    expect(p2Full[p2Full.length - 1]!.resolvedCount).toBe(16);
    expect(p2Full[p2Full.length - 1]!.targetAnswer).toBe(22);

    const p2Capped = part2Solver.trace(full, { maxSteps: 8 });
    expect(p2Capped).toHaveLength(8);
    expect(p2Capped[7]!.targetAnswer).toBe(22);

    const p2One = part2Solver.trace(full, { maxSteps: 1 });
    expect(p2One).toHaveLength(1);
    expect(p2One[0]!.targetAnswer).toBe(22);

    // 16 samples with empty test program finishes on the final deduce step with R0 = 0.
    const noProgram = new ClassificationInput(full.samples, []);
    const p2NoProg = part2Solver.trace(noProgram);
    expect(p2NoProg).toHaveLength(32);
    expect(p2NoProg[31]!.phase).toBe('complete');
    expect(p2NoProg[31]!.targetAnswer).toBe(0);
  });

  it('rejects malformed inputs, invalid instructions, and impossible or ambiguous mappings', () => {
    expect(() => new RawInstruction(-1, 0, 0, 0)).toThrow(RangeError);
    expect(() => new RawInstruction(16, 0, 0, 0)).toThrow(RangeError);
    expect(() => new RawInstruction(0, 1.5, 0, 0)).toThrow(RangeError);
    expect(() => parseClassificationInput('')).toThrow(SyntaxError);
    expect(() => parseClassificationInput('Before: [1, 2, 3, 4]\n0 0 0 0')).toThrow(SyntaxError);
    expect(() => parseClassificationInput('Before: bad\n0 0 0 0\nAfter: [0, 0, 0, 0]')).toThrow(SyntaxError);
    expect(() => parseClassificationInput('Before: [0, 0, 0, 0]\n0 0 0 0\nAfter: bad')).toThrow(SyntaxError);
    expect(() => parseClassificationInput('Before: [0, 0, 0, 0]\nbad\nAfter: [0, 0, 0, 0]')).toThrow(SyntaxError);
    expect(() => parseClassificationInput(`${SINGLE_SAMPLE_INPUT}\n\n0 0 0 0\n${SINGLE_SAMPLE_INPUT}`)).toThrow(
      SyntaxError,
    );

    const impossible = new OpcodeSample([0, 0, 0, 0], new RawInstruction(0, 0, 0, 0), [1, 2, 3, 4]);
    expect(() => deduceOpcodeMap([impossible])).toThrow(RangeError);

    const singleParsed = parseClassificationInput(SINGLE_SAMPLE_INPUT);
    expect(() => deduceOpcodeMap(singleParsed.samples)).toThrow(RangeError);

    // Two distinct codes both forced to the exact same singleton opcode (`seti`) with no conflicting samples.
    const conflictA = new OpcodeSample([0, 0, 0, 0], new RawInstruction(0, 99, 99, 3), [0, 0, 0, 99]);
    const conflictB = new OpcodeSample([0, 0, 0, 0], new RawInstruction(1, 99, 99, 3), [0, 0, 0, 99]);
    expect(() => deduceOpcodeMap([conflictA, conflictB])).toThrow(RangeError);
    expect(new ClassificationInput([], []).samples).toHaveLength(0);
  });
});
