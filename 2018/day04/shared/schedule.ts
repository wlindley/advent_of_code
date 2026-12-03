import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  GuardSleepProfile,
  MINUTES_PER_HOUR,
  type GuardLogEntry,
  type GuardSelection,
  type GuardTraceFrame,
  type SleepInterval,
} from './types';

function compareNumbers(a: number, b: number): number {
  return a - b;
}

function buildSelection(profile: GuardSleepProfile): GuardSelection {
  return Object.freeze({
    guardId: profile.guardId,
    minute: profile.peakMinute,
    minuteSleepCount: profile.peakCount,
    totalMinutesAsleep: profile.totalMinutesAsleep,
  });
}

function assertMidnightEntry(entry: GuardLogEntry, label: string): void {
  if (entry.hour !== 0) {
    throw new RangeError(`${label} must occur during midnight hour 00 at ${entry.timestamp}`);
  }
}

function buildSleepInterval(
  guardId: number,
  sleepStart: number,
  entry: GuardLogEntry,
): SleepInterval {
  assertMidnightEntry(entry, 'Wake');
  if (entry.minute <= sleepStart) {
    throw new RangeError(`Wake minute must follow sleep at ${entry.timestamp}`);
  }
  return Object.freeze({
    guardId,
    date: entry.timestamp.slice(0, 10),
    startMinute: sleepStart,
    endMinute: entry.minute,
  });
}

/** Replays chronologically sorted entries into validated half-open `[start, end)` sleep intervals. */
export function extractSleepIntervals(entries: readonly GuardLogEntry[]): readonly SleepInterval[] {
  const intervals: SleepInterval[] = [];
  let activeGuardId: number | null = null;
  let sleepStart: number | null = null;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i]!;
    if (entry.action.kind === 'begin-shift') {
      if (sleepStart !== null) throw new RangeError(`Guard #${activeGuardId} still asleep at ${entry.timestamp}`);
      activeGuardId = entry.action.guardId;
    } else if (entry.action.kind === 'falls-asleep') {
      if (activeGuardId === null) throw new RangeError(`Sleep before shift at ${entry.timestamp}`);
      if (sleepStart !== null) throw new RangeError(`Already asleep at ${entry.timestamp}`);
      assertMidnightEntry(entry, 'Sleep');
      sleepStart = entry.minute;
    } else {
      if (sleepStart === null) throw new RangeError(`Wake while awake at ${entry.timestamp}`);
      intervals.push(buildSleepInterval(activeGuardId!, sleepStart, entry));
      sleepStart = null;
    }
  }
  if (sleepStart !== null) throw new RangeError('Guard log ended while guard was still asleep');
  if (intervals.length === 0) throw new RangeError('Guard log contains no sleep intervals');
  return Object.freeze(intervals);
}

/** Accumulates 60-minute sleep histograms per guard, ordered by `guardId` ascending. */
export function buildSleepProfiles(intervals: readonly SleepInterval[]): readonly GuardSleepProfile[] {
  const buckets = new Map<number, number[]>();
  for (let i = 0; i < intervals.length; i += 1) {
    const interval = intervals[i]!;
    let counts = buckets.get(interval.guardId);
    if (counts === undefined) {
      counts = new Array<number>(MINUTES_PER_HOUR).fill(0);
      buckets.set(interval.guardId, counts);
    }
    for (let m = interval.startMinute; m < interval.endMinute; m += 1) {
      counts[m]! += 1;
    }
  }
  const guardIds = Array.from(buckets.keys()).sort(compareNumbers);
  const profiles: GuardSleepProfile[] = [];
  for (let i = 0; i < guardIds.length; i += 1) {
    const guardId = guardIds[i]!;
    profiles.push(new GuardSleepProfile(guardId, buckets.get(guardId)!));
  }
  return Object.freeze(profiles);
}

/** Strategy 1: selects the guard with the highest total sleep minutes and their peak minute. */
export function selectByTotalSleep(profiles: readonly GuardSleepProfile[]): GuardSelection {
  if (profiles.length === 0) {
    throw new RangeError('At least one guard sleep profile is required');
  }
  let best = profiles[0]!;
  for (let i = 1; i < profiles.length; i += 1) {
    const candidate = profiles[i]!;
    if (candidate.totalMinutesAsleep > best.totalMinutesAsleep) {
      best = candidate;
    }
  }
  return buildSelection(best);
}

/** Strategy 2: selects the guard with the single highest sleep count on any minute. */
export function selectByMostFrequentMinute(profiles: readonly GuardSleepProfile[]): GuardSelection {
  if (profiles.length === 0) {
    throw new RangeError('At least one guard sleep profile is required');
  }
  let best = profiles[0]!;
  for (let i = 1; i < profiles.length; i += 1) {
    const candidate = profiles[i]!;
    if (candidate.peakCount > best.peakCount) {
      best = candidate;
    }
  }
  return buildSelection(best);
}

/** Builds bounded trace frames sampling `0..intervals.length` processed intervals. */
export function traceGuardSchedule(
  entries: readonly GuardLogEntry[],
  selector: (profiles: readonly GuardSleepProfile[]) => GuardSelection,
  maxSteps: number,
): readonly GuardTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const intervals = extractSleepIntervals(entries);
  const sampledCounts = sampleTraceIndices(intervals.length + 1, limit);
  const frames: GuardTraceFrame[] = [];

  for (let stepIndex = 0; stepIndex < sampledCounts.length; stepIndex += 1) {
    const processedIntervals = sampledCounts[stepIndex]!;
    const slice = intervals.slice(0, processedIntervals);
    const profiles = buildSleepProfiles(slice);
    const selection = processedIntervals > 0 ? selector(profiles) : null;
    const latestInterval = processedIntervals > 0 ? intervals[processedIntervals - 1]! : null;
    frames.push(Object.freeze({
      stepIndex,
      processedIntervals,
      totalIntervals: intervals.length,
      latestInterval,
      profiles,
      selection,
    }));
  }
  return Object.freeze(frames);
}
