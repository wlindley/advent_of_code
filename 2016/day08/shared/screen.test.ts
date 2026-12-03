import { describe, expect, it } from 'vitest';
import { CANONICAL_GLYPHS, formatGlyphMask, packGlyphMask } from '../../../shared/core';
import {
  DECODED_CODE_POLICY,
  LIT_PIXEL_COUNT_POLICY,
  TwoFactorDisplaySolver,
} from './screen';
import type { ScreenInstruction } from './types';

function instructionsForGrid(gridRows: readonly string[]): ScreenInstruction[] {
  const out: ScreenInstruction[] = [];
  const width = gridRows[0]!.length;
  for (let x = width - 1; x >= 0; x -= 1) {
    for (let y = gridRows.length - 1; y >= 0; y -= 1) {
      if (gridRows[y]![x] === '#') out.push({ kind: 'rect', width: 1, height: 1 });
      if (y > 0) out.push({ kind: 'rotate-column', column: 0, amount: 1 });
    }
    if (x > 0) {
      for (let y = 0; y < gridRows.length; y += 1) {
        out.push({ kind: 'rotate-row', row: y, amount: 1 });
      }
    }
  }
  return out;
}

const EXAMPLE_7X3 = [
  'rect 3x2',
  'rotate column x=1 by 1',
  'rotate row y=0 by 4',
  'rotate column x=1 by 1',
].join('\n');

describe('TwoFactorDisplaySolver & policies', () => {
  it('validates screen dimensions and exposes mode, width, height', () => {
    expect(() => new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 0, 6)).toThrow(RangeError);
    expect(() => new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 50, 0)).toThrow(RangeError);
    expect(() => new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 5.5, 6)).toThrow(RangeError);
    expect(() => new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 50, 1.2)).toThrow(RangeError);

    const solver = new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 50, 6);
    expect(solver.mode).toBe('lit-count');
    expect(solver.width).toBe(50);
    expect(solver.height).toBe(6);
  });

  it('executes the official 7x3 example and produces exact frozen trace frames', () => {
    const solver = new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 7, 3);
    const instructions = solver.parse(EXAMPLE_7X3);
    expect(solver.solve(instructions)).toBe(6);

    const frames = solver.trace(instructions);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames).toHaveLength(5);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.instruction).toBeNull();
    expect(frames[0]!.litCount).toBe(0);
    expect(frames[0]!.decodedPreview).toBeNull();
    expect(frames[0]!.rows).toEqual(['.......', '.......', '.......']);
    expect(Object.isFrozen(frames[0]!.rows)).toBe(true);

    expect(frames[1]!.rows).toEqual(['###....', '###....', '.......']);
    expect(frames[2]!.rows).toEqual(['#.#....', '###....', '.#.....']);
    expect(frames[3]!.rows).toEqual(['....#.#', '###....', '.#.....']);
    expect(frames[4]!.rows).toEqual(['.#..#.#', '#.#....', '.#.....']);
    expect(frames[4]!.litCount).toBe(6);
  });

  it('handles zero-mod rotations, wrap-around rotations, and bounds errors', () => {
    const solver = new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 4, 3);
    expect(
      solver.solve([
        { kind: 'rect', width: 2, height: 1 },
        { kind: 'rotate-row', row: 0, amount: 4 },
        { kind: 'rotate-column', column: 0, amount: 6 },
      ]),
    ).toBe(2);

    expect(() => solver.solve([{ kind: 'rect', width: 0, height: 1 }])).toThrow(RangeError);
    expect(() => solver.solve([{ kind: 'rect', width: 5, height: 1 }])).toThrow(RangeError);
    expect(() => solver.solve([{ kind: 'rect', width: 1, height: 4 }])).toThrow(RangeError);
    expect(() => solver.solve([{ kind: 'rotate-row', row: 3, amount: 1 }])).toThrow(RangeError);
    expect(() => solver.solve([{ kind: 'rotate-row', row: 0, amount: -1 }])).toThrow(RangeError);
    expect(() => solver.solve([{ kind: 'rotate-column', column: 4, amount: 1 }])).toThrow(RangeError);
    expect(() => solver.solve([{ kind: 'rotate-column', column: 0, amount: -1 }])).toThrow(RangeError);
  });

  it('samples trace frames according to maxSteps and validates maxSteps', () => {
    const solver = new TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 7, 3);
    const instructions = solver.parse(EXAMPLE_7X3);
    const sampled = solver.trace(instructions, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[1]!.step).toBe(4);
    expect(() => solver.trace(instructions, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('decodes canonical 5x6 glyphs, skips blank slots, and renders live decodedPreview', () => {
    const solver = new TwoFactorDisplaySolver(DECODED_CODE_POLICY, 15, 6);
    expect(solver.mode).toBe('decode-code');
    const glyphA = CANONICAL_GLYPHS.find((g) => g.letter === 'A')!;
    const glyphB = CANONICAL_GLYPHS.find((g) => g.letter === 'B')!;
    const abRows = glyphA.rows.map((row, r) => `${row}.....${glyphB.rows[r]!}`);
    expect(solver.solve(instructionsForGrid(abRows))).toBe('AB');

    const aRows = glyphA.rows.map((row) => `${row}..........`);
    const aOps = instructionsForGrid(aRows);
    const frames = solver.trace([...aOps, { kind: 'rect', width: 2, height: 2 }]);
    expect(frames[0]!.decodedPreview).toBe('   ');
    expect(frames[frames.length - 1]!.decodedPreview).toBe('?  ');

    const aOnlyFrames = solver.trace(aOps);
    expect(aOnlyFrames[aOnlyFrames.length - 1]!.decodedPreview).toBe('A  ');
  });

  it('rejects invalid dimensions, blank screens, and unknown glyphs in DECODED_CODE_POLICY', () => {
    const badHeight = new TwoFactorDisplaySolver(DECODED_CODE_POLICY, 10, 5);
    expect(() => badHeight.solve([{ kind: 'rect', width: 1, height: 1 }])).toThrow(/height/i);

    const badWidth = new TwoFactorDisplaySolver(DECODED_CODE_POLICY, 7, 6);
    expect(() => badWidth.solve([{ kind: 'rect', width: 1, height: 1 }])).toThrow(/multiple/i);

    const solver = new TwoFactorDisplaySolver(DECODED_CODE_POLICY, 10, 6);
    expect(() => solver.solve([])).toThrow(/blank/i);

    const unknownMask = packGlyphMask(['##...', '##...', '.....', '.....', '.....', '.....']);
    expect(() => solver.solve([{ kind: 'rect', width: 2, height: 2 }])).toThrow(
      formatGlyphMask(unknownMask),
    );
  });
});
