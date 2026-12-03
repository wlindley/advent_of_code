import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Recursive Circus',
    puzzleUrl: 'https://adventofcode.com/2017/day/7',
    summary:
      'Find the unique root program at the base of a weighted dependency tower where every other program rests on another disc.',
    algorithmSummary:
      'Index parent pointers for every referenced child, verify a single parentless root with full reachability, and precompute subtree weights.',
    complexity: 'O(N) time and O(N) space for N programs and dependency edges',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'tknk',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
