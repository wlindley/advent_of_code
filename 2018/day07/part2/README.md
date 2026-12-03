# 2018 Day 7 Part 2 — The Sum of Its Parts (5-Worker Parallel Assembly)

## Consumer Documentation

Schedules sleigh assembly steps across 5 parallel workers (each step `X` taking `60 + (X - 'A' + 1)` seconds, breaking ready-queue ties alphabetically) and returns the total completion time in seconds.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: with 2 workers and 0s base -> `15`s; with 5 workers and 60s base -> `253`s.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `PARALLEL_5_WORKERS_POLICY` from `2018/day07/shared` into `AssemblySolver` and `AssemblyVisualizer`, with zero edits to `shared/` or `part1/`.
