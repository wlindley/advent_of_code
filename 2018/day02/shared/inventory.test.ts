import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  BoxInventory,
  CHECKSUM_POLICY,
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART1_INPUT,
  EXAMPLE_PART2_ANSWER,
  EXAMPLE_PART2_INPUT,
  InventorySolver,
  PROTOTYPE_PAIR_POLICY,
  computeInventoryChecksum,
  findPrototypeBoxPair,
  inspectBoxId,
  parseBoxInventory,
  traceChecksum,
  tracePrototypePair,
} from './index';

function bruteForcePrototypePair(boxIds: readonly string[]): string {
  for (let i = 0; i < boxIds.length; i += 1) {
    for (let j = i + 1; j < boxIds.length; j += 1) {
      const a = boxIds[i]!;
      const b = boxIds[j]!;
      let diffPos = -1;
      let diffs = 0;
      for (let k = 0; k < a.length; k += 1) {
        if (a[k] !== b[k]) {
          diffs += 1;
          diffPos = k;
        }
      }
      if (diffs === 1) {
        return a.slice(0, diffPos) + a.slice(diffPos + 1);
      }
    }
  }
  throw new Error('Brute-force oracle expected a distance-1 pair');
}

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function generateBoxList(seed: number): string[] {
  const rand = makeSeededRng(seed);
  const length = 6 + Math.floor(rand() * 7);
  const count = 8 + Math.floor(rand() * 10);
  const ids: string[] = [];
  for (let i = 0; i < count; i += 1) {
    let id = '';
    for (let c = 0; c < length; c += 1) {
      id += String.fromCharCode(97 + Math.floor(rand() * 26));
    }
    ids.push(id);
  }
  const baseIdx = Math.floor(rand() * count);
  const targetIdx = (baseIdx + 1 + Math.floor(rand() * (count - 1))) % count;
  const diffCol = Math.floor(rand() * length);
  const base = ids[baseIdx]!;
  const origCode = base.charCodeAt(diffCol);
  const nextChar = String.fromCharCode(97 + ((origCode - 97 + 1 + Math.floor(rand() * 25)) % 26));
  ids[targetIdx] = base.slice(0, diffCol) + nextChar + base.slice(diffCol + 1);
  return ids;
}

