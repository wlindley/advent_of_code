import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  advanceCartDirection,
  FIRST_CRASH_POLICY,
  LAST_SURVIVOR_POLICY,
  MineCartSolver,
  parseTrackMap,
  simulateMineCarts,
  traceMineCarts,
} from './index';

const STRAIGHT_CRASH_INPUT = ['|', 'v', '|', '|', '|', '^', '|'].join('\n');

const PART1_EXAMPLE = [
  '/->-\\        ',
  '|   |  /----\\',
  '| /-+--+-\\  |',
  '| | |  | v  |',
  '\\-+-/  \\-+--/',
  '  \\------/   ',
].join('\n');

const PART2_EXAMPLE = [
  '/>-<\\  ',
  '|   |  ',
  '| /<+-\\',
  '| | | v',
  '\\>+</ |',
  '  |   ^',
  '  \\<->/',
].join('\n');

describe('2018 Day 13 shared mine cart simulation', () => {
  it('parses tracks while preserving leading spaces and padding ragged lines', () => {
    const track = parseTrackMap('  /->\\\n  |\n  \\<-/\n\n');
    expect(track.width).toBe(6);
    expect(track.height).toBe(3);
    expect(track.cartCount).toBe(2);
    expect(track.rows[0]).toBe('  /--\\');
    expect(track.rows[1]).toBe('  |   ');
    expect(track.rows[2]).toBe('  \\--/');
    expect(track.initialCarts.map((c) => ({ x: c.x, y: c.y, dir: c.dir }))).toEqual([
      { x: 4, y: 0, dir: 1 },
      { x: 3, y: 2, dir: 3 },
    ]);
  });

  it('rejects empty inputs, unknown glyphs, and fewer than 2 carts', () => {
    expect(() => parseTrackMap('')).toThrow(SyntaxError);
    expect(() => parseTrackMap('\n\n')).toThrow(SyntaxError);
    expect(() => parseTrackMap('  >x<  ')).toThrow(SyntaxError);
    expect(() => parseTrackMap('  >-   ')).toThrow(RangeError);
  });

  it('computes turn physics and rejects off-track or incompatible rails', () => {
    expect(advanceCartDirection('-', 1, 0)).toEqual({ dir: 1, nextTurn: 0 });
    expect(advanceCartDirection('|', 2, 1)).toEqual({ dir: 2, nextTurn: 1 });
    expect(advanceCartDirection('/', 0, 0)).toEqual({ dir: 1, nextTurn: 0 });
    expect(advanceCartDirection('/', 3, 2)).toEqual({ dir: 2, nextTurn: 2 });
    expect(advanceCartDirection('\\', 0, 0)).toEqual({ dir: 3, nextTurn: 0 });
    expect(advanceCartDirection('\\', 1, 1)).toEqual({ dir: 2, nextTurn: 1 });
    expect(advanceCartDirection('+', 0, 0)).toEqual({ dir: 3, nextTurn: 1 });
    expect(advanceCartDirection('+', 0, 1)).toEqual({ dir: 0, nextTurn: 2 });
    expect(advanceCartDirection('+', 0, 2)).toEqual({ dir: 1, nextTurn: 0 });
    expect(() => advanceCartDirection(' ', 1, 0)).toThrow(RangeError);
    expect(() => advanceCartDirection('|', 1, 0)).toThrow(RangeError);
    expect(() => advanceCartDirection('|', 3, 0)).toThrow(RangeError);
    expect(() => advanceCartDirection('-', 0, 0)).toThrow(RangeError);
    expect(() => advanceCartDirection('-', 2, 0)).toThrow(RangeError);
  });

  it('solves straight-track and official Part 1 multi-loop first-crash examples', () => {
    const straight = new MineCartSolver(FIRST_CRASH_POLICY);
    expect(straight.mode).toBe('first-crash');
    expect(straight.policyLabel).toBe('First Crash (Part 1)');
    expect(executeSolver(straight, STRAIGHT_CRASH_INPUT).answer).toBe('0,3');
    expect(executeSolver(straight, PART1_EXAMPLE).answer).toBe('7,3');
  });

  it('solves official Part 2 9-cart last-survivor example', () => {
    const part2 = new MineCartSolver(LAST_SURVIVOR_POLICY);
    expect(part2.mode).toBe('last-survivor');
    expect(part2.policyLabel).toBe('Last Survivor (Part 2)');
    expect(executeSolver(part2, PART2_EXAMPLE).answer).toBe('6,4');
  });

  it('skips crashed carts mid-tick and lets the final survivor finish its tick', () => {
    // Tick 1 order: (0,0)> moves to (1,0), colliding with (1,0)< (both crash); (0,1)> moves to (1,1).
    // Survivor (0,1)> must finish its tick at (1,1), not remain at (0,1).
    const track = parseTrackMap('><\n>-');
    const result = simulateMineCarts(track, 'last-survivor', 10);
    expect(result.ticksElapsed).toBe(1);
    expect(result.target).toEqual({ x: 1, y: 1 });
    expect(result.crashes).toEqual([{ x: 1, y: 0 }]);
    expect(result.survivors).toHaveLength(1);
    expect(result.survivors[0]!.x).toBe(1);
    expect(result.survivors[0]!.y).toBe(1);

    // Also test a cart earlier in tick order crashing into a cart later in tick order:
    // (0,0)> moves to (1,0) where (1,0)< sits -> both crash, so (1,0)< is skipped when its turn arrives!
    const skipTrack = parseTrackMap('><--\n>---');
    const skipRes = simulateMineCarts(skipTrack, 'last-survivor', 10);
    expect(skipRes.target).toEqual({ x: 1, y: 1 });
  });

  it('throws RangeError on total annihilation, out-of-bounds steps, or maxTicks exhaustion', () => {
    expect(() => simulateMineCarts(parseTrackMap('><'), 'last-survivor', 10)).toThrow(RangeError);
    expect(() => simulateMineCarts(parseTrackMap('<-\n->'), 'first-crash', 10)).toThrow(RangeError);
    expect(() => simulateMineCarts(parseTrackMap('->\n<-'), 'first-crash', 10)).toThrow(RangeError);
    expect(() => simulateMineCarts(parseTrackMap('^-\n>-'), 'first-crash', 10)).toThrow(RangeError);
    expect(() => simulateMineCarts(parseTrackMap('>-\nv-'), 'first-crash', 10)).toThrow(RangeError);
    expect(() => simulateMineCarts(parseTrackMap('>-<'), 'first-crash', 0)).toThrow(RangeError);
    expect(() => simulateMineCarts(parseTrackMap('>-<'), 'first-crash', 1)).not.toThrow();
    const loop = parseTrackMap('/->-\\\n|   |\n\\-<-/');
    expect(() => simulateMineCarts(loop, 'first-crash', 3)).toThrow(RangeError);
  });

  it('produces bounded trace frames with sampled endpoints and target marker', () => {
    const solver = new MineCartSolver(FIRST_CRASH_POLICY);
    const track = solver.parse(PART1_EXAMPLE);
    const fullTrace = solver.trace(track);
    expect(fullTrace[0]!.tick).toBe(0);
    expect(fullTrace[0]!.target).toBeNull();
    expect(fullTrace[fullTrace.length - 1]!.target).toEqual({ x: 7, y: 3 });

    const sampled = solver.trace(track, { maxSteps: 5 });
    expect(sampled).toHaveLength(5);
    expect(sampled[0]!.tick).toBe(0);
    expect(sampled[4]!.target).toEqual({ x: 7, y: 3 });

    const part2Frames = traceMineCarts(parseTrackMap(PART2_EXAMPLE), 'last-survivor', 100, 3);
    expect(part2Frames).toHaveLength(3);
    expect(part2Frames[2]!.target).toEqual({ x: 6, y: 4 });
  });
});
