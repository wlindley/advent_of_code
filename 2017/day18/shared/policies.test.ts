import { describe, expect, it } from 'vitest';
import { DUAL_CHANNEL_POLICY, DuetSolver, SOUND_RECOVERY_POLICY } from './policies';

const PART1_EXAMPLE = [
  'set a 1', 'add a 2', 'mul a a', 'mod a 5', 'snd a',
  'set a 0', 'rcv a', 'jgz a -1', 'set a 1', 'jgz a -2',
].join('\n');

const PART2_EXAMPLE = [
  'snd 1', 'snd 2', 'snd p', 'rcv a', 'rcv b', 'rcv c', 'rcv d',
].join('\n');

describe('2017 Day 18 DuetSolver & execution policies', () => {
  it('solves both policies and validates mode and budget', () => {
    const soundSolver = new DuetSolver(SOUND_RECOVERY_POLICY);
    const dualSolver = new DuetSolver(DUAL_CHANNEL_POLICY);
    expect(soundSolver.mode).toBe('sound');
    expect(dualSolver.mode).toBe('dual');
    expect(soundSolver.solve(soundSolver.parse(PART1_EXAMPLE))).toBe(4n);
    expect(dualSolver.solve(dualSolver.parse(PART2_EXAMPLE))).toBe(3n);

    const cappedSolver = new DuetSolver(SOUND_RECOVERY_POLICY, 3);
    expect(() => cappedSolver.solve(soundSolver.parse('jgz 1 0'))).toThrow(/budget/i);
  });

  it('produces bounded trace frames across all boundary maxSteps options', () => {
    const soundSolver = new DuetSolver(SOUND_RECOVERY_POLICY);
    const dualSolver = new DuetSolver(DUAL_CHANNEL_POLICY);
    const p1 = soundSolver.parse(PART1_EXAMPLE);
    const p2 = dualSolver.parse(PART2_EXAMPLE);

    const f1Default = soundSolver.trace(p1);
    expect(f1Default[0]!.step).toBe(0);
    expect(f1Default[f1Default.length - 1]!.recoveredFrequency).toBe(4n);

    const f1Single = soundSolver.trace(p1, { maxSteps: 1 });
    expect(f1Single).toHaveLength(1);
    expect(f1Single[0]!.recoveredFrequency).toBe(4n);

    const f1Two = soundSolver.trace(p1, { maxSteps: 2 });
    expect(f1Two.map((f) => f.step)).toEqual([0, f1Two[1]!.totalSteps]);

    expect(soundSolver.trace(p1, { maxSteps: 4 })).toHaveLength(4);

    const f2Single = dualSolver.trace(p2, { maxSteps: 1 });
    expect(f2Single).toHaveLength(1);
    expect(f2Single[0]!.vms[1]!.sendCount).toBe(3);

    const f2Sampled = dualSolver.trace(p2, { maxSteps: 3 });
    expect(f2Sampled).toHaveLength(3);
    expect(f2Sampled[0]!.step).toBe(0);

    const f2All = dualSolver.trace(p2);
    expect(f2All.length).toBe(f2All[0]!.totalSteps + 1);

    expect(() => soundSolver.trace(p1, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => dualSolver.trace(p2, { maxSteps: -1 })).toThrow(RangeError);
  });
});
