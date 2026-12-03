export const MINUTES_PER_HOUR = 60;
export const DEFAULT_MAX_TRACE_STEPS = 80;

export const EXAMPLE_GUARD_LOG = [
  '[1518-11-01 00:00] Guard #10 begins shift',
  '[1518-11-01 00:05] falls asleep',
  '[1518-11-01 00:25] wakes up',
  '[1518-11-01 00:30] falls asleep',
  '[1518-11-01 00:55] wakes up',
  '[1518-11-01 23:58] Guard #99 begins shift',
  '[1518-11-02 00:40] falls asleep',
  '[1518-11-02 00:50] wakes up',
  '[1518-11-03 00:05] Guard #10 begins shift',
  '[1518-11-03 00:24] falls asleep',
  '[1518-11-03 00:29] wakes up',
  '[1518-11-04 00:02] Guard #99 begins shift',
  '[1518-11-04 00:36] falls asleep',
  '[1518-11-04 00:46] wakes up',
  '[1518-11-05 00:03] Guard #99 begins shift',
  '[1518-11-05 00:45] falls asleep',
  '[1518-11-05 00:55] wakes up',
].join('\n');

export const EXAMPLE_PART1_ANSWER = '240';
export const EXAMPLE_PART2_ANSWER = '4455';

export type GuardLogAction =
  | { readonly kind: 'begin-shift'; readonly guardId: number }
  | { readonly kind: 'falls-asleep' }
  | { readonly kind: 'wakes-up' };

export interface GuardLogEntry {
  readonly timestamp: string;
  readonly hour: number;
  readonly minute: number;
  readonly action: GuardLogAction;
}

export interface SleepInterval {
  readonly guardId: number;
  readonly date: string;
  readonly startMinute: number;
  readonly endMinute: number;
}

/** Immutable per-guard 60-minute sleep histogram with dynamically derived totals and peak. */
export class GuardSleepProfile {
  readonly guardId: number;
  readonly minuteCounts: readonly number[];

  constructor(guardId: number, minuteCounts: readonly number[]) {
    if (minuteCounts.length !== MINUTES_PER_HOUR) {
      throw new RangeError(`Expected ${MINUTES_PER_HOUR} minute counts, got ${minuteCounts.length}`);
    }
    this.guardId = guardId;
    this.minuteCounts = Object.freeze([...minuteCounts]);
    Object.freeze(this);
  }

  get totalMinutesAsleep(): number {
    let total = 0;
    for (let m = 0; m < MINUTES_PER_HOUR; m += 1) {
      total += this.minuteCounts[m]!;
    }
    return total;
  }

  get peakMinute(): number {
    let bestMinute = 0;
    for (let m = 1; m < MINUTES_PER_HOUR; m += 1) {
      if (this.minuteCounts[m]! > this.minuteCounts[bestMinute]!) {
        bestMinute = m;
      }
    }
    return bestMinute;
  }

  get peakCount(): number {
    return this.minuteCounts[this.peakMinute]!;
  }
}

export interface GuardSelection {
  readonly guardId: number;
  readonly minute: number;
  readonly minuteSleepCount: number;
  readonly totalMinutesAsleep: number;
}

export interface GuardTraceFrame {
  readonly stepIndex: number;
  readonly processedIntervals: number;
  readonly totalIntervals: number;
  readonly latestInterval: SleepInterval | null;
  readonly profiles: readonly GuardSleepProfile[];
  readonly selection: GuardSelection | null;
}
