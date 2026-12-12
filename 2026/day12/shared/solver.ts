import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { liftRoomPortals, reconstructRoomPath } from './lift';
import { computeMundanePortals } from './mundane';
import { parseWorkshopBlueprint } from './parser';
import {
  SIDE_E,
  SIDE_W,
  type PortalDistances,
  type WorkshopBlueprint,
  type WorkshopQueryPolicy,
  type WorkshopTraceFrame,
} from './types';

export const PART1_WORKSHOP_POLICY: WorkshopQueryPolicy = Object.freeze({
  rootRoom: 'T',
  expansions: 8,
  entrySide: SIDE_W,
  exitSide: SIDE_E,
});

function validatePolicy(policy: WorkshopQueryPolicy): void {
  if (!Number.isInteger(policy.expansions) || policy.expansions < 0) {
    throw new RangeError(`expansions must be a non-negative integer, got ${policy.expansions}`);
  }
}

function buildInitialPortals(bp: WorkshopBlueprint): Readonly<Record<string, PortalDistances>> {
  const result: Record<string, PortalDistances> = {};
  for (const name of bp.roomOrder) {
    result[name] = computeMundanePortals(bp.rooms[name]!.mundaneGrid, bp.doorCol, bp.doorRow);
  }
  return result;
}

function liftAllRooms(
  bp: WorkshopBlueprint,
  childPortals: Readonly<Record<string, PortalDistances>>,
): Readonly<Record<string, PortalDistances>> {
  const next: Record<string, PortalDistances> = {};
  for (const name of bp.roomOrder) {
    next[name] = liftRoomPortals(bp.rooms[name]!, childPortals, bp.recursiveSize);
  }
  return next;
}

function computePortalMask(portals: PortalDistances): number {
  let mask = 0;
  for (let s1 = 0; s1 < 4; s1 += 1) {
    for (let s2 = s1 + 1; s2 < 4; s2 += 1) {
      if (portals[s1 * 4 + s2] !== null) {
        mask |= (1 << s1) | (1 << s2);
      }
    }
  }
  return mask;
}

function sampleRootGrid(
  recursiveGrid: readonly string[],
  childPortals: Readonly<Record<string, PortalDistances>>,
  n: number,
): { readonly roomNames: readonly string[]; readonly activeMasks: readonly number[] } {
  const roomNames: string[] = [];
  const activeMasks: number[] = [];
  for (const row of recursiveGrid) {
    for (let c = 0; c < n; c += 1) {
      const name = row[c]!;
      roomNames.push(name);
      activeMasks.push(computePortalMask(childPortals[name]!));
    }
  }
  return { roomNames: Object.freeze(roomNames), activeMasks: Object.freeze(activeMasks) };
}

function buildTraceFrame(
  bp: WorkshopBlueprint,
  childPortals: Readonly<Record<string, PortalDistances>>,
  rootDistances: PortalDistances,
  expansion: number,
  policy: WorkshopQueryPolicy,
): WorkshopTraceFrame {
  const n = bp.recursiveSize;
  const rootRoom = bp.rooms[policy.rootRoom]!;
  const distance = rootDistances[policy.entrySide * 4 + policy.exitSide]!;
  if (distance === null) {
    throw new Error(`Target exit portal is unreachable at expansion ${expansion}`);
  }
  const sampled = sampleRootGrid(rootRoom.recursiveGrid, childPortals, n);
  const factor = BigInt(n) ** BigInt(expansion + 1);
  return Object.freeze({
    expansion,
    totalExpansions: policy.expansions,
    mapDimension: BigInt(bp.mundaneSize) * factor,
    distance,
    gridSize: n,
    roomNames: sampled.roomNames,
    activeMasks: sampled.activeMasks,
    pathSegments: reconstructRoomPath(rootRoom, childPortals, n, policy.entrySide, policy.exitSide),
  });
}

function requireRootRoom(blueprint: WorkshopBlueprint, rootName: string) {
  const rootRoom = blueprint.rooms[rootName];
  if (rootRoom === undefined) {
    throw new Error(`Root room "${rootName}" not found in workshop schematic`);
  }
  return rootRoom;
}

/** Hierarchical recursive-workshop shortest-path solver parameterized by `WorkshopQueryPolicy`. */
export class WorkshopSolver implements PuzzleSolver<WorkshopBlueprint, bigint, WorkshopTraceFrame> {
  private readonly policy: WorkshopQueryPolicy;

  constructor(policy: WorkshopQueryPolicy) {
    validatePolicy(policy);
    this.policy = Object.freeze({ ...policy });
  }

  parse(raw: string): WorkshopBlueprint {
    return parseWorkshopBlueprint(raw);
  }

  solve(blueprint: WorkshopBlueprint): bigint {
    const rootRoom = requireRootRoom(blueprint, this.policy.rootRoom);
    let portals = buildInitialPortals(blueprint);
    for (let exp = 0; exp < this.policy.expansions; exp += 1) {
      portals = liftAllRooms(blueprint, portals);
    }
    const rootDist = liftRoomPortals(rootRoom, portals, blueprint.recursiveSize);
    const answer = rootDist[this.policy.entrySide * 4 + this.policy.exitSide]!;
    if (answer === null) {
      throw new Error(`Target exit portal is unreachable from room "${this.policy.rootRoom}"`);
    }
    return answer;
  }

  trace(blueprint: WorkshopBlueprint, options?: TraceOptions): readonly WorkshopTraceFrame[] {
    const rootRoom = requireRootRoom(blueprint, this.policy.rootRoom);
    const frames: WorkshopTraceFrame[] = [];
    let portals = buildInitialPortals(blueprint);
    for (let exp = 0; exp <= this.policy.expansions; exp += 1) {
      const nextPortals = liftAllRooms(blueprint, portals);
      frames.push(buildTraceFrame(blueprint, portals, nextPortals[rootRoom.name]!, exp, this.policy));
      portals = nextPortals;
    }
    const limit = validateMaxSteps(options?.maxSteps, frames.length);
    const indices = sampleTraceIndices(frames.length, limit);
    return Object.freeze(indices.map((i) => frames[i]!));
  }
}
