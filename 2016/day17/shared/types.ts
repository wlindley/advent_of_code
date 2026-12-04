export const GRID_SIZE = 4;
export const VAULT_X = 3;
export const VAULT_Y = 3;
export const DEFAULT_MAX_TRACE_STEPS = 500;

export type Direction = 'U' | 'D' | 'L' | 'R';

export type VaultSearchMode = 'shortest' | 'longest';

export interface DoorStates {
  readonly up: boolean;
  readonly down: boolean;
  readonly left: boolean;
  readonly right: boolean;
}

export interface VaultSearchResult<TAnswer> {
  readonly answer: TAnswer;
  readonly winningPath: string;
  readonly exploredStates: number;
  readonly reachedCount: number;
}

export interface VaultSearchPolicy<TAnswer> {
  readonly mode: VaultSearchMode;
  solve(passcode: string): VaultSearchResult<TAnswer>;
}

export interface VaultTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly x: number;
  readonly y: number;
  readonly direction: Direction | null;
  readonly pathSoFar: string;
  readonly hashPrefix: string;
  readonly doors: DoorStates;
  readonly atVault: boolean;
  readonly exploredStates: number;
  readonly reachedCount: number;
}
