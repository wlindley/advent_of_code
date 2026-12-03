import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 5,
    part: 1,
    title: 'How About a Nice Game of Chess?',
    puzzleUrl: 'https://adventofcode.com/2016/day/5',
    summary:
      'Find the first eight MD5 hashes of "<doorId><index>" starting with five hex zeros and assemble their sixth hex digits in order.',
    algorithmSummary:
      'Zero-allocation single-block MD5 loop via shared/core md5AsciiSingleBlock + writeDecimalAscii, checking (out[0] & 0x00f0ffff) === 0 and extracting the 6th nibble under SEQUENTIAL_PASSWORD_POLICY.',
    complexity: 'O(N) MD5 compressions until 8 matching digests are found; O(1) working memory during solve',
  },
  exampleInput: 'abc',
  exampleAnswer: '18f47a30',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
