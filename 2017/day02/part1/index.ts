import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 2,
    part: 1,
    title: 'Corruption Checksum',
    puzzleUrl: 'https://adventofcode.com/2017/day/2',
    summary:
      'Compute the spreadsheet checksum by summing the difference between the largest and smallest value in each row.',
    algorithmSummary:
      'Parse whitespace-delimited integers into immutable rows and scan each row once to track its minimum and maximum values.',
    complexity: 'O(R * C) time and O(R * C) space for R rows and C columns',
  },
  exampleInput: '5 1 9 5\n7 5 3\n2 4 6 8',
  exampleAnswer: '18',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
