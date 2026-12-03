import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 5,
    part: 2,
    title: 'How About a Nice Game of Chess?',
    puzzleUrl: 'https://adventofcode.com/2016/day/5',
    summary:
      'Find MD5 hashes of "<doorId><index>" starting with five hex zeros where the sixth hex digit selects an unfilled slot (0-7) and the seventh supplies the password character.',
    algorithmSummary:
      'Zero-allocation single-block MD5 loop via shared/core md5AsciiSingleBlock + writeDecimalAscii, checking (out[0] & 0x00f0ffff) === 0 and filling unique slots 0..7 under POSITIONAL_PASSWORD_POLICY.',
    complexity:
      'O(N) MD5 compressions until all 8 slots are filled; O(1) working memory during solve',
  },
  exampleInput: 'abc',
  exampleAnswer: '05ace8e3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
