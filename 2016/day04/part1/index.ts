import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'aaaaa-bbb-z-y-x-123[abxyz]',
  'a-b-c-d-e-f-g-h-987[abcde]',
  'not-a-real-room-404[oarel]',
  'totally-real-room-200[decoy]',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 4,
    part: 1,
    title: 'Security Through Obscurity',
    puzzleUrl: 'https://adventofcode.com/2016/day/4',
    summary:
      'Filter real room records whose five-letter checksum matches the top five most frequent letters (ties broken alphabetically) and sum their sector IDs.',
    algorithmSummary:
      'Parse <name>-<sector>[<checksum>] entries, tally letter frequencies via countFrequencies, rank descending by count then ascending by letter, and sum valid sector IDs under SUM_REAL_SECTORS_POLICY.',
    complexity: 'O(N * L) time and O(N) parsed storage for N rooms of average name length L',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '1514',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
