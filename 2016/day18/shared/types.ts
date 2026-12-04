export const DEFAULT_MAX_TRACE_STEPS = 500;
export const WINDOW_ROWS = 40;

export interface TrapFloorInput {
  readonly initialRow: string;
  readonly width: number;
}

export interface TrapFloorFrame {
  readonly rowIndex: number;
  readonly totalRows: number;
  readonly currentRow: string;
  readonly windowStartRow: number;
  readonly windowRows: readonly string[];
  readonly rowSafeCount: number;
  readonly rowTrapCount: number;
  readonly cumulativeSafeCount: number;
  readonly cumulativeTrapCount: number;
}

export interface TrapFloorSummary {
  readonly width: number;
  readonly totalRows: number;
  readonly safeCount: number;
  readonly trapCount: number;
}
