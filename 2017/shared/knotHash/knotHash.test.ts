import { describe, expect, it } from 'vitest';
import {
  KNOT_BLOCK_SIZE,
  KNOT_HASH_ROUNDS,
  KNOT_HASH_SUFFIX,
  KNOT_RING_SIZE,
  applyKnotStep,
  asciiToKnotLengths,
  computeDenseHash,
  formatDenseHashHex,
  knotHashBytes,
  knotHashHex,
  reverseCircularSpan,
  runKnotRounds,
} from './index';

describe('2017/shared/knotHash', () => {
  it('exposes standard Knot Hash constants', () => {
    expect(KNOT_RING_SIZE).toBe(256);
    expect(KNOT_HASH_ROUNDS).toBe(64);
    expect(KNOT_BLOCK_SIZE).toBe(16);
    expect(KNOT_HASH_SUFFIX).toEqual([17, 31, 73, 47, 23]);
  });

  it('reverses a circular span wrapping across the end of the ring', () => {
    const ring = [0, 1, 2, 3, 4];
    reverseCircularSpan(ring, 3, 4);
    expect(ring).toEqual([4, 3, 2, 1, 0]);
  });

  it('applies a single knot step and advances position and skip', () => {
    const ring = [0, 1, 2, 3, 4];
    const next = applyKnotStep(ring, 0, 0, 3);
    expect(ring).toEqual([2, 1, 0, 3, 4]);
    expect(next).toEqual({ position: 3, skip: 1 });
  });

  it('matches the 5-element single-round example', () => {
    const state = runKnotRounds([3, 4, 1, 5], 5, 1);
    expect(state.ring).toEqual([3, 4, 2, 1, 0]);
    expect(state.position).toBe(4);
    expect(state.skip).toBe(4);
    expect(state.ring[0]! * state.ring[1]!).toBe(12);
    expect(Object.isFrozen(state)).toBe(true);
    expect(Object.isFrozen(state.ring)).toBe(true);
  });

  it('converts trimmed ASCII input (including empty) to byte lengths plus suffix', () => {
    expect(asciiToKnotLengths('')).toEqual([17, 31, 73, 47, 23]);
    expect(asciiToKnotLengths('1,2,3\r\n')).toEqual([49, 44, 50, 44, 51, 17, 31, 73, 47, 23]);
  });

  it('computes dense hash bytes and formats lowercase hex', () => {
    const sparse = Array.from({ length: 256 }, (_, i) => (i < 16 ? i : 0));
    const dense = computeDenseHash(sparse);
    expect(dense).toHaveLength(16);
    expect(dense[0]).toBe(0);
    expect(Object.isFrozen(dense)).toBe(true);
    expect(formatDenseHashHex([0, 15, 16, 255])).toBe('000f10ff');
  });

  it.each([
    ['', 'a2582a3a0e66e6e86e3812dcb672a272'],
    ['AoC 2017', '33efeb34ea91902bb2f59c9920caa6cd'],
    ['1,2,3', '3efbe78a8d82f29979031a4aa0b16a9d'],
    ['1,2,4', '63960835bcdc130f0b66d7ff4f6a5a8e'],
  ])('hashes %j to official Knot Hash %s', (input, expectedHex) => {
    expect(knotHashHex(input)).toBe(expectedHex);
    expect(knotHashBytes(input)).toHaveLength(16);
  });

  it('validates step lengths, ringSize, rounds, ASCII range, and sparse length', () => {
    expect(() => applyKnotStep([0, 1, 2], 0, 0, -1)).toThrow(RangeError);
    expect(() => applyKnotStep([0, 1, 2], 0, 0, 4)).toThrow(RangeError);
    expect(() => applyKnotStep([0, 1, 2], 0, 0, 1.5)).toThrow(RangeError);
    expect(() => runKnotRounds([1], 0, 1)).toThrow(RangeError);
    expect(() => runKnotRounds([1], 2.5, 1)).toThrow(RangeError);
    expect(() => runKnotRounds([1], 5, 0)).toThrow(RangeError);
    expect(() => runKnotRounds([1], 5, 1.5)).toThrow(RangeError);
    expect(() => asciiToKnotLengths('😀')).toThrow(RangeError);
    expect(() => computeDenseHash([0, 1, 2])).toThrow(RangeError);
  });
});
