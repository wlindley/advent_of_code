import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_HANDSHAKE_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2020,
    day: 25,
    part: 1,
    title: 'Combo Breaker',
    puzzleUrl: 'https://adventofcode.com/2020/day/25',
    summary:
      'Reverse-engineer the RFID card and hotel door Diffie-Hellman loop sizes modulo 20201227 and compute their shared encryption key.',
    algorithmSummary:
      'Baby-Step Giant-Step (BSGS) discrete logarithm modulo prime 20201227 (stride 4,495 shared across both public keys) followed by exact BigInt modular exponentiation.',
    complexity: 'O(√P) time and O(√P) space for P = 20,201,227',
  },
  exampleInput: EXAMPLE_HANDSHAKE_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
