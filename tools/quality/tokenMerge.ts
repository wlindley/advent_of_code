import type {
  ModelTierName,
  ModelTierUsage,
  TokenUsageBucket,
  TokenUsageReport,
} from '../../site/data/tokenUsage';

const TIER_ORDER: readonly ModelTierName[] = ['Gemini 4 Neon', 'Gemini Flash', 'Other'];

function bucketScore(bucket: TokenUsageBucket): number {
  return bucket.inputTokens + bucket.cacheReadTokens + bucket.outputTokens + bucket.turns;
}

function compareBuckets(a: TokenUsageBucket, b: TokenUsageBucket): number {
  if (a.bucketStart !== b.bucketStart) return a.bucketStart.localeCompare(b.bucketStart);
  if (a.scope !== b.scope) return a.scope.localeCompare(b.scope);
  return TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier);
}

function summarizeTiersFromTimeline(timeline: readonly TokenUsageBucket[]): readonly ModelTierUsage[] {
  const byTier = new Map<ModelTierName, { turns: number; input: number; cache: number; output: number }>();
  for (const b of timeline) {
    const cur = byTier.get(b.tier) ?? { turns: 0, input: 0, cache: 0, output: 0 };
    cur.turns += b.turns;
    cur.input += b.inputTokens;
    cur.cache += b.cacheReadTokens;
    cur.output += b.outputTokens;
    byTier.set(b.tier, cur);
  }
  const tiers: ModelTierUsage[] = [];
  for (const tier of TIER_ORDER) {
    const c = byTier.get(tier);
    if (!c) continue;
    tiers.push({ tier, turns: c.turns, inputTokens: c.input, cacheReadTokens: c.cache, outputTokens: c.output });
  }
  return tiers;
}

/**
 * Idempotently merges a fresh transcript scan into an existing committed `TokenUsageReport`.
 * Preserves historical buckets from other machines (e.g., local Mac vs cloud Remote Agent),
 * prevents overwriting committed metrics with an empty scan, and recomputes `tiers` from the
 * unified timeline as a single source of truth.
 */
export function mergeTokenUsageReports(
  existing: TokenUsageReport | null,
  fresh: TokenUsageReport,
): TokenUsageReport {
  if (!existing) return fresh;
  const freshTimeline = fresh.timeline ?? [];
  if (freshTimeline.length === 0) return existing;

  const byKey = new Map<string, TokenUsageBucket>();
  for (const b of existing.timeline ?? []) {
    byKey.set(`${b.bucketStart}|${b.scope}|${b.tier}`, b);
  }
  for (const b of freshTimeline) {
    const key = `${b.bucketStart}|${b.scope}|${b.tier}`;
    const prev = byKey.get(key);
    if (!prev || bucketScore(b) >= bucketScore(prev)) byKey.set(key, b);
  }

  const timeline = [...byKey.values()].sort(compareBuckets);
  return {
    generatedAt: fresh.generatedAt,
    subagentsScanned: Math.max(existing.subagentsScanned, fresh.subagentsScanned),
    budgetTargetTokens: fresh.budgetTargetTokens,
    tiers: summarizeTiersFromTimeline(timeline),
    timeline,
  };
}
