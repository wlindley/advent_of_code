import { describe, expect, it } from 'vitest';
import { CANONICAL_RAINBOW_TRACK, WaypointTrack } from './track';

describe('WaypointTrack', () => {
  it('exposes the frozen canonical rainbow track with period 6', () => {
    expect(Object.isFrozen(CANONICAL_RAINBOW_TRACK)).toBe(true);
    expect(Object.isFrozen(CANONICAL_RAINBOW_TRACK.colors)).toBe(true);
    expect(CANONICAL_RAINBOW_TRACK.period).toBe(6);
    expect(CANONICAL_RAINBOW_TRACK.colors).toEqual(['r', 'o', 'y', 'g', 'b', 'v']);
  });

  it('computes phaseAt and colorAt across zero, positive, negative, and large BigInt positions', () => {
    expect(CANONICAL_RAINBOW_TRACK.phaseAt(0n)).toBe(0);
    expect(CANONICAL_RAINBOW_TRACK.colorAt(0n)).toBe('r');
    expect(CANONICAL_RAINBOW_TRACK.colorAt(5n)).toBe('v');
    expect(CANONICAL_RAINBOW_TRACK.colorAt(6n)).toBe('r');
    expect(CANONICAL_RAINBOW_TRACK.colorAt(-1n)).toBe('v');
    expect(CANONICAL_RAINBOW_TRACK.colorAt(-6n)).toBe('r');
    expect(CANONICAL_RAINBOW_TRACK.colorAt(10_000_000_000_000_000_003n)).toBe('o');
  });

  it('computes strictly positive forwardDistanceFrom across immediate, wrapped, and full-period hops', () => {
    expect(CANONICAL_RAINBOW_TRACK.forwardDistanceFrom(0n, 'o')).toBe(1);
    expect(CANONICAL_RAINBOW_TRACK.forwardDistanceFrom(0n, 'r')).toBe(6);
    expect(CANONICAL_RAINBOW_TRACK.forwardDistanceFrom(4n, 'b')).toBe(6);
    expect(CANONICAL_RAINBOW_TRACK.forwardDistanceFrom(11n, 'b')).toBe(5);
    expect(CANONICAL_RAINBOW_TRACK.forwardDistanceFrom(-2n, 'o')).toBe(3);
  });

  it('supports custom repeated patterns and rejects missing colors or invalid patterns', () => {
    const shortTrack = WaypointTrack.fromPattern('ror');
    expect(shortTrack.period).toBe(3);
    expect(shortTrack.forwardDistanceFrom(0n, 'r')).toBe(2);
    expect(shortTrack.forwardDistanceFrom(2n, 'r')).toBe(1);
    expect(() => shortTrack.forwardDistanceFrom(0n, 'v')).toThrow(RangeError);

    expect(() => WaypointTrack.fromPattern('')).toThrow(SyntaxError);
    expect(() => WaypointTrack.fromPattern('royx')).toThrow(SyntaxError);
  });
});
