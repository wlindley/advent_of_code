import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'pbga (66)',
  'xhth (57)',
  'ebii (61)',
  'havc (66)',
  'ktlj (57)',
  'fwft (72) -> ktlj, cntj, xhth',
  'qoyq (66)',
  'padx (45) -> pbga, havc, qoyq',
  'tknk (41) -> ugml, padx, fwft',
  'jptl (61)',
  'ugml (68) -> gyxo, ebii, jptl',
  'gyxo (61)',
  'cntj (57)',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 7,
    part: 2,
    title: 'Recursive Circus',
    puzzleUrl: 'https://adventofcode.com/2017/day/7#part2',
    summary:
      'Locate the single program whose weight unbalances the recursive tower and determine what its corrected weight must be.',
    algorithmSummary:
      'Compute post-order subtree weights across the validated tree, then descend top-down via countFrequencies (with 2-child disambiguation) to the deepest unbalanced node.',
    complexity: 'O(N) time and O(N) space for N programs',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '60',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
