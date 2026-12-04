export type JsonValue =
  | null
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type JsonObject = { readonly [key: string]: JsonValue };

export interface ObjectFilterPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly excludedValue: string | null;
  shouldPruneObject(obj: JsonObject): boolean;
}

export type LedgerEventKind = 'number' | 'pruned-object';

export interface LedgerTraceStep {
  readonly stepIndex: number;
  readonly eventIndex: number;
  readonly totalEvents: number;
  readonly kind: LedgerEventKind;
  readonly path: string;
  readonly depth: number;
  readonly value: number;
  readonly runningSum: number;
  readonly numbersCounted: number;
  readonly objectsPruned: number;
}

export interface AccountingSummary {
  readonly totalSum: number;
  readonly numbersCounted: number;
  readonly objectsPruned: number;
  readonly maxDepth: number;
}

export const DEFAULT_MAX_TRACE_STEPS = 240;
