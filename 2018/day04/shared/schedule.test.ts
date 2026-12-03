import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_GUARD_LOG,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  GuardSleepProfile,
  MINUTES_PER_HOUR,
  ReposeRecordSolver,
  STRATEGY_1_POLICY,
  STRATEGY_2_POLICY,
  buildSleepProfiles,
  extractSleepIntervals,
  parseGuardLog,
  selectByMostFrequentMinute,
  selectByTotalSleep,
  traceGuardSchedule,
} from './index';

function nextRand(state: { value: number }): number {
  state.value = (state.value * 1664525 + 1013904223) >>> 0;
  return state.value;
}

function buildRandomSchedule(seed: number): {
  readonly raw: string;
  readonly expectedPart1: number;
  readonly expectedPart2: number;
} {
  const rng = { value: seed };
  const guards = [7, 19, 42, 88];
  const tally = new Map<number, number[]>();
  const lines: string[] = [];

  for (let day = 1; day <= 10; day += 1) {
    const guardId = guards[nextRand(rng) % guards.length]!;
    const date = `1518-04-${String(day).padStart(2, '0')}`;
    const prevDate = `1518-04-${String(day - 1).padStart(2, '0')}`;
    const earlyShift = day > 1 && nextRand(rng) % 2 === 0;
    const shiftTs = earlyShift
      ? `${prevDate} 23:${String(55 + (nextRand(rng) % 5)).padStart(2, '0')}`
      : `${date} 00:00`;
    lines.push(`[${shiftTs}] Guard #${guardId} begins shift`);

    const s1 = 2 + (nextRand(rng) % 15);
    const e1 = s1 + 1 + (nextRand(rng) % 12);
    const s2 = e1 + 2 + (nextRand(rng) % 10);
    const e2 = s2 + 1 + (nextRand(rng) % 12);
    const pairs: [number, number][] = [[s1, e1], [s2, e2]];
    const counts = tally.get(guardId) ?? new Array<number>(60).fill(0);
    tally.set(guardId, counts);
    for (const [start, end] of pairs) {
      lines.push(`[${date} 00:${String(start).padStart(2, '0')}] falls asleep`);
      lines.push(`[${date} 00:${String(end).padStart(2, '0')}] wakes up`);
      for (let m = start; m < end; m += 1) counts[m]! += 1;
    }
  }

  for (let i = lines.length - 1; i > 0; i -= 1) {
    const j = nextRand(rng) % (i + 1);
    const tmp = lines[i]!;
    lines[i] = lines[j]!;
    lines[j] = tmp;
  }

  let best1Guard = -1;
  let best1Total = -1;
  let best1Minute = 0;
  let best2Guard = -1;
  let best2Peak = -1;
  let best2Minute = 0;
  for (const guardId of guards) {
    const counts = tally.get(guardId);
    if (!counts) continue;
    let total = 0;
    let maxMin = 0;
    for (let m = 0; m < 60; m += 1) {
      total += counts[m]!;
      if (counts[m]! > counts[maxMin]!) maxMin = m;
    }
    if (total > best1Total) {
      best1Total = total;
      best1Guard = guardId;
      best1Minute = maxMin;
    }
    if (counts[maxMin]! > best2Peak) {
      best2Peak = counts[maxMin]!;
      best2Guard = guardId;
      best2Minute = maxMin;
    }
  }
  return { raw: lines.join('\n'), expectedPart1: best1Guard * best1Minute, expectedPart2: best2Guard * best2Minute };
}

