import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'abcde fghij',
  'abcde xyz ecdab',
  'a ab abc abd abf abj',
  'iiii oiii ooii oooi oooo',
  'oiii ioii iioi iiio',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 4,
    part: 2,
    title: 'High-Entropy Passphrases',
    puzzleUrl: 'https://adventofcode.com/2017/day/4#part2',
    summary:
      'Count how many candidate passphrases contain zero words that are anagrams of any other word on the same line.',
    algorithmSummary:
      'Canonicalize each word by sorting its letters and accept lines where every sorted signature appears at most once.',
    complexity: 'O(N * L log L) time and O(W) auxiliary space per passphrase',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
