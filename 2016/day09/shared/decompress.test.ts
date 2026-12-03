import { describe, expect, it } from 'vitest';
import {
  DecompressionSolver,
  measureDecompressedLength,
  V1_FLAT_POLICY,
  V2_RECURSIVE_POLICY,
} from './decompress';

describe('2016 Day 9 decompression policies and solver', () => {
  const v1Solver = new DecompressionSolver(V1_FLAT_POLICY);
  const v2Solver = new DecompressionSolver(V2_RECURSIVE_POLICY);

  it('exposes policy mode and verifies all official V1 flat examples', () => {
    expect(v1Solver.mode).toBe('v1');
    const cases: ReadonlyArray<readonly [string, bigint]> = [
      ['ADVENT', 6n],
      ['A(1x5)BC', 7n],
      ['(3x3)XYZ', 9n],
      ['A(2x2)BCD(2x2)EFG', 11n],
      ['(6x1)(1x3)A', 6n],
      ['X(8x2)(3x3)ABCY', 18n],
    ];
    for (const [raw, expected] of cases) {
      expect(v1Solver.solve(v1Solver.parse(raw))).toBe(expected);
    }
  });

  it('exposes policy mode and verifies all official V2 recursive examples', () => {
    expect(v2Solver.mode).toBe('v2');
    const cases: ReadonlyArray<readonly [string, bigint]> = [
      ['(3x3)XYZ', 9n],
      ['X(8x2)(3x3)ABCY', 20n],
      ['(27x12)(20x12)(13x14)(7x10)(1x12)A', 241920n],
      ['(25x3)(3x3)ABC(2x3)XY(5x2)PQRSTX(18x9)(3x2)TWO(5x7)SEVEN', 445n],
    ];
    for (const [raw, expected] of cases) {
      expect(v2Solver.solve(v2Solver.parse(raw))).toBe(expected);
    }
  });

  it('treats V1 marker payloads as raw bytes while V2 validates nested markers within range', () => {
    expect(v1Solver.solve('(4x2)(1x2')).toBe(8n);
    expect(() => v2Solver.solve('(4x2)(1x2')).toThrow(/Unclosed marker/);
    expect(() => v2Solver.solve('(5x1)(4x2)A')).toThrow(/exceeds remaining range/);
  });

  it('measures exact sub-ranges and returns 0n for empty ranges', () => {
    expect(measureDecompressedLength('AB(3x2)XYZ', 0, 2, V1_FLAT_POLICY)).toBe(2n);
    expect(measureDecompressedLength('ABC', 2, 2, V1_FLAT_POLICY)).toBe(0n);
  });

  it('traces top-level literals and markers in both v1 and v2 with frozen frames', () => {
    const v1Frames = v1Solver.trace('X(8x2)(3x3)ABCY');
    expect(Object.isFrozen(v1Frames)).toBe(true);
    expect(v1Frames).toHaveLength(3);
    expect(v1Frames[0]).toEqual({
      step: 1,
      totalEvents: 3,
      kind: 'literal',
      startIndex: 0,
      endIndex: 1,
      token: 'X',
      payloadPreview: '',
      spanLength: 1,
      repeatCount: 1,
      innerLength: 1n,
      contribution: 1n,
      lengthSoFar: 1n,
    });
    expect(Object.isFrozen(v1Frames[0])).toBe(true);
    expect(v1Frames[1]).toEqual({
      step: 2,
      totalEvents: 3,
      kind: 'marker',
      startIndex: 1,
      endIndex: 14,
      token: '(8x2)',
      payloadPreview: '(3x3)ABC',
      spanLength: 8,
      repeatCount: 2,
      innerLength: 8n,
      contribution: 16n,
      lengthSoFar: 17n,
    });
    expect(v1Frames[2]!.lengthSoFar).toBe(18n);

    const v2Frames = v2Solver.trace('X(8x2)(3x3)ABCY');
    expect(v2Frames[1]!.innerLength).toBe(9n);
    expect(v2Frames[1]!.contribution).toBe(18n);
    expect(v2Frames[2]!.lengthSoFar).toBe(20n);
  });

  it('truncates long marker payload previews and respects maxSteps sampling', () => {
    const longPayload = 'A'.repeat(45);
    const stream = `(45x2)${longPayload}B`;
    const full = v1Solver.trace(stream);
    expect(full).toHaveLength(2);
    expect(full[0]!.payloadPreview).toBe(`${'A'.repeat(39)}…`);

    const sampled = v1Solver.trace('A(1x2)XB(1x3)YC(1x4)ZD', { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled[0]!.step).toBe(1);
    expect(sampled[2]!.step).toBe(7);
    expect(() => v1Solver.trace('ABC', { maxSteps: 0 })).toThrow(RangeError);
  });
});
