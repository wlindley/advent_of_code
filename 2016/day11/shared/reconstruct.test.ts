import { describe, expect, it } from 'vitest';
import { findShortestCanonicalPath } from './canonicalBfs';
import { parseFacilitySpec } from './parser';
import { buildFacilityTrace, liftCanonicalPath, solveFacility } from './reconstruct';
import { FLOOR_COUNT, type FacilitySpec } from './types';

const EXAMPLE_INPUT = [
  'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
  'The second floor contains a hydrogen generator.',
  'The third floor contains a lithium generator.',
  'The fourth floor contains nothing relevant.',
].join('\n');

function verifyConcreteSolution(spec: FacilitySpec): void {
  const solution = solveFacility(spec);
  const pos = new Map<string, number>();
  for (const pair of spec.pairs) {
    pos.set(`${pair.element}:generator`, pair.generatorFloor);
    pos.set(`${pair.element}:microchip`, pair.microchipFloor);
  }
  let elevator = spec.initialElevator;
  for (let i = 0; i < solution.moves.length; i += 1) {
    const move = solution.moves[i]!;
    expect(move.step).toBe(i + 1);
    expect(move.fromFloor).toBe(elevator);
    expect(Math.abs(move.toFloor - move.fromFloor)).toBe(1);
    expect(move.toFloor).toBeGreaterThanOrEqual(0);
    expect(move.toFloor).toBeLessThan(FLOOR_COUNT);
    expect(move.carried.length).toBeGreaterThanOrEqual(1);
    expect(move.carried.length).toBeLessThanOrEqual(2);
    for (const item of move.carried) {
      const key = `${item.element}:${item.kind}`;
      expect(pos.get(key)).toBe(move.fromFloor);
      pos.set(key, move.toFloor);
    }
    elevator = move.toFloor;
    for (const pair of spec.pairs) {
      const chipFloor = pos.get(`${pair.element}:microchip`)!;
      if (chipFloor === pos.get(`${pair.element}:generator`)) continue;
      for (const other of spec.pairs) {
        expect(pos.get(`${other.element}:generator`)).not.toBe(chipFloor);
      }
    }
  }
  expect(elevator).toBe(3);
  for (const floor of pos.values()) {
    expect(floor).toBe(3);
  }
}

describe('reconstruct', () => {
  it('lifts canonical path to valid concrete moves for the official example', () => {
    const spec = parseFacilitySpec(EXAMPLE_INPUT);
    const { canonicalPath } = findShortestCanonicalPath(spec);
    const moves = liftCanonicalPath(spec, canonicalPath);
    expect(moves).toHaveLength(11);
    expect(moves[0]!.carried[0]!.shortLabel).toMatch(/^(Hy|Li)(G|M)$/);
    verifyConcreteSolution(spec);
  });

  it('produces frozen FacilitySolution and supports 0-step already-solved specs', () => {
    const spec: FacilitySpec = {
      initialElevator: 3,
      pairs: [{ element: 'hydrogen', shortCode: 'Hy', generatorFloor: 3, microchipFloor: 3 }],
    };
    const solution = solveFacility(spec);
    expect(solution.minSteps).toBe(0);
    expect(solution.moves).toHaveLength(0);
    expect(solution.initialFloors[3]).toHaveLength(2);
    expect(solution.finalFloors[3]).toHaveLength(2);
    expect(Object.isFrozen(solution)).toBe(true);
    expect(Object.isFrozen(solution.initialFloors[3])).toBe(true);
  });

  it('builds full and sampled FacilityTraceFrame sequences with frozen snapshots', () => {
    const spec = parseFacilitySpec(EXAMPLE_INPUT);
    const solution = solveFacility(spec);

    const full = buildFacilityTrace(spec, solution, 50);
    expect(full).toHaveLength(12);
    expect(full[0]!.step).toBe(0);
    expect(full[0]!.move).toBeNull();
    expect(full[0]!.floor4ItemCount).toBe(0);
    expect(full[0]!.totalItems).toBe(4);
    expect(full[11]!.step).toBe(11);
    expect(full[11]!.floor4ItemCount).toBe(4);
    expect(Object.isFrozen(full)).toBe(true);
    expect(Object.isFrozen(full[0])).toBe(true);
    expect(Object.isFrozen(full[0]!.floors)).toBe(true);
    expect(Object.isFrozen(full[0]!.floors[0])).toBe(true);

    const sampled = buildFacilityTrace(spec, solution, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[sampled.length - 1]!.step).toBe(11);
  });
});
