import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 17 Part 1 solver', () => {
  it('configures shortest-path mode and solves trimmed AoC examples', () => {
    expect(solver.mode).toBe('shortest');
    expect(executeSolver(solver, ' ihgpwlah\n').answer).toBe('DDRRRD');
    expect(executeSolver(solver, 'kglvqrro').answer).toBe('DDUDRLRRUDRD');
    expect(executeSolver(solver, 'ulqzkmiv').answer).toBe('DRURDRUDDLLDLUURRDULRLDUUDDDRR');
  });

  it('produces step-by-step trace frames from (0,0) to (3,3)', () => {
    const passcode = solver.parse('kglvqrro');
    const frames = solver.trace(passcode);
    expect(frames).toHaveLength(13);
    expect(frames[0]!.x).toBe(0);
    expect(frames[0]!.y).toBe(0);
    expect(frames[0]!.direction).toBeNull();
    expect(frames[12]!.x).toBe(3);
    expect(frames[12]!.y).toBe(3);
    expect(frames[12]!.atVault).toBe(true);
    expect(frames[12]!.pathSoFar).toBe('DDUDRLRRUDRD');
  });
});
