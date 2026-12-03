export const DISK_GRID_SIZE = 128;
export const DEFAULT_MAX_TRACE_STEPS = 32;

export type DiskMetricMode = 'used-squares' | 'region-count';

export interface DiskKey {
  readonly key: string;
}

export interface DiskAnalysis {
  readonly key: string;
  readonly size: number;
  readonly bits: Uint8Array;
  readonly rowUsedCounts: Int32Array;
  readonly usedCount: number;
  readonly regionIds: Int32Array;
  readonly regionCount: number;
}

export interface DiskTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: DiskMetricMode;
  readonly rowsRevealed: number;
  readonly usedSoFar: number;
  readonly regionsRevealed: number;
  readonly bits: Uint8Array;
  readonly regionIds: Int32Array;
  readonly summary: string;
}
