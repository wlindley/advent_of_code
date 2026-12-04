import { describe, expect, it } from 'vitest';
import { md5Hex } from '../../../shared/core';
import {
  LONGEST_PATH_LENGTH_POLICY,
  SHORTEST_PATH_POLICY,
  VaultNavigatorSolver,
} from './vault';

describe('SHORTEST_PATH_POLICY', () => {
  it('finds the shortest vault paths for all official AoC examples', () => {
    expect(SHORTEST_PATH_POLICY.mode).toBe('shortest');
    expect(SHORTEST_PATH_POLICY.solve('ihgpwlah').answer).toBe('DDRRRD');
    expect(SHORTEST_PATH_POLICY.solve('kglvqrro').answer).toBe('DDUDRLRRUDRD');
    expect(SHORTEST_PATH_POLICY.solve('ulqzkmiv').answer).toBe('DRURDRUDDLLDLUURRDULRLDUUDDDRR');
  });

  it('throws when no open path reaches the vault', () => {
    expect(() => SHORTEST_PATH_POLICY.solve('hijkl')).toThrow(/no open path/i);
  });
});

describe('LONGEST_PATH_LENGTH_POLICY', () => {
  it('finds the longest vault path lengths for all official AoC examples', () => {
    expect(LONGEST_PATH_LENGTH_POLICY.mode).toBe('longest');
    expect(LONGEST_PATH_LENGTH_POLICY.solve('ihgpwlah').answer).toBe(370);
    expect(LONGEST_PATH_LENGTH_POLICY.solve('kglvqrro').answer).toBe(492);
    expect(LONGEST_PATH_LENGTH_POLICY.solve('ulqzkmiv').answer).toBe(830);
  });

  it('throws when no open path reaches the vault', () => {
    expect(() => LONGEST_PATH_LENGTH_POLICY.solve('hijkl')).toThrow(/no open path/i);
  });
});

describe('VaultNavigatorSolver', () => {
  it('exposes policy mode, parses, and solves for shortest and longest policies', () => {
    const shortSolver = new VaultNavigatorSolver(SHORTEST_PATH_POLICY);
    const longSolver = new VaultNavigatorSolver(LONGEST_PATH_LENGTH_POLICY);

    expect(shortSolver.mode).toBe('shortest');
    expect(longSolver.mode).toBe('longest');
    expect(shortSolver.parse('  ihgpwlah\n')).toBe('ihgpwlah');
    expect(shortSolver.solve('ihgpwlah')).toBe('DDRRRD');
    expect(longSolver.solve('ihgpwlah')).toBe(370);
  });

  it('produces frozen step-by-step trace frames from (0,0) to (3,3)', () => {
    const solver = new VaultNavigatorSolver(SHORTEST_PATH_POLICY);
    const frames = solver.trace('ihgpwlah');

    expect(frames).toHaveLength(7);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);
    expect(Object.isFrozen(frames[0]!.doors)).toBe(true);

    expect(frames[0]).toMatchObject({
      step: 0,
      totalSteps: 6,
      x: 0,
      y: 0,
      direction: null,
      pathSoFar: '',
      hashPrefix: md5Hex('ihgpwlah').slice(0, 4),
      atVault: false,
      reachedCount: 1,
    });
    expect(frames[0]!.doors.up).toBe(false);
    expect(frames[0]!.doors.left).toBe(false);
    expect(frames[0]!.exploredStates).toBeGreaterThan(0);

    expect(frames[6]).toMatchObject({
      step: 6,
      totalSteps: 6,
      x: 3,
      y: 3,
      direction: 'D',
      pathSoFar: 'DDRRRD',
      hashPrefix: md5Hex('ihgpwlahDDRRRD').slice(0, 4),
      atVault: true,
    });
  });

  it('samples long traces with maxSteps while preserving endpoints and validating options', () => {
    const shortSolver = new VaultNavigatorSolver(SHORTEST_PATH_POLICY);
    const allDefault = shortSolver.trace('kglvqrro', {});
    expect(allDefault).toHaveLength(13);

    const longSolver = new VaultNavigatorSolver(LONGEST_PATH_LENGTH_POLICY);
    const sampled = longSolver.trace('ihgpwlah', { maxSteps: 10 });
    expect(sampled).toHaveLength(10);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[0]!.atVault).toBe(false);
    expect(sampled[9]!.step).toBe(370);
    expect(sampled[9]!.atVault).toBe(true);

    const single = shortSolver.trace('ihgpwlah', { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.atVault).toBe(true);

    expect(() => shortSolver.trace('ihgpwlah', { maxSteps: 0 })).toThrow(RangeError);
    expect(() => shortSolver.trace('ihgpwlah', { maxSteps: -2 })).toThrow(RangeError);
  });
});
