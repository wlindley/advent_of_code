/** Immutable 2D integer point using arbitrary-precision BigInt coordinates. */
export interface Point2D {
  readonly x: bigint;
  readonly y: bigint;
}

/** Creates an immutable 2D BigInt coordinate point. */
export function createPoint(x: bigint, y: bigint): Point2D {
  return Object.freeze({ x, y });
}

/** Formats a 2D point as canonical `x,y` AoC output. */
export function formatPoint(point: Point2D): string {
  return `${point.x},${point.y}`;
}

export type InstructionKind = 'at' | 'offset' | 'between';

/** Polymorphic location definition instruction supporting forward evaluation. */
export interface LocationInstruction {
  readonly kind: InstructionKind;
  readonly target: string;
  readonly dependencies: readonly string[];
  readonly lineIndex: number;
  evaluateForward(resolved: ReadonlyMap<string, Point2D>): Point2D;
  describe(): string;
}

/** Single resolved location node paired with its rule and dependency depth. */
export interface ResolvedNode {
  readonly name: string;
  readonly point: Point2D;
  readonly rule: LocationInstruction;
  readonly depth: number;
}

/** Pre-projected plot vertex for interactive dependency visualization. */
export interface PlottedLocation {
  readonly name: string;
  readonly x: bigint;
  readonly y: bigint;
  readonly depth: number;
  readonly orderIndex: number;
}

/** Directed dependency edge between resolved plot vertices. */
export interface PlottedEdge {
  readonly fromName: string;
  readonly toName: string;
  readonly toOrderIndex: number;
}

/** Complete immutable plot snapshot consumed by LocationCanvas. */
export interface LocationPlotData {
  readonly nodes: readonly PlottedLocation[];
  readonly edges: readonly PlottedEdge[];
  readonly targetNames: readonly string[];
  readonly answer: string;
}

/** Sampled resolution step snapshot for UI playback controls. */
export interface LocationTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly resolvedCount: number;
  readonly totalLocations: number;
  readonly activeName: string;
  readonly activeCoord: string;
  readonly ruleText: string;
  readonly kind: InstructionKind;
  readonly depth: number;
  readonly answerSoFar: string;
}
