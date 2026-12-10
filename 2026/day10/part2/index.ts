import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '###################', '#@#...#@....#@....#', '#.#.#.#.###.#.#####', '#...#.#.#.#.#.#...#', '#.#####.#.#.#.#.#.#', '#....S#...#S#...#S#', '###################',
  '',
  '#########################', '#@..#.#@....#@..#.#@....#', '#.###.#.#####.#.#.#####.#', '#.....#.#...#.#.#.#.#...#', '#####.#.#.###.###.#.#.###', '#....S#....S#....S#....S#', '#########################',
  '',
  '#########################', '#@..#...#@....#.#@......#', '#.#.#.#.#.#####.#.#.#####', '#.#...#.#.#.....#.#.....#', '#.#######.#.###.#.#####.#', '#...#...#.#...#.#.#...#.#', '#.#.#.###.###.#.#.###.#.#', '#.#....S#.....#S#...#..S#', '#########################',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 10,
    part: 2,
    title: 'Icy Expanse',
    puzzleUrl: 'https://adventofcode.com/2026/day/10#part2',
    summary:
      'Broadcast simultaneous directional instructions so all robots in each maze region occupy shelters at once, and multiply the minimum broadcast counts together.',
    algorithmSummary:
      'Zero-churn Part 2 policy (BROADCAST_ROUTING_POLICY in 2026/day10/part2/domain/) reusing IceExpanseSolver and IceExpanseVisualizer with zero edits to shared/ or part1/: extracts isolated sub-maze automata and runs Bucket A* with exact backward-BFS pairwise pattern database (PDB) heuristics.',
    complexity: 'O(N_i * N_j) pairwise PDB precomputation plus Bucket A* search per region',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '11424',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
