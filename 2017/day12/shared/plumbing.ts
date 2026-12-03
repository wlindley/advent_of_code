import {
  DisjointSet, sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parsePipeRecords } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type MergeEvent, type PipeRecord,
  type PlumbingAnalysis, type PlumbingMode, type PlumbingTraceFrame,
} from './types';

function buildIdIndexMap(records: readonly PipeRecord[]): ReadonlyMap<number, number> {
  if (records.length === 0) throw new Error('Pipe network cannot be empty');
  const idToIndex = new Map<number, number>();
  for (let i = 0; i < records.length; i += 1) {
    const id = records[i]!.id;
    if (idToIndex.has(id)) throw new Error(`Duplicate program ID ${id}`);
    idToIndex.set(id, i);
  }
  if (!idToIndex.has(0)) throw new Error('Program ID 0 is missing from pipe network');
  return idToIndex;
}

function topComponentSizes(dsu: DisjointSet): readonly number[] {
  return Object.freeze(dsu.componentSizes().sort((a, b) => b - a).slice(0, 16));
}

function analyzeWithIndex(
  records: readonly PipeRecord[], idToIndex: ReadonlyMap<number, number>,
): PlumbingAnalysis {
  const dsu = new DisjointSet(records.length);
  const mergeEdges: MergeEvent[] = [];
  for (let uIdx = 0; uIdx < records.length; uIdx += 1) {
    const record = records[uIdx]!;
    for (const neighborId of record.neighbors) {
      const vIdx = idToIndex.get(neighborId);
      if (vIdx === undefined) {
        throw new Error(`Program ${record.id} references unknown neighbor ID ${neighborId}`);
      }
      if (dsu.union(uIdx, vIdx)) {
        mergeEdges.push(Object.freeze({ fromId: record.id, toId: neighborId }));
      }
    }
  }
  return Object.freeze({
    programCount: records.length,
    groupZeroSize: dsu.sizeOf(idToIndex.get(0)!),
    totalGroups: dsu.componentCount,
    mergeEdges: Object.freeze(mergeEdges),
    topGroupSizes: topComponentSizes(dsu),
  });
}

/** Evaluates connected components and spanning union edges across a validated pipe network. */
export function analyzePipes(records: readonly PipeRecord[]): PlumbingAnalysis {
  return analyzeWithIndex(records, buildIdIndexMap(records));
}

/** Strategy interface selecting either Part 1 group-zero size or Part 2 total group count. */
export interface PlumbingMetricPolicy {
  readonly mode: PlumbingMode;
  readonly label: string;
  extractMetric(analysis: PlumbingAnalysis): number;
}

export const GROUP_ZERO_SIZE_POLICY: PlumbingMetricPolicy = Object.freeze({
  mode: 'group-zero-size',
  label: 'Group 0 size',
  extractMetric: (analysis: PlumbingAnalysis) => analysis.groupZeroSize,
});

export const TOTAL_GROUPS_POLICY: PlumbingMetricPolicy = Object.freeze({
  mode: 'total-groups',
  label: 'Total groups',
  extractMetric: (analysis: PlumbingAnalysis) => analysis.totalGroups,
});

function formatTraceSummary(
  policy: PlumbingMetricPolicy, mergedCount: number, totalMerges: number,
  groupZeroSize: number, groupCount: number, lastMerge: MergeEvent | null,
): string {
  const metricText = policy.mode === 'group-zero-size'
    ? `Group 0 size ${groupZeroSize}` : `Total groups ${groupCount}`;
  const linkText = lastMerge === null
    ? 'Initial state' : `Merged ${lastMerge.fromId} <-> ${lastMerge.toId}`;
  return `${linkText} (${mergedCount}/${totalMerges}) · ${metricText}`;
}

function buildTraceFrame(
  policy: PlumbingMetricPolicy, dsu: DisjointSet, zeroIdx: number, step: number,
  totalSteps: number, mergedCount: number, totalMerges: number, lastMerge: MergeEvent | null,
): PlumbingTraceFrame {
  const groupZeroSize = dsu.sizeOf(zeroIdx);
  const groupCount = dsu.componentCount;
  return Object.freeze({
    step, totalSteps, mode: policy.mode, mergedCount, totalMerges, groupZeroSize, groupCount,
    lastMerge, topGroupSizes: topComponentSizes(dsu),
    summary: formatTraceSummary(policy, mergedCount, totalMerges, groupZeroSize, groupCount, lastMerge),
  });
}

/** Records a bounded sampled trace of union merges for playback visualization. */
export function tracePipes(
  records: readonly PipeRecord[], policy: PlumbingMetricPolicy, maxSteps: number,
): readonly PlumbingTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const idToIndex = buildIdIndexMap(records);
  const { mergeEdges } = analyzeWithIndex(records, idToIndex);
  const zeroIdx = idToIndex.get(0)!;
  const sampleIndices = sampleTraceIndices(mergeEdges.length + 1, limit);
  const sampled = new Set<number>(sampleIndices);
  const dsu = new DisjointSet(records.length);
  const frames: PlumbingTraceFrame[] = [];
  for (let m = 0; m <= mergeEdges.length; m += 1) {
    const lastMerge = m > 0 ? mergeEdges[m - 1]! : null;
    if (lastMerge !== null) {
      dsu.union(idToIndex.get(lastMerge.fromId)!, idToIndex.get(lastMerge.toId)!);
    }
    if (sampled.has(m)) {
      frames.push(buildTraceFrame(
        policy, dsu, zeroIdx, frames.length + 1, sampleIndices.length, m, mergeEdges.length, lastMerge,
      ));
    }
  }
  return Object.freeze(frames);
}

/** Shared parameterized solver for AoC 2017 Day 12 Parts 1 and 2. */
export class DigitalPlumberSolver
  implements PuzzleSolver<readonly PipeRecord[], number, PlumbingTraceFrame> {
  private readonly policy: PlumbingMetricPolicy;

  constructor(policy: PlumbingMetricPolicy) { this.policy = policy; }
  get mode(): PlumbingMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly PipeRecord[] { return parsePipeRecords(raw); }
  solve(records: readonly PipeRecord[]): number { return this.policy.extractMetric(analyzePipes(records)); }

  trace(records: readonly PipeRecord[], options?: TraceOptions): readonly PlumbingTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return tracePipes(records, this.policy, maxSteps);
  }
}
