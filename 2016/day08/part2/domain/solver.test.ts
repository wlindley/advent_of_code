import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const LETTER_L_PROGRAM = [
  'rect 4x1',
  'rotate column x=1 by 5',
  'rotate column x=2 by 5',
  'rotate column x=3 by 5',
  'rect 1x6',
].join('\n');

describe('2016 Day 8 Part 2 solver', () => {
  it('uses decode-code mode on 50x6 screen and decodes canonical 5x6 glyphs', () => {
    expect(solver.mode).toBe('decode-code');
    expect(solver.width).toBe(50);
    expect(solver.height).toBe(6);
    expect(executeSolver(solver, LETTER_L_PROGRAM).answer).toBe('L');

    const instructions = solver.parse(LETTER_L_PROGRAM);
    const frames = solver.trace(instructions, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.decodedPreview).toBe('L         ');
  });
});
