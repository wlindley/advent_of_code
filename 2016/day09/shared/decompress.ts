import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseCompressedStream, parseMarkerAt } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type DecompressionMode,
  type DecompressionPolicy,
  type DecompressionTraceFrame,
  type ParsedMarker,
} from './types';

const MAX_PREVIEW_LEN = 40;

type SegmentEvent = Omit<DecompressionTraceFrame, 'step' | 'totalEvents'>;

/** Part 1 policy: marker payloads count as literal bytes without recursive expansion. */
export const V1_FLAT_POLICY: DecompressionPolicy = Object.freeze({
  mode: 'v1',
  recursive: false,
});

/** Part 2 policy: marker payloads are recursively decompressed to compute exact lengths. */
export const V2_RECURSIVE_POLICY: DecompressionPolicy = Object.freeze({
  mode: 'v2',
  recursive: true,
});

function formatPayloadPreview(stream: string, start: number, end: number): string {
  const raw = stream.slice(start, end);
  return raw.length <= MAX_PREVIEW_LEN ? raw : `${raw.slice(0, MAX_PREVIEW_LEN - 1)}…`;
}

function createLiteralEvent(
  stream: string,
  start: number,
  end: number,
  prevTotal: bigint,
): SegmentEvent {
  const spanLength = end - start;
  const innerLength = BigInt(spanLength);
  return {
    kind: 'literal',
    startIndex: start,
    endIndex: end,
    token: stream.slice(start, end),
    payloadPreview: '',
    spanLength,
    repeatCount: 1,
    innerLength,
    contribution: innerLength,
    lengthSoFar: prevTotal + innerLength,
  };
}

function createMarkerEvent(
  stream: string,
  openIndex: number,
  marker: ParsedMarker,
  innerLength: bigint,
  prevTotal: bigint,
): SegmentEvent {
  const contribution = innerLength * BigInt(marker.repeatCount);
  return {
    kind: 'marker',
    startIndex: openIndex,
    endIndex: marker.payloadEnd,
    token: stream.slice(openIndex, marker.tokenEnd),
    payloadPreview: formatPayloadPreview(stream, marker.tokenEnd, marker.payloadEnd),
    spanLength: marker.spanLength,
    repeatCount: marker.repeatCount,
    innerLength,
    contribution,
    lengthSoFar: prevTotal + contribution,
  };
}

/** Measures the exact decompressed length of `stream[start..end)` under `policy` without expanding strings. */
export function measureDecompressedLength(
  stream: string,
  start: number,
  end: number,
  policy: DecompressionPolicy,
): bigint {
  let total = 0n;
  let cursor = start;
  while (cursor < end) {
    const openIndex = stream.indexOf('(', cursor);
    if (openIndex === -1 || openIndex >= end) {
      total += BigInt(end - cursor);
      break;
    }
    if (openIndex > cursor) {
      total += BigInt(openIndex - cursor);
    }
    const marker = parseMarkerAt(stream, openIndex, end);
    const innerLength = policy.recursive
      ? measureDecompressedLength(stream, marker.tokenEnd, marker.payloadEnd, policy)
      : BigInt(marker.spanLength);
    total += innerLength * BigInt(marker.repeatCount);
    cursor = marker.payloadEnd;
  }
  return total;
}

function collectTopLevelEvents(stream: string, policy: DecompressionPolicy): readonly SegmentEvent[] {
  const events: SegmentEvent[] = [];
  let cursor = 0;
  let lengthSoFar = 0n;
  while (cursor < stream.length) {
    const openIndex = stream.indexOf('(', cursor);
    if (openIndex === -1) {
      const literal = createLiteralEvent(stream, cursor, stream.length, lengthSoFar);
      events.push(literal);
      break;
    }
    if (openIndex > cursor) {
      const literal = createLiteralEvent(stream, cursor, openIndex, lengthSoFar);
      lengthSoFar = literal.lengthSoFar;
      events.push(literal);
    }
    const marker = parseMarkerAt(stream, openIndex, stream.length);
    const innerLength = policy.recursive
      ? measureDecompressedLength(stream, marker.tokenEnd, marker.payloadEnd, policy)
      : BigInt(marker.spanLength);
    const event = createMarkerEvent(stream, openIndex, marker, innerLength, lengthSoFar);
    lengthSoFar = event.lengthSoFar;
    events.push(event);
    cursor = marker.payloadEnd;
  }
  return events;
}

/** Policy-parameterized AoC 2016 Day 9 decompression length solver. */
export class DecompressionSolver implements PuzzleSolver<string, bigint, DecompressionTraceFrame> {
  private readonly policy: DecompressionPolicy;

  constructor(policy: DecompressionPolicy) {
    this.policy = policy;
  }

  get mode(): DecompressionMode {
    return this.policy.mode;
  }

  parse(rawInput: string): string {
    return parseCompressedStream(rawInput);
  }

  solve(compressed: string): bigint {
    return measureDecompressedLength(compressed, 0, compressed.length, this.policy);
  }

  trace(compressed: string, options?: TraceOptions): readonly DecompressionTraceFrame[] {
    const requestedMax = options === undefined ? undefined : options.maxSteps;
    const maxSteps = validateMaxSteps(requestedMax, DEFAULT_MAX_TRACE_STEPS);
    const events = collectTopLevelEvents(compressed, this.policy);
    const totalEvents = events.length;
    const frames: DecompressionTraceFrame[] = [];
    for (const idx of sampleTraceIndices(totalEvents, maxSteps)) {
      const event = events[idx]!;
      frames.push(Object.freeze({ step: idx + 1, totalEvents, ...event }));
    }
    return Object.freeze(frames);
  }
}
