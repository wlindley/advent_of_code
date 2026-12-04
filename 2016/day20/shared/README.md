# AoC 2016 Day 20 Shared Firewall Domain

## User / Consumer Guide

`2016/day20/shared` provides the pure-TypeScript IPv4 firewall rule parser, `IntervalUnion`-backed policies (`LOWEST_ALLOWED_IP_POLICY` and `ALLOWED_IP_COUNT_POLICY`), and `FirewallSolver` for Advent of Code 2016 Day 20.

### Key Exports (`2016/day20/shared/index.ts`)

- `parseFirewallRules(raw)` — Parses non-empty `start-end` IPv4 ranges in `[0, 4294967295]` into a frozen `FirewallInput`.
- `LOWEST_ALLOWED_IP_POLICY` — Part 1 policy returning the lowest unblocked IP in `[0, maxIp]` (throws `RangeError` if fully blocked).
- `ALLOWED_IP_COUNT_POLICY` — Part 2 policy returning `(maxIp + 1n) - union.totalLength`.
- `findAllowedGaps(union, maxIp)` — Returns sorted disjoint allowed `ClosedInterval` gaps in `[0, maxIp]`.
- `formatIpv4Dotted(ip)` — Formats a 32-bit unsigned `bigint` in `a.b.c.d` dotted-quad notation.
- `FirewallSolver(policy, maxIp)` — Implements `PuzzleSolver<FirewallInput, string, FirewallFrame>` with sampled sweep-line coalescing traces.

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `firewall.ts` -> `index.ts`

- Reuses `ClosedInterval`, `IntervalUnion`, `validateMaxSteps`, and `sampleTraceIndices` directly from `shared/core` so interval coalescing and trace sampling are never duplicated.
- Rules are validated against `maxIp` on both `parse` and `solve`/`trace` so smaller test address spaces (e.g. `[0, 9]`) fail fast on out-of-range inputs.
- Visualization components live under `viz/` (`FirewallRangeCanvas.tsx`, `FirewallVisualizer.tsx`) and are never imported by `shared/index.ts`.