describe('2018 Day 2 shared inventory domain', () => {
  it('inspects individual box IDs for exact double and triple letter counts', () => {
    expect(inspectBoxId('abcdef')).toEqual({
      id: 'abcdef',
      hasDouble: false,
      hasTriple: false,
      doubleLetters: [],
      tripleLetters: [],
    });
    expect(inspectBoxId('bababc')).toEqual({
      id: 'bababc',
      hasDouble: true,
      hasTriple: true,
      doubleLetters: ['a'],
      tripleLetters: ['b'],
    });
    expect(inspectBoxId('aabcdd')).toEqual({
      id: 'aabcdd',
      hasDouble: true,
      hasTriple: false,
      doubleLetters: ['a', 'd'],
      tripleLetters: [],
    });
    expect(inspectBoxId('ababab')).toEqual({
      id: 'ababab',
      hasDouble: false,
      hasTriple: true,
      doubleLetters: [],
      tripleLetters: ['a', 'b'],
    });
  });

  it('solves the official Part 1 checksum example', () => {
    const inventory = parseBoxInventory(EXAMPLE_PART1_INPUT);
    expect(inventory.count).toBe(7);
    expect(computeInventoryChecksum(inventory)).toBe(Number(EXAMPLE_PART1_ANSWER));
  });

  it('solves the official Part 2 prototype pair example', () => {
    const inventory = parseBoxInventory(EXAMPLE_PART2_INPUT);
    const match = findPrototypeBoxPair(inventory);
    expect(match).toEqual({
      firstIndex: 1,
      secondIndex: 4,
      firstId: 'fghij',
      secondId: 'fguij',
      diffPos: 2,
      commonLetters: EXAMPLE_PART2_ANSWER,
    });
  });

  it('ignores duplicate identical box IDs (Hamming distance 0) when finding Part 2 pairs', () => {
    const onlyDuplicates = parseBoxInventory('abcde\nabcde\nvwxyz');
    expect(() => findPrototypeBoxPair(onlyDuplicates)).toThrow(RangeError);

    const dupWithNeighbor = parseBoxInventory('abcde\nabcde\nabcdf');
    expect(findPrototypeBoxPair(dupWithNeighbor)).toEqual({
      firstIndex: 0,
      secondIndex: 2,
      firstId: 'abcde',
      secondId: 'abcdf',
      diffPos: 4,
      commonLetters: 'abcd',
    });
  });

  it('matches an independent O(N^2 * L) brute-force oracle across 15 seeded box lists', () => {
    for (let seed = 1; seed <= 15; seed += 1) {
      const boxIds = generateBoxList(seed * 7919);
      const inventory = new BoxInventory(boxIds);
      expect(findPrototypeBoxPair(inventory).commonLetters).toBe(bruteForcePrototypePair(boxIds));
    }
  });

  it('produces bounded checksum and prototype-pair trace frames', () => {
    const p1 = parseBoxInventory(EXAMPLE_PART1_INPUT);
    const p1Frames = traceChecksum(p1, 3);
    expect(p1Frames.length).toBe(3);
    expect(p1Frames[0]?.mode).toBe('checksum');
    expect(p1Frames[2]?.scannedCount).toBe(7);
    expect(p1Frames[2]?.twoCount).toBe(4);
    expect(p1Frames[2]?.threeCount).toBe(3);

    const p2 = parseBoxInventory(EXAMPLE_PART2_INPUT);
    const p2Frames = tracePrototypePair(p2, DEFAULT_MAX_TRACE_STEPS);
    expect(p2Frames.length).toBe(3);
    expect(p2Frames[0]?.match).toBeNull();
    expect(p2Frames[0]?.columnIndex).toBe(0);
    expect(p2Frames[2]?.columnIndex).toBe(2);
    expect(p2Frames[2]?.match?.commonLetters).toBe('fgij');

    const singleFrame = tracePrototypePair(p2, 1);
    expect(singleFrame.length).toBe(1);
    expect(singleFrame[0]?.match?.commonLetters).toBe('fgij');
  });

  it('runs both policies via InventorySolver and executeSolver', () => {
    const p1Solver = new InventorySolver(CHECKSUM_POLICY);
    const p2Solver = new InventorySolver(PROTOTYPE_PAIR_POLICY);
    expect(p1Solver.policyLabel).toBe('Checksum Scan');
    expect(p2Solver.policyLabel).toBe('Prototype Pair');
    expect(String(executeSolver(p1Solver, EXAMPLE_PART1_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(String(executeSolver(p2Solver, EXAMPLE_PART2_INPUT).answer)).toBe(EXAMPLE_PART2_ANSWER);
    expect(p1Solver.trace(p1Solver.parse(EXAMPLE_PART1_INPUT)).length).toBe(7);
    expect(p2Solver.trace(p2Solver.parse(EXAMPLE_PART2_INPUT), { maxSteps: 2 }).length).toBe(2);
  });

  it('rejects invalid inventories, malformed box IDs, and invalid trace limits', () => {
    expect(() => new BoxInventory([])).toThrow(RangeError);
    expect(() => parseBoxInventory('  \n  ')).toThrow(RangeError);
    expect(() => parseBoxInventory('abcdef\nabCdef')).toThrow(SyntaxError);
    expect(() => parseBoxInventory('ab-cd')).toThrow(SyntaxError);
    expect(() => findPrototypeBoxPair(parseBoxInventory('abcde'))).toThrow(RangeError);
    expect(() => findPrototypeBoxPair(parseBoxInventory('abc\nabcd'))).toThrow(RangeError);
    expect(() => findPrototypeBoxPair(parseBoxInventory('abcde\nvwxyz'))).toThrow(RangeError);
    const inv = parseBoxInventory(EXAMPLE_PART1_INPUT);
    expect(() => traceChecksum(inv, 0)).toThrow(RangeError);
    expect(() => tracePrototypePair(parseBoxInventory(EXAMPLE_PART2_INPUT), -1)).toThrow(RangeError);
  });
});
