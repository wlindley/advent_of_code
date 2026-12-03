export const DEFAULT_MAX_TRACE_STEPS = 48;

export type PlumbingMode = 'group-zero-size' | 'total-groups';

export interface PipeRecord {
  readonly id: number;
  readonly neighbors: readonly number[];
}

export interface MergeEvent {
  readonly fromId: number;
  readonly toId: number;
}

export interface PlumbingAnalysis {
  readonly programCount: number;
  readonly groupZeroSize: number;
  readonly totalGroups: number;
  readonly mergeEdges: readonly MergeEvent[];
  readonly topGroupSizes: readonly number[];
}

export interface PlumbingTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: PlumbingMode;
  readonly mergedCount: number;
  readonly totalMerges: number;
  readonly groupZeroSize: number;
  readonly groupCount: number;
  readonly lastMerge: MergeEvent | null;
  readonly topGroupSizes: readonly number[];
  readonly summary: string;
}
