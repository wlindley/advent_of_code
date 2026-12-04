export const DEFAULT_MAX_TRACE_STEPS = 200;

export type ScrambleDirection = 'forward' | 'reverse';

export interface ScrambleOperation {
  readonly description: string;
  apply(chars: readonly string[]): readonly string[];
  invert(chars: readonly string[]): readonly string[];
}

export interface ScramblerInput {
  readonly operations: readonly ScrambleOperation[];
}

export interface ScramblerFrame {
  readonly stepIndex: number;
  readonly operationIndex: number | null;
  readonly totalOperations: number;
  readonly operationText: string;
  readonly before: string;
  readonly after: string;
  readonly changedIndices: readonly number[];
}
