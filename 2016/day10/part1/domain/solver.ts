import { BalanceBotsSolver, createComparatorPolicy } from '../../shared';

/** AoC 2016 Day 10 Part 1 solver identifying the bot comparing microchips 17 and 61. */
export const solver = new BalanceBotsSolver(createComparatorPolicy(17, 61));
