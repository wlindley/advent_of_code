# Advent of Code 2016 — Day 20, Part 2: Firewall Rules

## Consumer Overview

Counts how many total 32-bit IPv4 addresses in `[0, 4294967295]` are allowed (not covered by any blocked range).

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new FirewallSolver(ALLOWED_IP_COUNT_POLICY, MAX_IPV4)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `ALLOWED_IP_COUNT_POLICY` with zero Part 1 imports and zero edits to shared domain or canvas code.
