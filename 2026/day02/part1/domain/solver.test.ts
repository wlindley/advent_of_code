import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import {
  CANONICAL_RAINBOW_TRACK,
  WAYPOINT_COLORS,
  type WaypointColor,
} from '../../shared';
import { FORWARD_NEXT_COLOR_RULE, ForwardNextColorRule, solver } from './index';

function bruteForcePhysicalWalk(instructions: readonly WaypointColor[]): bigint {
  let pos = 0n;
  let total = 0n;
  for (const target of instructions) {
    do {
      pos += 1n;
      total += 1n;
    } while (CANONICAL_RAINBOW_TRACK.colorAt(pos) !== target);
  }
  return total;
}

function cycleWrapTelescopingOracle(instructions: readonly WaypointColor[]): bigint {
  let prevPhase = 0;
  let wraps = 0n;
  for (const target of instructions) {
    const nextPhase = WAYPOINT_COLORS.indexOf(target);
    if (nextPhase <= prevPhase) {
      wraps += 1n;
    }
    prevPhase = nextPhase;
  }
  return 6n * wraps + BigInt(prevPhase);
}

describe('2026 day02 part1 solver', () => {
  it('solves all four official examples accurately', () => {
    expect(executeSolver(solver, 'obbvb').answer).toBe(16n);
    expect(executeSolver(solver, 'roygbv').answer).toBe(11n);
    expect(executeSolver(solver, 'vbgyor').answer).toBe(30n);
    expect(executeSolver(solver, 'vvvvvv').answer).toBe(35n);
  });

  it('solves all six single-character boundary programs', () => {
    const expected: ReadonlyArray<readonly [WaypointColor, bigint]> = [
      ['r', 6n],
      ['o', 1n],
      ['y', 2n],
      ['g', 3n],
      ['b', 4n],
      ['v', 5n],
    ];
    for (const [color, answer] of expected) {
      expect(executeSolver(solver, color).answer).toBe(answer);
    }
  });

  it('supports omitted, empty, and explicit trace options', () => {
    const program = solver.parse('obbvb');
    const fullOmitted = solver.trace!(program);
    const fullEmpty = solver.trace!(program, {});
    const bounded = solver.trace!(program, { maxSteps: 3 });

    expect(fullOmitted).toHaveLength(6);
    expect(fullEmpty).toHaveLength(6);
    expect(bounded).toHaveLength(3);
    expect(bounded[0]!.step).toBe(0);
    expect(bounded[2]!.step).toBe(5);
    expect(bounded[2]!.totalDistance).toBe(16n);
  });

  it('exposes ForwardNextColorRule directly and handles arbitrary positions', () => {
    const rule = new ForwardNextColorRule();
    expect(Object.isFrozen(FORWARD_NEXT_COLOR_RULE)).toBe(true);
    expect(rule.step(0n, 'r', CANONICAL_RAINBOW_TRACK)).toEqual({
      nextPosition: 6n,
      distance: 6,
    });
    expect(FORWARD_NEXT_COLOR_RULE.step(-1n, 'o', CANONICAL_RAINBOW_TRACK)).toEqual({
      nextPosition: 1n,
      distance: 2,
    });
  });

  it('matches both brute-force walker and cycle-wrap telescoping oracles across 50 seeded trials', () => {
    let seed = 0x9e3779b9;
    const nextUint32 = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed;
    };

    for (let trial = 0; trial < 50; trial += 1) {
      const length = 1 + (nextUint32() % 60);
      let raw = '';
      for (let i = 0; i < length; i += 1) {
        raw += WAYPOINT_COLORS[nextUint32() % WAYPOINT_COLORS.length];
      }
      const program = solver.parse(raw);
      const actual = solver.solve(program);
      expect(actual).toBe(bruteForcePhysicalWalk(program.instructions));
      expect(actual).toBe(cycleWrapTelescopingOracle(program.instructions));
    }
  });
});
