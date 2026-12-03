export const DEFAULT_MAX_TRACE_STEPS = 48;

export type TaxicabMode = 'final-destination' | 'first-revisit';

export type Turn = 'L' | 'R';

export interface TaxicabInstruction {
  readonly turn: Turn;
  readonly blocks: number;
}

export interface GridPoint {
  readonly x: number;
  readonly y: number;
}

export interface TaxicabTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: TaxicabMode;
  readonly instructionIndex: number;
  readonly instructionLabel: string;
  readonly heading: number;
  readonly position: GridPoint;
  readonly distance: number;
  readonly pathPoints: readonly GridPoint[];
  readonly revisitPoint: GridPoint | null;
  readonly summary: string;
}
