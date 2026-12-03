export const DEFAULT_MAX_TRACE_STEPS = 48;

export type BridgeMode = 'strongest' | 'longest';

export interface BridgeObjectivePolicy {
  readonly mode: BridgeMode;
  isBetter(length: number, strength: number, bestLength: number, bestStrength: number): boolean;
  formatSummary(length: number, strength: number, statesExplored: number): string;
}

export interface BridgeComponent {
  readonly id: number;
  readonly portA: number;
  readonly portB: number;
}

export interface OrientedSegment {
  readonly id: number;
  readonly fromPort: number;
  readonly toPort: number;
}

export interface BridgeImprovement {
  readonly statesExplored: number;
  readonly strength: number;
  readonly length: number;
  readonly path: readonly OrientedSegment[];
}

export interface BridgeSearchResult {
  readonly bestStrength: number;
  readonly bestLength: number;
  readonly bestPath: readonly OrientedSegment[];
  readonly statesExplored: number;
  readonly improvements: readonly BridgeImprovement[];
}

export interface BridgeTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: BridgeMode;
  readonly statesExplored: number;
  readonly strength: number;
  readonly length: number;
  readonly path: readonly OrientedSegment[];
  readonly componentCount: number;
  readonly summary: string;
}
