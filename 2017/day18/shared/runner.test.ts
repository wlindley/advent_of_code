import { describe, expect, it } from 'vitest';
import { parseDuetProgram } from './parser';
import { runDualChannel, runSoundRecovery } from './runner';
import type { DualScheduleMode } from './types';

const PART1_EXAMPLE = [
  'set a 1', 'add a 2', 'mul a a', 'mod a 5', 'snd a',
  'set a 0', 'rcv a', 'jgz a -1', 'set a 1', 'jgz a -2',
].join('\n');

const PART2_EXAMPLE = [
  'snd 1', 'snd 2', 'snd p', 'rcv a', 'rcv b', 'rcv c', 'rcv d',
].join('\n');

describe('2017 Day 18 Duet runners', () => {
  it('solves Part 1 and Part 2 official examples', () => {
    expect(runSoundRecovery(parseDuetProgram(PART1_EXAMPLE), 1000).recovered).toBe(4n);
    expect(runDualChannel(parseDuetProgram(PART2_EXAMPLE), 1000, 'lockstep').program1Sends).toBe(3n);
  });

  it('handles snd 0, rcv 0 no-op, negative rcv recovery, and Part 1 error cases', () => {
    expect(runSoundRecovery(parseDuetProgram('snd 0\nrcv 0\nrcv -3'), 100).recovered).toBe(0n);
    expect(() => runSoundRecovery(parseDuetProgram('rcv 1'), 100)).toThrow(/before any snd/i);
    expect(() => runSoundRecovery(parseDuetProgram('snd 5\nset a 1'), 100)).toThrow(/halted before/i);
    expect(() => runSoundRecovery(parseDuetProgram('jgz 1 0'), 10)).toThrow(/budget/i);
    expect(() => runSoundRecovery(parseDuetProgram('snd 1\nrcv 1'), 0)).toThrow(/positive integer/i);
  });

  it('rejects literal rcv in dual mode and enforces livelock budget', () => {
    expect(() => runDualChannel(parseDuetProgram('rcv 1'), 100, 'lockstep')).toThrow(/register/i);
    expect(() => runDualChannel(parseDuetProgram('jgz 1 0'), 10, 'lockstep')).toThrow(/budget/i);
  });

  it('handles full Part 2 termination matrix and lockstep fallback paths', () => {
    const bothHalted = runDualChannel(parseDuetProgram('snd 1\nsnd 2'), 100, 'lockstep');
    expect(bothHalted.program1Sends).toBe(2n);
    expect(bothHalted.vms.map((v) => v.status)).toEqual(['halted', 'halted']);

    const bothWaiting = runDualChannel(parseDuetProgram('rcv a'), 100, 'lockstep');
    expect(bothWaiting.program1Sends).toBe(0n);
    expect(bothWaiting.vms.map((v) => v.status)).toEqual(['waiting', 'waiting']);

    const oneHaltedOneWaiting = runDualChannel(
      parseDuetProgram('jgz p 2\njgz 1 2\nrcv a'),
      100,
      'lockstep',
    );
    expect(oneHaltedOneWaiting.vms.map((v) => v.status)).toEqual(['halted', 'waiting']);

    const drainProgram = parseDuetProgram([
      'jgz p 4', 'snd 10', 'snd 20', 'jgz 1 99',
      'rcv a', 'snd a', 'rcv a', 'snd a', 'rcv a',
    ].join('\n'));
    const drained = runDualChannel(drainProgram, 100, 'greedy-p0');
    expect(drained.program1Sends).toBe(2n);
    expect(drained.vms.map((v) => v.status)).toEqual(['halted', 'waiting']);

    expect(runDualChannel(parseDuetProgram('jgz p 99\nsnd 1\nsnd 2'), 100, 'lockstep').program1Sends).toBe(0n);
    expect(runDualChannel(parseDuetProgram('jgz p 2\njgz 1 99\nsnd 1\nsnd 2'), 100, 'lockstep').program1Sends).toBe(2n);
  });

  it('produces identical Part 2 send counts across all schedule modes (KPN confluence)', () => {
    const prog = parseDuetProgram([
      'set a p', 'add a 1', 'snd a', 'snd 99', 'rcv b', 'rcv c',
      'jgz b 2', 'jgz 1 3', 'mul c 2', 'snd c',
    ].join('\n'));
    const schedules: DualScheduleMode[] = ['lockstep', 'greedy-p0', 'greedy-p1'];
    const results = schedules.map((s) => runDualChannel(prog, 1000, s).program1Sends);
    expect(results).toEqual([3n, 3n, 3n]);
  });
});
