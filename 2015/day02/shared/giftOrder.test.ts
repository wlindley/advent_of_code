import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_TRACE_STEPS,
  GiftBox,
  GiftOrderSolver,
  RIBBON_LENGTH_POLICY,
  WRAPPING_PAPER_POLICY,
  parseGiftBoxes,
} from './index';

describe('GiftBox', () => {
  it('computes paper and ribbon geometry via getters and freezes itself', () => {
    const a = new GiftBox(2, 3, 4);
    expect(Object.isFrozen(a)).toBe(true);
    expect(a.surfaceArea).toBe(52);
    expect(a.smallestSideArea).toBe(6);
    expect(a.wrappingPaperArea).toBe(58);
    expect(a.smallestPerimeter).toBe(10);
    expect(a.volume).toBe(24);
    expect(a.ribbonLength).toBe(34);

    const b = new GiftBox(1, 1, 10);
    expect(b.surfaceArea).toBe(42);
    expect(b.smallestSideArea).toBe(1);
    expect(b.wrappingPaperArea).toBe(43);
    expect(b.smallestPerimeter).toBe(4);
    expect(b.volume).toBe(10);
    expect(b.ribbonLength).toBe(14);
  });

  it('rejects non-positive, non-integer, or unsafe dimensions', () => {
    for (const bad of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => new GiftBox(bad, 2, 3)).toThrow(RangeError);
      expect(() => new GiftBox(2, bad, 3)).toThrow(RangeError);
      expect(() => new GiftBox(2, 3, bad)).toThrow(RangeError);
    }
  });
});

describe('WRAPPING_PAPER_POLICY', () => {
  it.each([
    ['2x3x4', '58'],
    ['1x1x10', '43'],
    ['2x3x4\n1x1x10', '101'],
  ])('solves %s -> %s sq ft', (raw, expected) => {
    const solver = new GiftOrderSolver(WRAPPING_PAPER_POLICY);
    expect(solver.mode).toBe('paper');
    expect(solver.policyLabel).toBe('Wrapping Paper');
    expect(solver.unit).toBe('sq ft');
    expect(solver.solve(solver.parse(raw))).toBe(expected);
  });
});

describe('RIBBON_LENGTH_POLICY', () => {
  it.each([
    ['2x3x4', '34'],
    ['1x1x10', '14'],
    ['2x3x4\n1x1x10', '48'],
  ])('solves %s -> %s ft', (raw, expected) => {
    const solver = new GiftOrderSolver(RIBBON_LENGTH_POLICY);
    expect(solver.mode).toBe('ribbon');
    expect(solver.policyLabel).toBe('Ribbon Length');
    expect(solver.unit).toBe('ft');
    expect(solver.solve(solver.parse(raw))).toBe(expected);
  });
});

describe('GiftOrderSolver.trace', () => {
  it('emits frozen per-box frames with base, extra, and cumulative totals', () => {
    const paperSolver = new GiftOrderSolver(WRAPPING_PAPER_POLICY);
    const input = parseGiftBoxes('2x3x4\n1x1x10');
    const paperFrames = paperSolver.trace(input);
    expect(paperFrames).toHaveLength(2);
    expect(Object.isFrozen(paperFrames)).toBe(true);
    expect(Object.isFrozen(paperFrames[0])).toBe(true);
    expect(paperFrames[0]).toEqual({
      stepIndex: 0,
      boxIndex: 0,
      totalBoxes: 2,
      box: new GiftBox(2, 3, 4),
      baseAmount: 52,
      extraAmount: 6,
      boxTotal: 58,
      cumulativeTotal: 58,
    });
    expect(paperFrames[1]).toEqual({
      stepIndex: 1,
      boxIndex: 1,
      totalBoxes: 2,
      box: new GiftBox(1, 1, 10),
      baseAmount: 42,
      extraAmount: 1,
      boxTotal: 43,
      cumulativeTotal: 101,
    });

    const ribbonSolver = new GiftOrderSolver(RIBBON_LENGTH_POLICY);
    const ribbonFrames = ribbonSolver.trace(input, {});
    expect(ribbonFrames[0]!.baseAmount).toBe(10);
    expect(ribbonFrames[0]!.extraAmount).toBe(24);
    expect(ribbonFrames[1]!.cumulativeTotal).toBe(48);
  });

  it('caps frames via maxSteps while preserving final cumulativeTotal', () => {
    const solver = new GiftOrderSolver(WRAPPING_PAPER_POLICY);
    const longRaw = Array.from({ length: 300 }, () => '2x3x4').join('\n');
    const parsed = solver.parse(longRaw);

    const defaultFrames = solver.trace(parsed);
    expect(defaultFrames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultFrames[0]!.boxIndex).toBe(0);
    expect(defaultFrames[defaultFrames.length - 1]!.boxIndex).toBe(299);
    expect(defaultFrames[defaultFrames.length - 1]!.cumulativeTotal).toBe(300 * 58);

    const smallFrames = solver.trace(parsed, { maxSteps: 5 });
    expect(smallFrames).toHaveLength(5);
    expect(smallFrames.map((f) => f.stepIndex)).toEqual([0, 1, 2, 3, 4]);
    expect(smallFrames[4]!.cumulativeTotal).toBe(300 * 58);
  });

  it('rejects invalid maxSteps values', () => {
    const solver = new GiftOrderSolver(WRAPPING_PAPER_POLICY);
    const parsed = solver.parse('2x3x4');
    for (const bad of [0, -1, 1.5, Number.NaN]) {
      expect(() => solver.trace(parsed, { maxSteps: bad })).toThrow(RangeError);
    }
  });
});
