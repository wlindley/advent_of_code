# AoC 2016 Day 20 Part 1: Firewall Rules

## User Guide

- **Input**: One inclusive `start-end` IPv4 range per non-empty line, with integers in `[0, 4294967295]`.
- **Output**: The lowest-valued IPv4 address in `[0, 4294967295]` that is not blocked by any rule.
- **Visualizer**: Animates sorted sweep-line `IntervalUnion` coalescing across the `[0, 4294967295]` address bar, highlighting merged blocked bands, emerald allowed gaps, and the lowest allowed IP pin with dotted-quad formatting.

## Developer Guide

- `domain/solver.ts` exports `solver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, MAX_IPV4)` from `2016/day20/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `FirewallVisualizer` in `2016/day20/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by the site registry.
