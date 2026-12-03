export const DEFAULT_MAX_TRACE_STEPS = 48;

export type TowerMode = 'bottom-program' | 'balanced-weight';

export interface ProgramSpec {
  readonly name: string;
  readonly weight: number;
  readonly children: readonly string[];
}

export interface DiscChildSummary {
  readonly name: string;
  readonly ownWeight: number;
  readonly subtreeWeight: number;
  readonly isOutlier: boolean;
}

export interface BalanceFix {
  readonly rootName: string;
  readonly culpritName: string;
  readonly currentWeight: number;
  readonly correctedWeight: number;
  readonly delta: number;
  readonly pathFromRoot: readonly string[];
}

export interface TowerTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: TowerMode;
  readonly focusName: string;
  readonly focusWeight: number;
  readonly focusSubtreeWeight: number;
  readonly depth: number;
  readonly children: readonly DiscChildSummary[];
  readonly pathSoFar: readonly string[];
  readonly answerPreview: string;
  readonly summary: string;
}
