import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type AccountingSummary,
  type JsonObject,
  type JsonValue,
  type LedgerEventKind,
  type LedgerTraceStep,
  type ObjectFilterPolicy,
} from './types';

interface EvalFrame {
  readonly node: JsonValue;
  readonly depth: number;
}

interface TraceFrame {
  readonly node: JsonValue;
  readonly path: string;
  readonly depth: number;
}

interface RawLedgerEvent {
  readonly kind: LedgerEventKind;
  readonly path: string;
  readonly depth: number;
  readonly value: number;
  readonly runningSum: number;
  readonly numbersCounted: number;
  readonly objectsPruned: number;
}

const IDENT_KEY = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/** Policy for Part 1: traverse all JSON objects without pruning. */
export const INCLUDE_ALL_OBJECTS_POLICY: ObjectFilterPolicy = Object.freeze({
  mode: 'part1',
  label: 'Include All Objects',
  excludedValue: null,
  shouldPruneObject: () => false,
});

/** Policy for Part 2: prune any JSON object with a property whose value is `"red"`. */
export const IGNORE_RED_OBJECTS_POLICY: ObjectFilterPolicy = Object.freeze({
  mode: 'part2',
  label: 'Ignore "red" Objects',
  excludedValue: 'red',
  shouldPruneObject: (obj: JsonObject) => Object.values(obj).includes('red'),
});

/** Trims and parses a JSON document string, throwing a clean SyntaxError on invalid input. */
export function parseJsonDocument(input: string): JsonValue {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new SyntaxError('JSON document input cannot be empty.');
  }
  try {
    return JSON.parse(trimmed) as JsonValue;
  } catch (error) {
    throw new SyntaxError(`Invalid JSON document: ${(error as Error).message}`);
  }
}

function pushValuesReverse(stack: EvalFrame[], values: readonly JsonValue[], depth: number): void {
  for (let i = values.length - 1; i >= 0; i -= 1) {
    stack.push({ node: values[i]!, depth });
  }
}

/** Evaluates a parsed JSON document iteratively using the supplied object-filtering policy. */
export function evaluateJsonLedger(root: JsonValue, policy: ObjectFilterPolicy): AccountingSummary {
  const stack: EvalFrame[] = [{ node: root, depth: 0 }];
  let totalSum = 0;
  let numbersCounted = 0;
  let objectsPruned = 0;
  let maxDepth = 0;

  while (stack.length > 0) {
    const { node, depth } = stack.pop()!;
    if (depth > maxDepth) maxDepth = depth;
    if (typeof node === 'number') {
      totalSum += node;
      numbersCounted += 1;
    } else if (Array.isArray(node)) {
      pushValuesReverse(stack, node, depth + 1);
    } else if (typeof node === 'object' && node !== null) {
      if (policy.shouldPruneObject(node as JsonObject)) {
        objectsPruned += 1;
      } else {
        pushValuesReverse(stack, Object.values(node), depth + 1);
      }
    }
  }
  return Object.freeze({ totalSum, numbersCounted, objectsPruned, maxDepth });
}

function formatPropertyPath(parentPath: string, key: string): string {
  return IDENT_KEY.test(key) ? `${parentPath}.${key}` : `${parentPath}[${JSON.stringify(key)}]`;
}

function pushTraceArray(stack: TraceFrame[], items: readonly JsonValue[], parentPath: string, depth: number): void {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    stack.push({ node: items[i]!, path: `${parentPath}[${i}]`, depth });
  }
}

function pushTraceObject(stack: TraceFrame[], obj: JsonObject, parentPath: string, depth: number): void {
  const entries = Object.entries(obj);
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const [key, value] = entries[i]!;
    stack.push({ node: value, path: formatPropertyPath(parentPath, key), depth });
  }
}

function collectLedgerEvents(root: JsonValue, policy: ObjectFilterPolicy): RawLedgerEvent[] {
  const stack: TraceFrame[] = [{ node: root, path: '$', depth: 0 }];
  const events: RawLedgerEvent[] = [];
  let runningSum = 0;
  let numbersCounted = 0;
  let objectsPruned = 0;

  while (stack.length > 0) {
    const { node, path, depth } = stack.pop()!;
    if (typeof node === 'number') {
      runningSum += node;
      numbersCounted += 1;
      events.push({ kind: 'number', path, depth, value: node, runningSum, numbersCounted, objectsPruned });
    } else if (Array.isArray(node)) {
      pushTraceArray(stack, node, path, depth + 1);
    } else if (typeof node === 'object' && node !== null) {
      if (policy.shouldPruneObject(node as JsonObject)) {
        objectsPruned += 1;
        events.push({ kind: 'pruned-object', path, depth, value: 0, runningSum, numbersCounted, objectsPruned });
      } else {
        pushTraceObject(stack, node as JsonObject, path, depth + 1);
      }
    }
  }
  if (events.length === 0) {
    events.push({ kind: 'number', path: '$', depth: 0, value: 0, runningSum: 0, numbersCounted: 0, objectsPruned: 0 });
  }
  return events;
}

/** Traces left-to-right accounting events across a JSON document, downsampled to `maxSteps`. */
export function traceJsonLedger(
  root: JsonValue,
  policy: ObjectFilterPolicy,
  maxSteps: number,
): readonly LedgerTraceStep[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const events = collectLedgerEvents(root, policy);
  const indices = sampleTraceIndices(events.length, limit);
  const steps = indices.map((eventIndex, stepIndex) =>
    Object.freeze({ stepIndex, eventIndex, totalEvents: events.length, ...events[eventIndex]! }),
  );
  return Object.freeze(steps);
}
