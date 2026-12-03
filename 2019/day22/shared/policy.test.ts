import { describe, expect, it } from 'vitest';
import { AffineMap } from './affine';
import { parseShuffleScript } from './instructions';
import {
  CARD_AT_2020_POLICY,
  DEFAULT_MAX_TRACE_STEPS,
  ForwardPositionPolicy,
  InverseCardPolicy,
  OFFICIAL_EXAMPLE_4,
  OFFICIAL_EXAMPLE_4_PART1_ANSWER,
  TRACK_CARD_2019_POLICY,
} from './policy';

describe('shuffle policies', () => {
  it('evaluates forward position tracking and inverse card lookup', () => {
    const map = new AffineMap(3n, 4n, 11n);
    const forward = new ForwardPositionPolicy(11n, 1n, 5n);
    expect(Object.isFrozen(forward)).toBe(true);
    expect(forward.id).toBe('part1');
    expect(forward.metricLabel).toBe('Card 5 Position');
    expect(forward.evaluate(map)).toBe(8n);
    expect(forward.windowCenterPosition(map)).toBe(8n);
    expect(forward.trackedCardId(map)).toBe(5n);

    const inverse = new InverseCardPolicy(11n, 7n, 8n);
    expect(Object.isFrozen(inverse)).toBe(true);
    expect(inverse.id).toBe('part2');
    expect(inverse.metricLabel).toBe('Card at Slot 8');
    expect(inverse.evaluate(map)).toBe(5n);
    expect(inverse.windowCenterPosition(map)).toBe(8n);
    expect(inverse.trackedCardId(map)).toBe(5n);
  });

  it('validates policy parameters and rejects mismatched map moduli', () => {
    expect(() => new ForwardPositionPolicy(1n, 1n, 0n)).toThrow(RangeError);
    expect(() => new ForwardPositionPolicy(10n, 0n, 0n)).toThrow(RangeError);
    expect(() => new ForwardPositionPolicy(10n, 1n, -1n)).toThrow(RangeError);
    expect(() => new InverseCardPolicy(10n, 1n, 10n)).toThrow(RangeError);

    const wrongMap = new AffineMap(3n, 1n, 13n);
    expect(() => TRACK_CARD_2019_POLICY.evaluate(wrongMap)).toThrow(RangeError);
    expect(() => TRACK_CARD_2019_POLICY.windowCenterPosition(wrongMap)).toThrow(RangeError);
    expect(() => TRACK_CARD_2019_POLICY.trackedCardId(wrongMap)).toThrow(RangeError);
    expect(() => CARD_AT_2020_POLICY.evaluate(wrongMap)).toThrow(RangeError);
    expect(() => CARD_AT_2020_POLICY.windowCenterPosition(wrongMap)).toThrow(RangeError);
    expect(() => CARD_AT_2020_POLICY.trackedCardId(wrongMap)).toThrow(RangeError);
  });

  it('defines canonical Part 1/Part 2 constants and official example 4', () => {
    expect(TRACK_CARD_2019_POLICY.deckSize).toBe(10_007n);
    expect(TRACK_CARD_2019_POLICY.repetitions).toBe(1n);
    expect(TRACK_CARD_2019_POLICY.target).toBe(2019n);

    expect(CARD_AT_2020_POLICY.deckSize).toBe(119_315_717_514_047n);
    expect(CARD_AT_2020_POLICY.repetitions).toBe(101_741_582_076_661n);
    expect(CARD_AT_2020_POLICY.target).toBe(2020n);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(120);

    const script = parseShuffleScript(OFFICIAL_EXAMPLE_4);
    const map = script.compose(TRACK_CARD_2019_POLICY.deckSize);
    expect(TRACK_CARD_2019_POLICY.evaluate(map)).toBe(OFFICIAL_EXAMPLE_4_PART1_ANSWER);
    expect(OFFICIAL_EXAMPLE_4_PART1_ANSWER).toBe(1219n);
  });
});
