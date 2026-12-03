import { describe, expect, it } from 'vitest';
import {
  analyzeDisk,
  buildDiskBits,
  DiskDefragSolver,
  labelConnectedRegions,
  REGION_COUNT_POLICY,
  unpackRowBytesToBits,
  USED_SQUARES_POLICY,
} from './disk';
import { DEFAULT_MAX_TRACE_STEPS, DISK_GRID_SIZE } from './types';

const EXAMPLE_TOP_LEFT_8X8 = [
  '##.#.#..',
  '.#.#.#.#',
  '....#.#.',
  '#.#.##.#',
  '.##.#...',
  '##..#..#',
  '.#...#..',
  '##.#.##.',
];

function gridFromRows(rows: readonly string[]): Uint8Array {
  const size = rows.length;
  const bits = new Uint8Array(size * size);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) bits[r * size + c] = rows[r]![c] === '#' ? 1 : 0;
  }
  return bits;
}

function bfsRegionOracle(bits: Uint8Array, size: number): { count: number; labels: Int32Array } {
  const labels = new Int32Array(size * size).fill(-1);
  let count = 0;
  for (let i = 0; i < size * size; i += 1) {
    if (bits[i] !== 1 || labels[i] !== -1) continue;
    const queue = [i];
    labels[i] = count;
    for (let head = 0; head < queue.length; head += 1) {
      const cur = queue[head]!;
      const r = Math.floor(cur / size);
      const c = cur % size;
      const neighbors = [
        r > 0 ? cur - size : -1,
        r + 1 < size ? cur + size : -1,
        c > 0 ? cur - 1 : -1,
        c + 1 < size ? cur + 1 : -1,
      ];
      for (const next of neighbors) {
        if (next >= 0 && bits[next] === 1 && labels[next] === -1) {
          labels[next] = count;
          queue.push(next);
        }
      }
    }
    count += 1;
  }
  return { count, labels };
}

describe('unpackRowBytesToBits', () => {
  it('unpacks 16 bytes high-bit-first and returns used bit count', () => {
    const bytes = new Uint8Array([0xa0, 0xc2, 0x01, ...new Array<number>(13).fill(0)]);
    const target = new Uint8Array(256);
    const used = unpackRowBytesToBits(bytes, target, 128);
    expect(used).toBe(6);
    expect(Array.from(target.slice(128, 144))).toEqual([1, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0]);
    expect(target[144 + 7]).toBe(1);
  });

  it('rejects non-16-byte hashes', () => {
    expect(() => unpackRowBytesToBits(new Uint8Array(15), new Uint8Array(128), 0)).toThrow(/16/);
  });
});

describe('buildDiskBits & analyzeDisk', () => {
  it('matches the flqrgnkx top-left 8x8 bitmap, 8108 used squares, and 1242 regions', () => {
    const { bits, usedCount, rowUsedCounts } = buildDiskBits('flqrgnkx');
    expect(usedCount).toBe(8108);
    expect(rowUsedCounts.length).toBe(DISK_GRID_SIZE);
    const topLeft = Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 8 }, (__, c) => (bits[r * DISK_GRID_SIZE + c] === 1 ? '#' : '.')).join(''),
    );
    expect(topLeft).toEqual(EXAMPLE_TOP_LEFT_8X8);
    const analysis = analyzeDisk('flqrgnkx');
    expect(analysis.size).toBe(128);
    expect(analysis.usedCount).toBe(8108);
    expect(analysis.regionCount).toBe(1242);
  });
});

describe('labelConnectedRegions vs BFS oracle', () => {
  const cases: ReadonlyArray<{ readonly name: string; readonly rows: readonly string[]; readonly expected: number }> = [
    { name: 'empty grid', rows: ['...', '...', '...'], expected: 0 },
    { name: 'all-used grid', rows: ['###', '###', '###'], expected: 1 },
    { name: 'diagonal-only cells are distinct', rows: ['#.#', '.#.', '#.#'], expected: 5 },
    { name: 'U-shaped bridge merges into 1 region', rows: ['#.#', '#.#', '###'], expected: 1 },
    { name: 'mixed clusters', rows: ['##.#', '#..#', '..##', '.#..'], expected: 3 },
  ];

  it.each(cases)('handles $name', ({ rows, expected }) => {
    const bits = gridFromRows(rows);
    const size = rows.length;
    const { regionIds, regionCount } = labelConnectedRegions(bits, size);
    const oracle = bfsRegionOracle(bits, size);
    expect(regionCount).toBe(expected);
    expect(regionCount).toBe(oracle.count);
    for (let i = 0; i < bits.length; i += 1) {
      if (bits[i] === 0) expect(regionIds[i]).toBe(-1);
      else expect(regionIds[i]).toBe(oracle.labels[i]);
    }
  });
});

describe('DiskDefragSolver & metric policies', () => {
  it('solves Part 1 and Part 2 for flqrgnkx', () => {
    const part1 = new DiskDefragSolver(USED_SQUARES_POLICY);
    const part2 = new DiskDefragSolver(REGION_COUNT_POLICY);
    const parsed = part1.parse('flqrgnkx');
    expect(part1.mode).toBe('used-squares');
    expect(part2.mode).toBe('region-count');
    expect(part1.solve(parsed)).toBe(8108);
    expect(part2.solve(parsed)).toBe(1242);
  });

  it('produces bounded trace frames with default and custom maxSteps for both policies', () => {
    const part1 = new DiskDefragSolver(USED_SQUARES_POLICY);
    const part2 = new DiskDefragSolver(REGION_COUNT_POLICY);
    const parsed = part1.parse('flqrgnkx');

    const defaultFrames = part1.trace(parsed);
    expect(defaultFrames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultFrames[0]!.rowsRevealed).toBe(1);
    const last1 = defaultFrames[defaultFrames.length - 1]!;
    expect(last1.rowsRevealed).toBe(128);
    expect(last1.usedSoFar).toBe(8108);
    expect(last1.regionsRevealed).toBe(1242);
    expect(last1.summary).toContain('8108');

    const customFrames = part2.trace(parsed, { maxSteps: 4 });
    expect(customFrames).toHaveLength(4);
    const last2 = customFrames[customFrames.length - 1]!;
    expect(last2.mode).toBe('region-count');
    expect(last2.regionsRevealed).toBe(1242);
    expect(last2.summary).toContain('1242');
  });

  it('rejects invalid maxSteps in trace', () => {
    const solver = new DiskDefragSolver(USED_SQUARES_POLICY);
    const parsed = solver.parse('flqrgnkx');
    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(parsed, { maxSteps: -2 })).toThrow(RangeError);
    expect(() => solver.trace(parsed, { maxSteps: 1.5 })).toThrow(RangeError);
  });
});
