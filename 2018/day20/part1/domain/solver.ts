import { FURTHEST_ROOM_POLICY, RegularMapSolver } from '../../shared';

/** Part 1 solver computing the maximum shortest-path door count from `(0, 0)`. */
export const solver = new RegularMapSolver(FURTHEST_ROOM_POLICY);
