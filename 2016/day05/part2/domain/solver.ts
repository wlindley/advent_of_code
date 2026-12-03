import { DoorPasswordSolver, POSITIONAL_PASSWORD_POLICY } from '../../shared';

/** AoC 2016 Day 5 Part 2 solver filling 8 password slots positionally via MD5. */
export const solver = new DoorPasswordSolver(POSITIONAL_PASSWORD_POLICY, 8, 0);