describe('2018 Day 4 Repose Record shared domain', () => {
  it('solves the official example for Strategy 1 and Strategy 2 in chronological and shuffled order', () => {
    const s1 = new ReposeRecordSolver(STRATEGY_1_POLICY);
    const s2 = new ReposeRecordSolver(STRATEGY_2_POLICY);
    expect(s1.policyLabel).toBe('Strategy 1 (Sleepiest Guard)');
    expect(s2.policyLabel).toBe('Strategy 2 (Most Frequent Minute)');
    expect(String(executeSolver(s1, EXAMPLE_GUARD_LOG).answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(String(executeSolver(s2, EXAMPLE_GUARD_LOG).answer)).toBe(EXAMPLE_PART2_ANSWER);

    const shuffled = EXAMPLE_GUARD_LOG.split('\n').reverse().join('\n');
    expect(String(executeSolver(s1, shuffled).answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(String(executeSolver(s2, shuffled).answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('attributes midnight sleep intervals to a guard whose shift starts at 23:58', () => {
    const raw = [
      '[1518-11-01 23:58] Guard #99 begins shift',
      '[1518-11-02 00:10] falls asleep',
      '[1518-11-02 00:15] wakes up',
    ].join('\n');
    const intervals = extractSleepIntervals(parseGuardLog(raw));
    expect(intervals).toEqual([{ guardId: 99, date: '1518-11-02', startMinute: 10, endMinute: 15 }]);
    const [profile] = buildSleepProfiles(intervals);
    expect(profile?.guardId).toBe(99);
    expect(profile?.totalMinutesAsleep).toBe(5);
    expect(profile?.peakMinute).toBe(10);
    expect(profile?.peakCount).toBe(1);
  });

  it('matches an independent brute-force oracle across 12 seeded random guard schedules', () => {
    const s1 = new ReposeRecordSolver(STRATEGY_1_POLICY);
    const s2 = new ReposeRecordSolver(STRATEGY_2_POLICY);
    for (let seed = 1; seed <= 12; seed += 1) {
      const { raw, expectedPart1, expectedPart2 } = buildRandomSchedule(seed * 7919);
      expect(s1.solve(s1.parse(raw))).toBe(expectedPart1);
      expect(s2.solve(s2.parse(raw))).toBe(expectedPart2);
    }
  });

  it('generates bounded trace frames with null selection at 0 intervals and live profiles thereafter', () => {
    const entries = parseGuardLog(EXAMPLE_GUARD_LOG);
    const frames = traceGuardSchedule(entries, selectByMostFrequentMinute, 4);
    expect(frames.map((f) => f.processedIntervals)).toEqual([0, 2, 4, 6]);
    expect(frames[0]?.selection).toBeNull();
    expect(frames[0]?.latestInterval).toBeNull();
    expect(frames[3]?.selection).toEqual({
      guardId: 99,
      minute: 45,
      minuteSleepCount: 3,
      totalMinutesAsleep: 30,
    });
    const solver = new ReposeRecordSolver(STRATEGY_1_POLICY);
    expect(solver.trace(entries).length).toBe(7);
    expect(solver.trace(entries, { maxSteps: 3 }).length).toBe(3);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(80);
    expect(MINUTES_PER_HOUR).toBe(60);
  });

  it('rejects malformed log lines, invalid timestamps, bad state transitions, and invalid profiles', () => {
    expect(() => parseGuardLog('  \n  ')).toThrow(RangeError);
    expect(() => parseGuardLog('not a timestamp')).toThrow(SyntaxError);
    expect(() => parseGuardLog('[1518-11-01 24:00] Guard #1 begins shift')).toThrow(RangeError);
    expect(() => parseGuardLog('[1518-11-01 00:60] Guard #1 begins shift')).toThrow(RangeError);
    expect(() => parseGuardLog('[1518-11-01 00:05] unknown action')).toThrow(SyntaxError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:05] falls asleep'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 00:05] falls asleep\n[1518-11-01 00:10] falls asleep'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 00:10] wakes up'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 01:05] falls asleep'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 00:05] falls asleep\n[1518-11-01 01:10] wakes up'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 00:05] falls asleep\n[1518-11-01 00:10] Guard #2 begins shift'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 00:10] falls asleep\n[1518-11-01 00:10] wakes up'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift\n[1518-11-01 00:10] falls asleep'))).toThrow(RangeError);
    expect(() => extractSleepIntervals(parseGuardLog('[1518-11-01 00:00] Guard #1 begins shift'))).toThrow(RangeError);
    expect(() => selectByTotalSleep([])).toThrow(RangeError);
    expect(() => selectByMostFrequentMinute([])).toThrow(RangeError);
    expect(() => traceGuardSchedule(parseGuardLog(EXAMPLE_GUARD_LOG), selectByTotalSleep, 0)).toThrow(RangeError);
    expect(() => new GuardSleepProfile(1, [0])).toThrow(RangeError);
  });
});
