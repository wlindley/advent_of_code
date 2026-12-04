import { describe, expect, it } from 'vitest';
import {
  buildSeatingTrace,
  DinnerTableSolver,
  GUESTS_ONLY_POLICY,
  INCLUDE_HOST_POLICY,
  solveOptimalSeating,
} from './solver';
import { SeatingGraph } from './seatingGraph';

const EXAMPLE_INPUT = [
  'Alice would gain 54 happiness units by sitting next to Bob.',
  'Alice would lose 79 happiness units by sitting next to Carol.',
  'Alice would lose 2 happiness units by sitting next to David.',
  'Bob would gain 83 happiness units by sitting next to Alice.',
  'Bob would lose 7 happiness units by sitting next to Carol.',
  'Bob would lose 63 happiness units by sitting next to David.',
  'Carol would lose 62 happiness units by sitting next to Alice.',
  'Carol would gain 60 happiness units by sitting next to Bob.',
  'Carol would gain 55 happiness units by sitting next to David.',
  'David would gain 46 happiness units by sitting next to Alice.',
  'David would lose 7 happiness units by sitting next to Bob.',
  'David would gain 41 happiness units by sitting next to Carol.',
].join('\n');

function bruteForceMaxCircularHappiness(graph: SeatingGraph): number {
  const n = graph.guestCount;
  const remaining = Array.from({ length: n - 1 }, (_, i) => i + 1);
  let best = Number.NEGATIVE_INFINITY;

  function permute(start: number): void {
    if (start === remaining.length) {
      const order = [0, ...remaining];
      let sum = 0;
      for (let i = 0; i < n; i += 1) {
        sum += graph.mutualHappiness(order[i]!, order[(i + 1) % n]!);
      }
      if (sum > best) best = sum;
      return;
    }
    for (let i = start; i < remaining.length; i += 1) {
      [remaining[start], remaining[i]] = [remaining[i]!, remaining[start]!];
      permute(start + 1);
      [remaining[start], remaining[i]] = [remaining[i]!, remaining[start]!];
    }
  }

  permute(0);
  return best;
}

