import { BalanceBotsSolver, createOutputProductPolicy } from '../../shared';

/** AoC 2016 Day 10 Part 2 solver multiplying one chip from each of output bins 0, 1, and 2. */
export const solver = new BalanceBotsSolver(createOutputProductPolicy([0, 1, 2]));
