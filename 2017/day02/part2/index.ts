import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 2,
    part: 2,
    title: 'Corruption Checksum',
    puzzleUrl: 'https://adventofcode.com/2017/day/2#part2',
    summary:
      'Find the unique evenly divisible pair of numbers in each spreadsheet row, divide the larger by the smaller, and sum the quotients.',
    algorithmSummary:
      'Parse whitespace-delimited positive integers into immutable rows and locate the unique ordered pair (a, b) per row with a mod b === 0.',
    complexity: 'O(R * C^2) time and O(R * C) space for R rows and C columns',
  },
  exampleInput: '5 9 2 8\n9 4 7 3\n3 8 6 5',
  exampleAnswer: '9',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