describe('solveOptimalSeating & DinnerTableSolver', () => {
  it('solves the 4-guest AoC example for invited guests (330) matching brute force', () => {
    const graph = SeatingGraph.parse(EXAMPLE_INPUT);
    const solution = solveOptimalSeating(graph, GUESTS_ONLY_POLICY);

    expect(solution.mode).toBe('part1');
    expect(solution.label).toBe('Invited Guests');
    expect(solution.totalHappiness).toBe(330);
    expect(solution.totalHappiness).toBe(bruteForceMaxCircularHappiness(graph));
    expect(solution.seatIndices).toHaveLength(4);
    expect(solution.seatNames).toHaveLength(4);
    expect(solution.pairs).toHaveLength(4);
    expect(solution.pairs[3]!.cumulativeHappiness).toBe(330);
    expect(solution.dpStatesEvaluated).toBeGreaterThan(0);
    expect(Object.isFrozen(solution)).toBe(true);
    expect(Object.isFrozen(solution.pairs)).toBe(true);
  });

  it('solves the 4-guest AoC example with neutral host Me (286) matching brute force', () => {
    const graph = SeatingGraph.parse(EXAMPLE_INPUT);
    const solution = solveOptimalSeating(graph, INCLUDE_HOST_POLICY);
    const expected = bruteForceMaxCircularHappiness(graph.withNeutralGuest('Me'));

    expect(solution.mode).toBe('part2');
    expect(solution.label).toBe('Include Host (Me)');
    expect(solution.totalHappiness).toBe(286);
    expect(solution.totalHappiness).toBe(expected);
    expect(solution.seatNames).toContain('Me');
    expect(solution.pairs).toHaveLength(5);
    expect(solution.pairs[4]!.cumulativeHappiness).toBe(286);
  });

  it('matches brute-force oracle on a negative-heavy 5-guest table', () => {
    const negativeInput = [
      'A would lose 20 happiness units by sitting next to B.',
      'A would gain 15 happiness units by sitting next to C.',
      'A would lose 30 happiness units by sitting next to D.',
      'A would lose 10 happiness units by sitting next to E.',
      'B would lose 25 happiness units by sitting next to A.',
      'B would lose 5 happiness units by sitting next to C.',
      'B would gain 40 happiness units by sitting next to D.',
      'B would lose 12 happiness units by sitting next to E.',
      'C would gain 10 happiness units by sitting next to A.',
      'C would lose 18 happiness units by sitting next to B.',
      'C would lose 22 happiness units by sitting next to D.',
      'C would gain 35 happiness units by sitting next to E.',
      'D would lose 40 happiness units by sitting next to A.',
      'D would gain 12 happiness units by sitting next to B.',
      'D would lose 15 happiness units by sitting next to C.',
      'D would lose 8 happiness units by sitting next to E.',
      'E would lose 5 happiness units by sitting next to A.',
      'E would lose 14 happiness units by sitting next to B.',
      'E would gain 28 happiness units by sitting next to C.',
      'E would lose 16 happiness units by sitting next to D.',
    ].join('\n');
    const graph = SeatingGraph.parse(negativeInput);
    expect(solveOptimalSeating(graph, GUESTS_ONLY_POLICY).totalHappiness).toBe(
      bruteForceMaxCircularHappiness(graph),
    );
    expect(solveOptimalSeating(graph, INCLUDE_HOST_POLICY).totalHappiness).toBe(
      bruteForceMaxCircularHappiness(graph.withNeutralGuest('Me')),
    );
  });

  it('builds full and bounded seating traces including closing edge', () => {
    const solution = solveOptimalSeating(SeatingGraph.parse(EXAMPLE_INPUT), GUESTS_ONLY_POLICY);
    const full = buildSeatingTrace(solution, 100);
    expect(full).toHaveLength(5);
    expect(full[0]!.placedCount).toBe(1);
    expect(full[0]!.activePair).toBeNull();
    expect(full[0]!.closesTable).toBe(false);
    expect(full[0]!.cumulativeHappiness).toBe(0);
    expect(full[1]!.placedCount).toBe(2);
    expect(full[1]!.closesTable).toBe(false);
    expect(full[4]!.placedCount).toBe(4);
    expect(full[4]!.closesTable).toBe(true);
    expect(full[4]!.activePair).toEqual(solution.pairs[3]);
    expect(full[4]!.cumulativeHappiness).toBe(330);

    const sampled = buildSeatingTrace(solution, 3);
    expect(sampled).toHaveLength(3);
    expect(sampled[0]!.placedCount).toBe(1);
    expect(sampled[2]!.closesTable).toBe(true);
    expect(() => buildSeatingTrace(solution, 0)).toThrow(RangeError);
  });

  it('executes DinnerTableSolver parse, solve, and trace', () => {
    const part1 = new DinnerTableSolver(GUESTS_ONLY_POLICY);
    const part2 = new DinnerTableSolver(INCLUDE_HOST_POLICY);
    expect(Object.isFrozen(part1)).toBe(true);
    expect(part1.parse(EXAMPLE_INPUT)).toBe(EXAMPLE_INPUT);
    expect(part1.solve(EXAMPLE_INPUT)).toBe('330');
    expect(part2.solve(EXAMPLE_INPUT)).toBe('286');

    const defaultTrace = part1.trace(EXAMPLE_INPUT);
    expect(defaultTrace).toHaveLength(5);
    const cappedTrace = part1.trace(EXAMPLE_INPUT, { maxSteps: 2 });
    expect(cappedTrace).toHaveLength(2);
    expect(cappedTrace[1]!.cumulativeHappiness).toBe(330);
    expect(() => part1.trace(EXAMPLE_INPUT, { maxSteps: -1 })).toThrow(RangeError);
  });
});
