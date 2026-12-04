import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { PasswordExpirationSolver } from './solver';

describe('PasswordExpirationSolver', () => {
  it('solves single and multi-rotation passwords and executes via executeSolver', () => {
    const part1 = new PasswordExpirationSolver(1);
    expect(part1.rotations).toBe(1);
    expect(Object.isFrozen(part1)).toBe(true);
    expect(part1.parse('  abcdefgh \n')).toBe('abcdefgh');
    expect(executeSolver(part1, 'abcdefgh').answer).toBe('abcdffaa');
    expect(executeSolver(part1, 'ghijklmn').answer).toBe('ghjaabcc');

    const part2 = new PasswordExpirationSolver(2);
    expect(executeSolver(part2, 'abcdefgh').answer).toBe('abcdffbb');
  });

  it('produces bounded trace steps with default and custom maxSteps', () => {
    const solver = new PasswordExpirationSolver(1);
    const defaultTrace = solver.trace('abcdefgh');
    expect(defaultTrace.length).toBeLessThanOrEqual(120);
    expect(defaultTrace[0]?.event).toBe('start');
    expect(defaultTrace.at(-1)?.audit.password).toBe('abcdffaa');

    const compactTrace = solver.trace('abcdefgh', { maxSteps: 10 });
    expect(compactTrace).toHaveLength(10);
    expect(compactTrace.at(-1)?.audit.password).toBe('abcdffaa');
  });

  it('rejects invalid rotations and invalid trace/input values', () => {
    expect(() => new PasswordExpirationSolver(0)).toThrow(RangeError);
    expect(() => new PasswordExpirationSolver(-2)).toThrow(RangeError);
    expect(() => new PasswordExpirationSolver(1.5)).toThrow(RangeError);

    const solver = new PasswordExpirationSolver(1);
    expect(() => solver.parse('bad')).toThrow(/8-letter lowercase/);
    expect(() => solver.trace('abcdefgh', { maxSteps: 0 })).toThrow(RangeError);
  });
});
