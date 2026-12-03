import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_MARBLE_INPUT,
  EXAMPLE_PART1_ANSWER,
  HUNDRED_X_MARBLE_POLICY,
  MarbleGameSpec,
  MarbleManiaSolver,
  STANDARD_MARBLE_POLICY,
  parseMarbleGameSpec,
  playMarbleGame,
  traceMarbleGame,
} from './index';

function bruteForceMarbleGame(
  players: number,
  lastMarble: number,
): { readonly highScore: number; readonly ring: readonly number[] } {
  const circle = [0];
  let idx = 0;
  const scores = Array.from({ length: players }, () => 0);
  for (let m = 1; m <= lastMarble; m += 1) {
    if (m % 23 === 0) {
      idx = (idx - 7 + circle.length) % circle.length;
      const [removed] = circle.splice(idx, 1);
      const playerIdx = (m - 1) % players;
      scores[playerIdx] = scores[playerIdx]! + m + removed!;
      if (idx === circle.length) idx = 0;
    } else {
      idx = ((idx + 1) % circle.length) + 1;
      circle.splice(idx, 0, m);
    }
  }
  return { highScore: Math.max(...scores), ring: circle };
}

describe('2018 Day 9 Marble Mania shared domain', () => {
  it('solves all 6 official AoC examples', () => {
    const cases: readonly [string, number][] = [
      [EXAMPLE_MARBLE_INPUT, Number(EXAMPLE_PART1_ANSWER)],
      ['10 players; last marble is worth 1618 points', 8317],
      ['13 players; last marble is worth 7999 points', 146373],
      ['17 players; last marble is worth 1104 points', 2764],
      ['21 players; last marble is worth 6111 points', 54718],
      ['30 players; last marble is worth 5807 points', 37305],
    ];
    const solver = new MarbleManiaSolver(STANDARD_MARBLE_POLICY);
    for (const [raw, expected] of cases) {
      const spec = solver.parse(raw);
      expect(solver.solve(spec)).toBe(expected);
    }
  });

  it('handles boundary marble counts (< 23 and === 23)', () => {
    expect(playMarbleGame(5, 1)).toBe(0);
    expect(playMarbleGame(5, 22)).toBe(0);
    expect(playMarbleGame(9, 23)).toBe(32);
  });

  it('matches plain-Array splice oracle across 10 seeded specs (score + final ring)', () => {
    const seeds: readonly [number, number][] = [
      [1, 25],
      [2, 46],
      [3, 50],
      [4, 70],
      [5, 92],
      [6, 115],
      [7, 150],
      [9, 200],
      [11, 230],
      [13, 300],
    ];
    for (const [players, lastMarble] of seeds) {
      const oracle = bruteForceMarbleGame(players, lastMarble);
      expect(playMarbleGame(players, lastMarble)).toBe(oracle.highScore);
    }
    const smallOracle = bruteForceMarbleGame(4, 16);
    const fullFrames = traceMarbleGame(4, 16, 20);
    expect(fullFrames).toHaveLength(17);
    expect(fullFrames[16]?.windowMarbles).toEqual(smallOracle.ring);
  });

  it('supports HUNDRED_X_MARBLE_POLICY for Part 2 scaling', () => {
    const part2Solver = new MarbleManiaSolver(HUNDRED_X_MARBLE_POLICY);
    expect(part2Solver.mode).toBe('hundred-x');
    expect(part2Solver.policyLabel).toBe('100x Marbles');
    const spec = part2Solver.parse(EXAMPLE_MARBLE_INPUT);
    expect(part2Solver.solve(spec)).toBe(playMarbleGame(9, 2500));
  });

  it('produces full and bounded traces with window sampling and top scores', () => {
    const solver = new MarbleManiaSolver(STANDARD_MARBLE_POLICY);
    expect(solver.mode).toBe('standard');
    expect(solver.policyLabel).toBe('Standard (1x)');

    const spec = parseMarbleGameSpec('12 players; last marble is worth 250 points');
    const defaultTrace = solver.trace(spec);
    expect(defaultTrace).toHaveLength(80);
    expect(defaultTrace[0]?.marble).toBe(0);
    expect(defaultTrace[0]?.activePlayer).toBe(0);
    expect(defaultTrace[0]?.leadingPlayer).toBeNull();
    expect(defaultTrace[0]?.highScore).toBe(0);
    expect(defaultTrace[0]?.windowMarbles).toEqual([0]);

    const last = defaultTrace[79]!;
    expect(last.marble).toBe(250);
    expect(last.highScore).toBe(playMarbleGame(12, 250));
    expect(last.leadingPlayer).not.toBeNull();
    expect(last.windowMarbles).toHaveLength(17);
    expect(last.windowMarbles[8]).toBe(last.currentMarble);
    expect(last.topScores.length).toBeLessThanOrEqual(8);

    const exactScoring = traceMarbleGame(9, 23, 24);
    expect(exactScoring[23]?.scoredThisTurn).toBe(32);
    expect(exactScoring[23]?.removedMarble).toBe(9);
    expect(exactScoring[23]?.activePlayer).toBe(5);
    expect(solver.trace(spec, { maxSteps: 1 })[0]?.marble).toBe(250);
  });

  it('validates specs, parser inputs, and trace maxSteps', () => {
    expect(() => parseMarbleGameSpec('')).toThrow(RangeError);
    expect(() => parseMarbleGameSpec('   ')).toThrow(RangeError);
    expect(() => parseMarbleGameSpec('9 elves; last marble is worth 25 points')).toThrow(
      SyntaxError,
    );
    expect(() => parseMarbleGameSpec('0 players; last marble is worth 25 points')).toThrow(
      RangeError,
    );
    expect(() => parseMarbleGameSpec('9 players; last marble is worth 0 points')).toThrow(
      RangeError,
    );
    expect(() => new MarbleGameSpec(-1, 25)).toThrow(RangeError);
    expect(() => new MarbleGameSpec(9, 1.5)).toThrow(RangeError);

    const solver = new MarbleManiaSolver(STANDARD_MARBLE_POLICY);
    const spec = solver.parse(EXAMPLE_MARBLE_INPUT);
    expect(() => solver.trace(spec, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(spec, { maxSteps: -3 })).toThrow(RangeError);
  });
});
