export const DEFAULT_MAX_TRACE_STEPS = 48;

export type KeypadMode = 'standard-3x3' | 'diamond-5x5';

export type MoveDir = 'U' | 'D' | 'L' | 'R';

export interface KeypadPos {
  readonly row: number;
  readonly col: number;
}

export interface KeypadLayout {
  readonly mode: KeypadMode;
  readonly rows: number;
  readonly cols: number;
  readonly cells: readonly (readonly (string | null)[])[];
  readonly startPos: KeypadPos;
}

export interface KeypadTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: KeypadMode;
  readonly layout: KeypadLayout;
  readonly lineIndex: number;
  readonly moveIndex: number;
  readonly lastMove: MoveDir | null;
  readonly wasBlocked: boolean;
  readonly currentPos: KeypadPos;
  readonly currentKey: string;
  readonly codeSoFar: string;
  readonly justPressed: boolean;
  readonly summary: string;
}
