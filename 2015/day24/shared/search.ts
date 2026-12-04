import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { partitionEqualGroups } from './partition';
import {
  DEFAULT_MAX_TRACE_STEPS,
  validatePartitionPolicy,
  type BalanceEventKind,
  type BalanceSolution,
  type BalanceTraceFrame,
  type PartitionPolicy,
} from './types';

interface PreparedSearch {
  readonly sorted: readonly number[];
  readonly target: number;
  readonly k: number;
  readonly prefixSums: Float64Array;
  readonly minSize: number;
}

interface SearchContext {
  readonly items: readonly number[];
  readonly target: number;
  readonly k: number;
  readonly prefixSums: Float64Array;
  readonly used: Uint8Array;
  readonly chosen: number[];
  readonly frames: BalanceTraceFrame[] | null;
  best: BalanceSolution | null;
  candidatesChecked: number;
  prunedByQe: number;
}

const EMPTY_GROUP: readonly number[] = Object.freeze([]);
const EMPTY_WITNESS: readonly (readonly number[])[] = Object.freeze([]);

function prepareSearchInput(weights: readonly number[], policy: PartitionPolicy): PreparedSearch {
  validatePartitionPolicy(policy);
  const k = policy.groupCount;
  if (weights.length < k) throw new RangeError(`Expected at least ${k} packages, got ${weights.length}.`);
  let total = 0;
  for (const w of weights) {
    if (!Number.isSafeInteger(w) || w <= 0) throw new RangeError(`Expected positive safe integer weight, got ${w}.`);
    total += w;
  }
  if (total % k !== 0) throw new RangeError(`Total weight ${total} is not divisible by ${k}.`);
  const target = total / k;
  const sorted = [...weights].sort((a, b) => b - a);
  if (sorted[0]! > target) throw new RangeError(`Max package weight ${sorted[0]} exceeds target ${target}.`);
  const prefixSums = new Float64Array(sorted.length + 1);
  for (let i = 0; i < sorted.length; i += 1) prefixSums[i + 1] = prefixSums[i]! + sorted[i]!;
  let minSize = 1;
  while (prefixSums[minSize]! < target) minSize += 1;
  return { sorted, target, k, prefixSums, minSize };
}

function recordFrame(
  ctx: SearchContext,
  kind: BalanceEventKind,
  candidateSize: number,
  candidateGroup: readonly number[],
  candidateQe: bigint | null,
  note: string,
): void {
  if (ctx.frames === null) return;
  const bestQe = ctx.best === null ? null : ctx.best.quantumEntanglement;
  const witnessGroups = ctx.best === null ? EMPTY_WITNESS : ctx.best.groups;
  ctx.frames.push(
    Object.freeze({
      step: ctx.frames.length, kind, targetWeight: ctx.target, candidateSize, candidateGroup, candidateQe,
      bestQe, witnessGroups, candidatesChecked: ctx.candidatesChecked, prunedByQe: ctx.prunedByQe, note,
    }),
  );
}

function extractComplement(items: readonly number[], used: Uint8Array): readonly number[] {
  const rest: number[] = [];
  for (let i = 0; i < items.length; i += 1) {
    if (used[i] === 0) rest.push(items[i]!);
  }
  return rest;
}

function evaluateLeaf(ctx: SearchContext, prod: bigint): void {
  ctx.candidatesChecked += 1;
  const candidate = Object.freeze([...ctx.chosen]);
  const tail = partitionEqualGroups(extractComplement(ctx.items, ctx.used), ctx.k - 1, ctx.target);
  if (tail === null) {
    recordFrame(ctx, 'candidate-infeasible', candidate.length, candidate, prod, `Rejected [${candidate.join(', ')}] (QE ${prod}).`);
    return;
  }
  const groups = Object.freeze([candidate, ...tail]);
  ctx.best = Object.freeze({ targetWeight: ctx.target, quantumEntanglement: prod, groups });
  recordFrame(ctx, 'candidate-accepted', candidate.length, candidate, prod, `Accepted [${candidate.join(', ')}] (QE ${prod}).`);
}

function searchSizeCombinations(ctx: SearchContext, start: number, remCount: number, remSum: number, prod: bigint): void {
  if (remCount === 0) {
    evaluateLeaf(ctx, prod);
    return;
  }
  const n = ctx.items.length;
  const minTail = ctx.prefixSums[n]! - ctx.prefixSums[n - remCount + 1]!;
  for (let i = start; i <= n - remCount; i += 1) {
    if (ctx.prefixSums[i + remCount]! - ctx.prefixSums[i]! < remSum) break;
    const weight = ctx.items[i]!;
    if (i > start && weight === ctx.items[i - 1]) continue;
    if (weight + minTail > remSum) continue;
    const nextProd = prod * BigInt(weight);
    if (ctx.best !== null && nextProd >= ctx.best.quantumEntanglement) {
      ctx.prunedByQe += 1;
      continue;
    }
    ctx.used[i] = 1;
    ctx.chosen.push(weight);
    searchSizeCombinations(ctx, i + 1, remCount - 1, remSum - weight, nextProd);
    ctx.chosen.pop();
    ctx.used[i] = 0;
  }
}

function runBalanceSearch(weights: readonly number[], policy: PartitionPolicy, framesOut: BalanceTraceFrame[] | null): BalanceSolution {
  const prep = prepareSearchInput(weights, policy);
  const ctx: SearchContext = {
    items: prep.sorted, target: prep.target, k: prep.k, prefixSums: prep.prefixSums,
    used: new Uint8Array(prep.sorted.length), chosen: [], frames: framesOut,
    best: null, candidatesChecked: 0, prunedByQe: 0,
  };
  recordFrame(ctx, 'start', 0, EMPTY_GROUP, null, `Target ${prep.target} across ${prep.k} compartments.`);
  const maxSize = Math.floor(prep.sorted.length / prep.k);
  for (let size = prep.minSize; size <= maxSize; size += 1) {
    recordFrame(ctx, 'size-start', size, EMPTY_GROUP, null, `Searching Group 1 subsets of size ${size}.`);
    searchSizeCombinations(ctx, 0, size, prep.target, 1n);
    if (ctx.best !== null) break;
  }
  if (ctx.best === null) throw new Error('No balanced package partition exists.');
  const g1 = ctx.best.groups[0]!;
  const qe = ctx.best.quantumEntanglement;
  recordFrame(ctx, 'complete', g1.length, g1, qe, `Optimal Group 1 size ${g1.length} with QE ${qe}.`);
  return ctx.best;
}

/** Finds the minimal-size, minimal-QE Group 1 partition and witness compartments. */
export function solveSleighBalance(weights: readonly number[], policy: PartitionPolicy): BalanceSolution {
  return runBalanceSearch(weights, policy, null);
}

/** Executes the balance search and returns bounded trace frames sampled up to `maxSteps`. */
export function traceSleighBalance(
  weights: readonly number[],
  policy: PartitionPolicy,
  maxSteps: number,
): readonly BalanceTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const rawFrames: BalanceTraceFrame[] = [];
  runBalanceSearch(weights, policy, rawFrames);
  const indices = sampleTraceIndices(rawFrames.length, limit);
  return Object.freeze(indices.map((idx, step) => Object.freeze({ ...rawFrames[idx]!, step })));
}
