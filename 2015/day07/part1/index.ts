import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 7,
    part: 1,
    title: 'Some Assembly Required',
    puzzleUrl: 'https://adventofcode.com/2015/day/7',
    summary:
      'Simulate a directed acyclic network of 16-bit bitwise logic gates and determine the resulting signal on wire a.',
    algorithmSummary:
      'Parse instructions into polymorphic frozen gates, topologically sort wire dependencies via DirectedGraph, and evaluate signals once in O(V + E) time.',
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
  exampleAnswer: '65079',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
