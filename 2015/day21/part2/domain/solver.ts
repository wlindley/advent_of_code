import { PLAYER_MAX_HP, PRICIEST_DEFEAT_POLICY, RpgSimulatorSolver } from '../../shared';

/** Solver for AoC 2015 Day 21 Part 2: most gold spent on equipment while still losing the fight. */
export const solver = new RpgSimulatorSolver(PRICIEST_DEFEAT_POLICY, PLAYER_MAX_HP);
