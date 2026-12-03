export const EROSION_MOD = 20183;
export const X_AXIS_MULT = 16807;
export const Y_AXIS_MULT = 48271;

export const REGION_ROCKY = 0;
export const REGION_WET = 1;
export const REGION_NARROW = 2;

export const TOOL_NEITHER = 0;
export const TOOL_TORCH = 1;
export const TOOL_CLIMBING = 2;

export const DEFAULT_MAX_TRACE_STEPS = 400;

export type RegionType = 0 | 1 | 2;
export type ToolType = 0 | 1 | 2;
export type MazeMode = 'risk-level' | 'fastest-rescue';

export interface RescueStep {
  readonly x: number;
  readonly y: number;
  readonly tool: ToolType;
  readonly minutes: number;
  readonly switched: boolean;
}

function assertNonNegInt(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative integer, got ${value}`);
  }
}

/** Validated, immutable cave depth and rescue target specification. */
export class CaveSpec {
  readonly depth: number;
  readonly targetX: number;
  readonly targetY: number;

  constructor(depth: number, targetX: number, targetY: number) {
    assertNonNegInt(depth, 'depth');
    assertNonNegInt(targetX, 'targetX');
    assertNonNegInt(targetY, 'targetY');
    this.depth = depth;
    this.targetX = targetX;
    this.targetY = targetY;
    Object.freeze(this);
  }
}
