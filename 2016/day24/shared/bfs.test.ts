import { describe, expect, it } from 'vitest';
import { computePairwisePaths } from './bfs';
import { parseDuctMap } from './parser';

const EXAMPLE = [
  '###########',
  '#0.1.....2#',
  '#.#######.#',
  '#4.......3#',
  '###########',
].join('\n');

describe('computePairwisePaths', () => {
  it('computes exact shortest distances and cell paths for the official example', () => {
    const map = parseDuctMap(EXAMPLE);
    const { distances, paths } = computePairwisePaths(map);

    expect(distances).toEqual([
      [0, 2, 8, 10, 2],
      [2, 0, 6, 8, 4],
      [8, 6, 0, 2, 10],
      [10, 8, 2, 0, 8],
      [2, 4, 10, 8, 0],
    ]);

    const cell0 = 1 * map.cols + 1;
    const cell4 = 3 * map.cols + 1;
    expect(paths[0]![0]).toEqual([cell0]);
    expect(paths[0]![4]).toEqual([cell0, 2 * map.cols + 1, cell4]);
    expect(paths[0]![3]!.length).toBe(distances[0]![3]! + 1);
    expect(paths[0]![3]![0]).toBe(cell0);
    expect(paths[0]![3]![paths[0]![3]!.length - 1]).toBe(3 * map.cols + 9);
    expect(Object.isFrozen(distances)).toBe(true);
    expect(Object.isFrozen(paths)).toBe(true);
  });

  it('handles open-border grids and single-POI maps without throwing', () => {
    const open = parseDuctMap('0..\n##.\n..1');
    const result = computePairwisePaths(open);
    expect(result.distances[0]![1]).toBe(4);
    expect(result.paths[0]![1]).toEqual([0, 1, 2, 5, 8]);

    const single = parseDuctMap('0');
    const singleResult = computePairwisePaths(single);
    expect(singleResult.distances).toEqual([[0]]);
    expect(singleResult.paths).toEqual([[[0]]]);
  });

  it('throws when a point of interest is unreachable behind walls', () => {
    const blocked = parseDuctMap([
      '#####',
      '#0#1#',
      '#####',
    ].join('\n'));
    expect(() => computePairwisePaths(blocked)).toThrow(/unreachable/i);
  });
});
