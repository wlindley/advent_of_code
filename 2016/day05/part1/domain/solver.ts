import { DoorPasswordSolver, SEQUENTIAL_PASSWORD_POLICY } from '../../shared';

/** AoC 2016 Day 5 Part 1 solver cracking the 8-character door password sequentially. */
export const solver = new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 8, 0);
