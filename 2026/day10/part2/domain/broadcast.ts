import {
  multiplyRegionCounts,
  type Direction,
  type ExpansePlan,
  type ExpanseRoutingPolicy,
  type IceExpanse,
  type IceRegion,
  type RegionPlan,
  type RobotFrame,
} from '../../shared';
import { findOptimalBroadcast } from './broadcastSearch';

function buildBroadcastFrames(region: IceRegion, dirs: readonly Direction[]): readonly RobotFrame[] {
  let pos: readonly number[] = region.robots;
  const frames: RobotFrame[] = [Object.freeze({ positions: pos, actionLabel: 'Start' })];
  for (const dir of dirs) {
    pos = Object.freeze(pos.map((p) => region.stepFrom(p, dir)));
    frames.push(Object.freeze({ positions: pos, actionLabel: `ALL: ${dir}` }));
  }
  return Object.freeze(frames);
}

/** Solves minimum broadcast instructions and builds synchronized frames for one region. */
export function solveBroadcastRegion(region: IceRegion): RegionPlan {
  const dirs = findOptimalBroadcast(region);
  const frames = buildBroadcastFrames(region, dirs);
  return Object.freeze({ regionIndex: region.index, minInstructions: BigInt(dirs.length), frames });
}

/** Part 2 policy: simultaneous broadcast instructions across all robots in each region. */
export const BROADCAST_ROUTING_POLICY: ExpanseRoutingPolicy = Object.freeze({
  metricLabel: 'Broadcast Product',
  solveExpanse: (expanse: IceExpanse): ExpansePlan => {
    const regions = expanse.regions.map(solveBroadcastRegion);
    return Object.freeze({ regions: Object.freeze(regions), answer: multiplyRegionCounts(regions) });
  },
});
