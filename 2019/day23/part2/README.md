# 2019 Day 23 Part 2 — Category Six (NAT Idle Wakeup)

## Consumer Documentation

Runs the 50-NIC Intcode network with a NAT device at address `255`, forwarding the most recently stored `(X, Y)` packet to NIC `0` whenever all queues are empty and idle, and returning the first `Y` value delivered twice in a row.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Synthetic Intcode example**: `EXAMPLE_NIC_PROGRAM` -> `200`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `REPEATED_NAT_Y_POLICY` from `2019/day23/shared` into `CategorySixSolver` and `NetworkVisualizer`, with zero edits to `shared/`, `part1/`, or `2019/shared/intcode/`.
