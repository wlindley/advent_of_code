import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'set a 1',
  'add a 2',
  'mul a a',
  'mod a 5',
  'snd a',
  'set a 0',
  'rcv a',
  'jgz a -1',
  'set a 1',
  'jgz a -2',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 18,
    part: 1,
    title: 'Duet',
    puzzleUrl: 'https://adventofcode.com/2017/day/18',
    summary:
      'Execute single-VM sound assembly instructions using exact integer registers and report the first frequency recovered by a non-zero rcv.',
    algorithmSummary:
      'Simulate a BigInt-backed Duet VM with total opcode dispatch until the first non-zero rcv recovers lastSound, while pre-building the dual-channel policy in shared/.',
    complexity: 'O(T) time and O(P + R) space for T executed steps, P instructions, and R registers',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
