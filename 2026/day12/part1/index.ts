import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'Room "T":', '', '92tt9', '2929t', 'TTt2T', 'ttt29', '99t9t', '', '##.##', '##..#', '..#..', '#...#', '##.##', '', '',
  'Room "t":', '', 't9tt9', '9t2tt', 't9t9t', 'tt22t', '9tt29', '', '##.##', '##..#', '..#..', '#..##', '##.##', '', '',
  'Room "9":', '', '92229', 'ttt9t', 't2ttt', 't9t29', '9tt9t', '', '##.##', '###.#', '..#..', '#.###', '##.##', '', '',
  'Room "2":', '', '92299', '222t2', '222t2', '9t222', '29229', '', '##.##', '#..##', '..#..', '##..#', '##.##',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 12,
    part: 1,
    title: 'Unfathomable Workshop',
    puzzleUrl: 'https://adventofcode.com/2026/day/12',
    summary:
      'Find the fewest steps from any leftmost-column space to any rightmost-column space after 8 recursive expansions and mundane deployment.',
    algorithmSummary:
      'Hierarchical 4-portal shortest-path DP (WorkshopSolver + PART1_WORKSHOP_POLICY in 2026/day12/shared/): computes mundane doorway BFS tables, verifies center-portal isolation via DisjointSet, and inductively lifts BigInt doorway distances via MinHeap Dijkstra across 9 levels, paired with an interactive HiDPI subroom portal canvas.',
    complexity: 'O(K * R * N^2 log N + R * M^2) across K expansions, R room types, N recursive and M mundane sizes',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '19472200',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
