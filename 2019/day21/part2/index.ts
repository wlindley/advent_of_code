import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_SPRINGDROID_PROGRAM } from '../shared';
import { solver } from './domain';
import { Visualizer } from './viz/Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 21,
    part: 2,
    title: 'Springdroid Adventure',
    puzzleUrl: 'https://adventofcode.com/2019/day/21#part2',
    summary:
      'Program an Intcode springdroid in RUN mode using nine lookahead hull sensors (A–I) to defer premature jumps and safely cross multi-gap hulls.',
    algorithmSummary:
      'Encode J = !(A && B && C) && D && (E || H) in eight Springscript instructions, execute the Intcode VM via an O(1) ASCII/damage I/O channel, and extract the hull damage value.',
    complexity: 'O(I) time for I Intcode VM execution steps with <= 15 Springscript instructions',
  },
  exampleInput: EXAMPLE_SPRINGDROID_PROGRAM,
  exampleAnswer: '114084',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer,
};
