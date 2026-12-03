import { selectByMostFrequentMinute, selectByTotalSleep } from './schedule';
import type { GuardSelection, GuardSleepProfile } from './types';

export interface GuardPolicy {
  readonly id: 'strategy-1' | 'strategy-2';
  readonly label: string;
  select(profiles: readonly GuardSleepProfile[]): GuardSelection;
}

/** Part 1 policy: pick the guard with the most total minutes asleep, then their peak minute. */
export const STRATEGY_1_POLICY: GuardPolicy = Object.freeze({
  id: 'strategy-1',
  label: 'Strategy 1 (Sleepiest Guard)',
  select: selectByTotalSleep,
});

/** Part 2 policy: pick the guard most frequently asleep on the same minute. */
export const STRATEGY_2_POLICY: GuardPolicy = Object.freeze({
  id: 'strategy-2',
  label: 'Strategy 2 (Most Frequent Minute)',
  select: selectByMostFrequentMinute,
});
