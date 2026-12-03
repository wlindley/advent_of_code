import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'qzmt-zixmtkozy-ivhz-343[zimth]',
  'totally-real-room-200[decoy]',
  'mnqsgonkd-naidbs-rsnqzfd-27[ndsqa]',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 4,
    part: 2,
    title: 'Security Through Obscurity',
    puzzleUrl: 'https://adventofcode.com/2016/day/4',
    summary:
      'Decrypt real room names by rotating each letter forward by its sector ID modulo 26 and locate the North Pole object storage room.',
    algorithmSummary:
      'Filter real rooms via checksum verification, Caesar-shift each name by sectorId % 26 (dashes to spaces), and select the unique match via createDecryptedSearchPolicy.',
    complexity: 'O(N * L) time and O(N) parsed storage for N rooms of average name length L',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '27',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
