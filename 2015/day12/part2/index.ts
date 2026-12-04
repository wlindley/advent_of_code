import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 12,
    part: 2,
    title: 'JSAbacusFramework.io',
    puzzleUrl: 'https://adventofcode.com/2015/day/12#part2',
    summary:
      'Sum every numeric value in the JSON accounting document while ignoring any object (and its children) having property value "red".',
    algorithmSummary:
      'Reuse the iterative JSON ledger traversal with IGNORE_RED_OBJECTS_POLICY pruning objects containing value "red" while preserving arrays.',
    complexity: 'O(N) time over N JSON nodes, O(D) stack space for nesting depth D',
  },
  exampleInput: '[1,{"c":"red","b":2},3,{"a":4,"d":-1}]',
  exampleAnswer: '7',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
