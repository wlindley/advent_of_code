import { FirewallSolver, LOWEST_ALLOWED_IP_POLICY, MAX_IPV4 } from '../../shared';

/** AoC 2016 Day 20 Part 1 solver (lowest unblocked IPv4 address in `[0, 2^32 - 1]`). */
export const solver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, MAX_IPV4);
