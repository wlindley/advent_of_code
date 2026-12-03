import { describe, expect, it } from 'vitest';
import {
  findShortestCanonicalPath,
  isPairCodesSafe,
  packCanonicalFromConcrete,
  packCanonicalKey,
} from './canonicalBfs';
import { parseFacilitySpec } from './parser';
import { FLOOR_COUNT, type FacilitySpec } from './types';

function isConcreteSafe(itemFloors: readonly number[]): boolean {
  const pairCount = itemFloors.length >> 1;
  for (let i = 0; i < pairCount; i += 1) {
    const g = itemFloors[i * 2]!;
    const m = itemFloors[i * 2 + 1]!;
    if (g === m) continue;
    for (let j = 0; j < pairCount; j += 1) {
      if (itemFloors[j * 2] === m) return false;
    }
  }
  return true;
}

function concreteBfsOracle(spec: FacilitySpec): number {
  const startFloors = spec.pairs.flatMap((p) => [p.generatorFloor, p.microchipFloor]);
  if (!isConcreteSafe(startFloors)) return -1;
  const n = startFloors.length;
  const goalKey = `3:${Array(n).fill(3).join(',')}`;
  const startKey = `${spec.initialElevator}:${startFloors.join(',')}`;
  if (startKey === goalKey) return 0;

  const visited = new Set<string>([startKey]);
  const queue: Array<{ elevator: number; floors: number[]; steps: number }> = [
    { elevator: spec.initialElevator, floors: startFloors, steps: 0 },
  ];
  for (let head = 0; head < queue.length; head += 1) {
    const curr = queue[head]!;
    const onFloor: number[] = [];
    for (let i = 0; i < n; i += 1) {
      if (curr.floors[i] === curr.elevator) onFloor.push(i);
    }
    for (const nextFloor of [curr.elevator + 1, curr.elevator - 1]) {
      if (nextFloor < 0 || nextFloor >= FLOOR_COUNT) continue;
      for (let a = 0; a < onFloor.length; a += 1) {
        for (let b = a; b < onFloor.length; b += 1) {
          const next = curr.floors.slice();
          next[onFloor[a]!] = nextFloor;
          if (b !== a) next[onFloor[b]!] = nextFloor;
          if (!isConcreteSafe(next)) continue;
          const key = `${nextFloor}:${next.join(',')}`;
          if (key === goalKey) return curr.steps + 1;
          if (!visited.has(key)) {
            visited.add(key);
            queue.push({ elevator: nextFloor, floors: next, steps: curr.steps + 1 });
          }
        }
      }
    }
  }
  return -1;
}

function makeSeededSpec(seed: number, pairCount: number): FacilitySpec {
  let s = seed >>> 0;
  const nextRand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s;
  };
  const pairs = Array.from({ length: pairCount }, (_, i) => ({
    element: `el${i}`,
    shortCode: `E${i}`,
    generatorFloor: nextRand() % 3,
    microchipFloor: nextRand() % 3,
  }));
  const floors = pairs.flatMap((p) => [p.generatorFloor, p.microchipFloor]);
  if (!isConcreteSafe(floors)) {
    for (const p of pairs) {
      (p as { microchipFloor: number }).microchipFloor = p.generatorFloor;
    }
  }
  const hasFloor0 = pairs.some((p) => p.generatorFloor === 0 || p.microchipFloor === 0);
  const initialElevator = hasFloor0 ? 0 : Math.min(...floors);
  return { initialElevator, pairs };
}

describe('canonicalBfs', () => {
  it('checks pair safety and packs sorted canonical keys', () => {
    const scratch = new Uint8Array(2);
    expect(isPairCodesSafe(new Uint8Array([(1 << 2) | 0, (2 << 2) | 0]), 2)).toBe(true);
    expect(isPairCodesSafe(new Uint8Array([(1 << 2) | 0, (0 << 2) | 2]), 2)).toBe(false);
    const k1 = packCanonicalKey(0, new Uint8Array([9, 3]), 2, scratch);
    const k2 = packCanonicalKey(0, new Uint8Array([3, 9]), 2, scratch);
    const k3 = packCanonicalFromConcrete(0, [2, 1, 0, 3], scratch);
    expect(k1).toBe(k2);
    expect(k1).toBe(k3);
  });

  it('solves the official 2-pair example in 11 steps', () => {
    const spec = parseFacilitySpec([
      'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
      'The second floor contains a hydrogen generator.',
      'The third floor contains a lithium generator.',
      'The fourth floor contains nothing relevant.',
    ].join('\n'));
    const result = findShortestCanonicalPath(spec);
    expect(result.canonicalPath).toHaveLength(12);
    expect(result.visitedCount).toBeGreaterThan(10);
  });

  it('handles already-at-floor-4 (0 steps), unsafe initial state, and unreachable state', () => {
    const atGoal: FacilitySpec = {
      initialElevator: 3,
      pairs: [{ element: 'hydrogen', shortCode: 'Hy', generatorFloor: 3, microchipFloor: 3 }],
    };
    const res = findShortestCanonicalPath(atGoal);
    expect(res.canonicalPath).toHaveLength(1);
    expect(res.visitedCount).toBe(1);

    const oneStep: FacilitySpec = {
      initialElevator: 2,
      pairs: [{ element: 'hydrogen', shortCode: 'Hy', generatorFloor: 3, microchipFloor: 2 }],
    };
    expect(findShortestCanonicalPath(oneStep).canonicalPath).toHaveLength(2);

    const unsafe: FacilitySpec = {
      initialElevator: 0,
      pairs: [
        { element: 'a', shortCode: 'Aa', generatorFloor: 0, microchipFloor: 1 },
        { element: 'b', shortCode: 'Bb', generatorFloor: 1, microchipFloor: 1 },
      ],
    };
    expect(() => findShortestCanonicalPath(unsafe)).toThrow(/unsafe/i);

    const unreachable: FacilitySpec = {
      initialElevator: 0,
      pairs: [{ element: 'a', shortCode: 'Aa', generatorFloor: 3, microchipFloor: 3 }],
    };
    expect(() => findShortestCanonicalPath(unreachable)).toThrow(/No safe elevator sequence/);
  });

  it('solves adversarial empty-lower-floor staging (F3: 4 pairs, E = F3)', () => {
    const spec: FacilitySpec = {
      initialElevator: 2,
      pairs: [
        { element: 'a', shortCode: 'Aa', generatorFloor: 2, microchipFloor: 2 },
        { element: 'b', shortCode: 'Bb', generatorFloor: 2, microchipFloor: 2 },
        { element: 'c', shortCode: 'Cc', generatorFloor: 2, microchipFloor: 2 },
        { element: 'd', shortCode: 'Dd', generatorFloor: 2, microchipFloor: 2 },
      ],
    };
    const res = findShortestCanonicalPath(spec);
    expect(res.canonicalPath.length - 1).toBeGreaterThan(10);
  });

  it('matches concrete-state BFS oracle across 15 seeded 2-3 pair layouts', () => {
    let checked = 0;
    for (let seed = 1; checked < 15; seed += 1) {
      const spec = makeSeededSpec(seed * 7919, checked % 2 === 0 ? 3 : 2);
      const expected = concreteBfsOracle(spec);
      if (expected === -1) continue;
      const actual = findShortestCanonicalPath(spec).canonicalPath.length - 1;
      expect(actual).toBe(expected);
      checked += 1;
    }
  });
});
