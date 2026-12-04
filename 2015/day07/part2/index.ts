import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 7,
    part: 2,
    title: 'Some Assembly Required',
    puzzleUrl: 'https://adventofcode.com/2015/day/7#part2',
    summary:
      'Feed the Part 1 signal from wire a into wire b, reset all other wires, and compute the new signal on wire a.',
    algorithmSummary:
      'Evaluate the DAG once for wire a, construct an immutable circuit with wire b overridden to that literal signal, and re-evaluate in O(V + E) time.',
    complexity: 'O(V + E) time and space, O(min(V, 240)) trace frames',
  },
  exampleInput: [
    '123 -> x',
    '456 -> b',
    'x AND b -> d',
    'x OR b -> e',
    'x LSHIFT 2 -> f',
    'b RSHIFT 2 -> g',
    'NOT x -> h',
    'NOT b -> i',
    'i -> a',
  ].join('\n'),
  exampleAnswer: '456',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
