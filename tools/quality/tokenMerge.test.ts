import { describe, expect, it } from 'vitest';
import type { TokenUsageBucket, TokenUsageReport } from '../../site/data/tokenUsage';
import { mergeTokenUsageReports } from './tokenMerge';

function makeBucket(
  bucketStart: string,
  scope: string,
  tier: TokenUsageBucket['tier'],
  turns: number,
  inputTokens: number,
  cacheReadTokens: number,
  outputTokens: number,
): TokenUsageBucket {
  return { bucketStart, scope, tier, turns, inputTokens, cacheReadTokens, outputTokens };
}

describe('mergeTokenUsageReports', () => {
  const historicalBucket = makeBucket('2026-12-03T10:00:00Z', '2015', 'Gemini Flash', 10, 5000, 10000, 1000);
  const sharedOldBucket = makeBucket('2026-12-04T15:00:00Z', 'shared', 'Gemini 4 Neon', 4, 2000, 8000, 500);
  const existing: TokenUsageReport = {
    generatedAt: '2026-12-04T16:00:00Z',
    subagentsScanned: 1053,
    budgetTargetTokens: null,
    tiers: [
      { tier: 'Gemini 4 Neon', turns: 4, inputTokens: 2000, cacheReadTokens: 8000, outputTokens: 500 },
      { tier: 'Gemini Flash', turns: 10, inputTokens: 5000, cacheReadTokens: 10000, outputTokens: 1000 },
    ],
    timeline: [historicalBucket, sharedOldBucket],
  };

  it('returns fresh directly when no existing report is provided', () => {
    expect(mergeTokenUsageReports(null, existing)).toBe(existing);
  });

  it('preserves existing report untouched when fresh scan found zero timeline data', () => {
    const emptyFresh: TokenUsageReport = {
      generatedAt: '2026-12-05T05:10:00Z',
      subagentsScanned: 0,
      budgetTargetTokens: null,
      tiers: [],
    };
    expect(mergeTokenUsageReports(existing, emptyFresh)).toBe(existing);
  });

  it('merges remote buckets with historical buckets idempotently and recomputes tiers', () => {
    const sharedUpdated = makeBucket('2026-12-04T15:00:00Z', 'shared', 'Gemini 4 Neon', 6, 3000, 9000, 700);
    const remoteNew = makeBucket('2026-12-05T05:00:00Z', '2026', 'Gemini Flash', 8, 4000, 6000, 900);
    const remoteShared = makeBucket('2026-12-05T05:00:00Z', 'shared', 'Gemini 4 Neon', 2, 500, 1000, 200);
    const smallerOverlap = makeBucket('2026-12-03T10:00:00Z', '2015', 'Gemini Flash', 2, 100, 100, 10);
    const otherTier = makeBucket('2026-12-05T05:00:00Z', '2026', 'Other', 1, 100, 0, 50);

    const fresh: TokenUsageReport = {
      generatedAt: '2026-12-05T05:20:00Z',
      subagentsScanned: 3,
      budgetTargetTokens: 500_000,
      tiers: [],
      timeline: [smallerOverlap, sharedUpdated, remoteShared, otherTier, remoteNew],
    };

    const merged = mergeTokenUsageReports(existing, fresh);
    expect(merged.generatedAt).toBe('2026-12-05T05:20:00Z');
    expect(merged.subagentsScanned).toBe(1053);
    expect(merged.budgetTargetTokens).toBe(500_000);
    expect(merged.timeline).toEqual([historicalBucket, sharedUpdated, remoteNew, otherTier, remoteShared]);
    expect(merged.tiers).toEqual([
      { tier: 'Gemini 4 Neon', turns: 8, inputTokens: 3500, cacheReadTokens: 10000, outputTokens: 900 },
      { tier: 'Gemini Flash', turns: 18, inputTokens: 9000, cacheReadTokens: 16000, outputTokens: 1900 },
      { tier: 'Other', turns: 1, inputTokens: 100, cacheReadTokens: 0, outputTokens: 50 },
    ]);

    // Running merge a second time with the same fresh scan is 100% idempotent
    expect(mergeTokenUsageReports(merged, fresh)).toEqual(merged);
  });

  it('handles existing report without timeline by adopting fresh timeline', () => {
    const noTimeline: TokenUsageReport = {
      generatedAt: '2026-12-04T00:00:00Z',
      subagentsScanned: 1,
      budgetTargetTokens: null,
      tiers: [],
    };
    const merged = mergeTokenUsageReports(noTimeline, existing);
    expect(merged.timeline).toEqual(existing.timeline);
    expect(merged.subagentsScanned).toBe(1053);
  });
});
