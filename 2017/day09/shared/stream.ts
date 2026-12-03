import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseStream } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  STREAM_WINDOW_CHARS,
  type CharKind,
  type StreamAnalysis,
  type StreamMode,
  type StreamToken,
  type StreamTraceFrame,
} from './types';

interface ScanState {
  depth: number;
  maxDepth: number;
  inGarbage: boolean;
  skipNext: boolean;
  totalScore: number;
  groupCount: number;
  garbageCount: number;
  canceledCount: number;
}

function createScanState(): ScanState {
  return { depth: 0, maxDepth: 0, inGarbage: false, skipNext: false, totalScore: 0, groupCount: 0, garbageCount: 0, canceledCount: 0 };
}

function stepGarbage(state: ScanState, ch: string): CharKind {
  if (state.skipNext) { state.skipNext = false; state.canceledCount += 1; return 'canceled'; }
  if (ch === '!') { state.skipNext = true; return 'escape'; }
  if (ch === '>') { state.inGarbage = false; return 'garbage-delim'; }
  state.garbageCount += 1;
  return 'garbage-char';
}

function stepOutside(state: ScanState, ch: string): CharKind {
  if (ch === '{') {
    state.depth += 1;
    state.maxDepth = Math.max(state.maxDepth, state.depth);
    state.groupCount += 1;
    state.totalScore += state.depth;
    return 'group-open';
  }
  if (ch === '}') {
    if (state.depth === 0) throw new Error('Unexpected closing brace outside group');
    state.depth -= 1;
    return 'group-close';
  }
  if (ch === '<') { state.inGarbage = true; return 'garbage-delim'; }
  if (ch === ',') return 'separator';
  throw new Error(`Unexpected character outside garbage: ${ch}`);
}

function scanStream(stream: string, recordKinds: boolean): { readonly analysis: StreamAnalysis; readonly kinds: readonly CharKind[] } {
  if (stream.length === 0) throw new Error('Stream input must not be empty');
  const state = createScanState();
  const kinds: CharKind[] = [];
  for (let i = 0; i < stream.length; i += 1) {
    const ch = stream[i]!;
    const kind = state.inGarbage ? stepGarbage(state, ch) : stepOutside(state, ch);
    if (recordKinds) kinds.push(kind);
  }
  if (state.inGarbage) throw new Error('Unterminated garbage block');
  if (state.depth !== 0) throw new Error('Unclosed group(s) remaining');
  const analysis: StreamAnalysis = Object.freeze({
    totalScore: state.totalScore, groupCount: state.groupCount, garbageCount: state.garbageCount, canceledCount: state.canceledCount, maxDepth: state.maxDepth,
  });
  return { analysis, kinds };
}

/** Single-pass finite-state analysis of a validated character stream. */
export function analyzeStream(stream: string): StreamAnalysis {
  return scanStream(stream, false).analysis;
}

export interface StreamMetricPolicy {
  readonly mode: StreamMode;
  readonly label: string;
  extractMetric(analysis: StreamAnalysis): number;
}

export const GROUP_SCORE_POLICY: StreamMetricPolicy = Object.freeze({
  mode: 'group-score', label: 'Group Score', extractMetric: (analysis: StreamAnalysis) => analysis.totalScore,
});

export const GARBAGE_CHARS_POLICY: StreamMetricPolicy = Object.freeze({
  mode: 'garbage-chars', label: 'Garbage Chars', extractMetric: (analysis: StreamAnalysis) => analysis.garbageCount,
});

function applyKind(state: ScanState, kind: CharKind): void {
  if (kind === 'group-open') {
    state.depth += 1;
    state.groupCount += 1;
    state.totalScore += state.depth;
  } else if (kind === 'group-close') {
    state.depth -= 1;
  } else if (kind === 'garbage-delim') {
    state.inGarbage = !state.inGarbage;
  } else if (kind === 'garbage-char') {
    state.garbageCount += 1;
  } else if (kind === 'canceled') {
    state.canceledCount += 1;
  }
}

function buildWindowTokens(stream: string, kinds: readonly CharKind[], cursor: number): readonly StreamToken[] {
  const half = Math.floor(STREAM_WINDOW_CHARS / 2);
  const start = stream.length <= STREAM_WINDOW_CHARS ? 0 : Math.max(0, Math.min(cursor - half, stream.length - STREAM_WINDOW_CHARS));
  const end = Math.min(stream.length, start + STREAM_WINDOW_CHARS);
  const tokens: StreamToken[] = [];
  for (let i = start; i < end; i += 1) {
    tokens.push(Object.freeze({ index: i, char: stream[i]!, kind: kinds[i]! }));
  }
  return Object.freeze(tokens);
}

function summarizeFrame(cursor: number, stream: string, kinds: readonly CharKind[], state: ScanState, policy: StreamMetricPolicy): string {
  if (cursor === 0) return `Initial state (${policy.label}) · 0 / ${stream.length} chars`;
  const ch = stream[cursor - 1]!;
  const kind = kinds[cursor - 1]!;
  return `Cursor ${cursor}/${stream.length} · '${ch}' (${kind}) · depth ${state.depth} · score ${state.totalScore} · garbage ${state.garbageCount}`;
}

function buildTraceFrame(
  step: number, totalSteps: number, policy: StreamMetricPolicy, cursor: number, stream: string, kinds: readonly CharKind[], state: ScanState,
): StreamTraceFrame {
  return Object.freeze({
    step, totalSteps, mode: policy.mode, cursor, streamLength: stream.length, depth: state.depth, inGarbage: state.inGarbage,
    totalScore: state.totalScore, groupCount: state.groupCount, garbageCount: state.garbageCount, canceledCount: state.canceledCount,
    windowTokens: buildWindowTokens(stream, kinds, cursor), summary: summarizeFrame(cursor, stream, kinds, state, policy),
  });
}

/** Replays a validated stream and emits up to `maxSteps` uniformly sampled trace frames. */
export function traceStream(stream: string, policy: StreamMetricPolicy, maxSteps: number): readonly StreamTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const { kinds } = scanStream(stream, true);
  const totalSteps = stream.length + 1;
  const sampled = new Set(sampleTraceIndices(totalSteps, limit));
  const state = createScanState();
  const frames: StreamTraceFrame[] = [];
  for (let pos = 0; pos < totalSteps; pos += 1) {
    if (pos > 0) applyKind(state, kinds[pos - 1]!);
    if (sampled.has(pos)) frames.push(buildTraceFrame(frames.length, totalSteps, policy, pos, stream, kinds, state));
  }
  return Object.freeze(frames);
}

/** Policy-parameterized solver for AoC 2017 Day 9 ("Stream Processing"). */
export class StreamProcessingSolver implements PuzzleSolver<string, number, StreamTraceFrame> {
  private readonly policy: StreamMetricPolicy;
  constructor(policy: StreamMetricPolicy) { this.policy = policy; Object.freeze(this); }
  get mode(): StreamMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): string { return parseStream(raw); }
  solve(stream: string): number { return this.policy.extractMetric(analyzeStream(stream)); }
  trace(stream: string, options?: TraceOptions): readonly StreamTraceFrame[] {
    return traceStream(stream, this.policy, options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps);
  }
}
