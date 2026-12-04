import { ALLOWED_IP_COUNT_POLICY, FirewallSolver, MAX_IPV4 } from '../../shared';

/** AoC 2016 Day 20 Part 2 solver (total allowed IPv4 addresses). */
export const solver = new FirewallSolver(ALLOWED_IP_COUNT_POLICY, MAX_IPV4);
