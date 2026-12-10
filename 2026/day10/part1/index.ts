import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '###################',
  '#@#...#@....#@....#',
  '#.#.#.#.###.#.#####',
  '#...#.#.#.#.#.#...#',
  '#.#####.#.#.#.#.#.#',
  '#....S#...#S#...#S#',
  '###################',
  '',
  '#########################',
  '#@..#.#@....#@..#.#@....#',
  '#.###.#.#####.#.#.#####.#',
  '#.....#.#...#.#.#.#.#...#',
  '#####.#.#.###.###.#.#.###',
  '#....S#....S#....S#....S#',
  '#########################',
  '',
  '#########################',
  '#@..#...#@....#.#@......#',
  '#.#.#.#.#.#####.#.#.#####',
  '#.#...#.#.#.....#.#.....#',
  '#.#######.#.###.#.#####.#',
  '#...#...#.#...#.#.#...#.#',
  '#.#.#.###.###.#.#.###.#.#',
  '#.#....S#.....#S#...#..S#',
  '#########################',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 10,
    part: 1,
    title: 'Icy Expanse',
    puzzleUrl: 'https://adventofcode.com/2026/day/10',
    summary:
      'Find the minimum number of single-robot move instructions per isolated maze region to shelter every robot simultaneously, and multiply those minimums together.',
    algorithmSummary:
      'BFS all-pairs robot-to-shelter shortest distances paired with Hungarian min-cost bipartite matching and exact goal-swap collision-free move scheduling (IceExpanseSolver + INDIVIDUAL_ROUTING_POLICY in 2026/day10/shared/).',
    complexity: 'O(K * H * W + K * M^2) time and O(H * W + K * M) space per region',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '48384',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
