import { REACHABLE_WATER_POLICY, ReservoirSolver } from '../../shared';

/** Part 1 solver counting all water-reachable tiles (`|` and `~`) within `minY..maxY`. */
export const solver = new ReservoirSolver(REACHABLE_WATER_POLICY);
