import { LAST_SURVIVOR_POLICY, MineCartSolver } from '../../shared';

/** Part 2 solver removing colliding mine carts immediately and locating the final surviving cart. */
export const solver = new MineCartSolver(LAST_SURVIVOR_POLICY);
