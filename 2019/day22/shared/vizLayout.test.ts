import { describe, expect, it } from 'vitest';
import { AffineMap } from './affine';
import { ForwardPositionPolicy, InverseCardPolicy } from './policy';
import type { ShuffleTraceFrame } from './solver';
import { buildLocalDeckWindow, buildRingLayout, deckPositionToAngle } from './vizLayout';

describe('shuffle visualization layout', () => {
  it('converts BigInt deck positions to ring angles and validates bounds', () => {
    expect(deckPositionToAngle(0n, 10n)).toBeCloseTo(-Math.PI / 2, 6);
    expect(deckPositionToAngle(5n, 10n)).toBeCloseTo(Math.PI / 2, 6);
    expect(deckPositionToAngle(59_657_858_757_023n, 119_315_717_514_047n)).toBeCloseTo(Math.PI / 2, 4);

    expect(() => deckPositionToAngle(0n, 1n)).toThrow(RangeError);
    expect(() => deckPositionToAngle(-1n, 10n)).toThrow(RangeError);
    expect(() => deckPositionToAngle(10n, 10n)).toThrow(RangeError);
  });

  it('builds local deck windows for small clamped decks and large wrapped decks', () => {
    const smallPolicy = new ForwardPositionPolicy(5n, 1n, 2n);
    const smallMap = new AffineMap(2n, 1n, 5n); // card 2 -> slot 0
    const smallWindow = buildLocalDeckWindow(smallMap, smallPolicy, 4);
    expect(smallWindow.map((s) => s.position)).toEqual([0n, 1n, 2n, 3n, 4n]);
    expect(smallWindow[0]?.isTargetSlot).toBe(true);
    expect(smallWindow[0]?.isTrackedCard).toBe(true);
    expect(smallWindow[0]?.cardId).toBe(2n);
    expect(smallWindow[1]?.isTargetSlot).toBe(false);
    expect(smallWindow[1]?.isTrackedCard).toBe(false);

    const largePolicy = new InverseCardPolicy(101n, 7n, 0n);
    const largeMap = new AffineMap(3n, 4n, 101n);
    const largeWindow = buildLocalDeckWindow(largeMap, largePolicy, 2);
    expect(largeWindow.map((s) => s.position)).toEqual([99n, 100n, 0n, 1n, 2n]);
    expect(largeWindow[2]?.isTargetSlot).toBe(true);
    expect(largeWindow[2]?.isTrackedCard).toBe(true);
    expect(largeWindow[2]?.cardId).toBe(largeMap.invert().apply(0n));

    expect(() => buildLocalDeckWindow(smallMap, smallPolicy, -1)).toThrow(RangeError);
    expect(() => buildLocalDeckWindow(smallMap, smallPolicy, 1.5)).toThrow(RangeError);
  });

  it('builds ring layout coordinates and ticks for forward and inverse policies', () => {
    const policy = new ForwardPositionPolicy(101n, 1n, 25n);
    const map = new AffineMap(1n, 25n, 101n); // card 25 -> slot 50
    const frame: ShuffleTraceFrame = {
      stepIndex: 1,
      totalSteps: 2,
      phase: 'compose',
      label: 'cut -25',
      map,
      completedRepetitions: 1n,
      bitIndex: null,
      bitSet: null,
    };

    const layout = buildRingLayout(frame, policy);
    expect(Object.isFrozen(layout)).toBe(true);
    expect(layout.cardId).toBe(25n);
    expect(layout.slotPosition).toBe(50n);
    expect(layout.metricValue).toBe(50n);
    expect(layout.ticks.length).toBe(4);
    expect(layout.ticks[0]?.position).toBe(0n);
    expect(layout.window.length).toBe(9);
    expect(layout.slotPoint.y).toBeGreaterThan(layout.cy);
    expect(layout.cardPoint.x).toBeGreaterThan(layout.cx);
  });
});
