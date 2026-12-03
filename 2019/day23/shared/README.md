# Day 23 Shared Category Six Kernel

Pure TypeScript 50-NIC Intcode network simulator, NAT (255) policy abstraction, bounded trace sampler, and light-mode SVG ring visualizer shared across Advent of Code 2019 Day 23 Parts 1 and 2.

## Consumer Guide

- `CategorySixSolver`: `PuzzleSolver<IntcodeProgram, bigint, NetworkTraceFrame>` parameterized by `FIRST_NAT_Y_POLICY` (Part 1) or `REPEATED_NAT_Y_POLICY` (Part 2).
- `simulateNetwork(program, policy, options)`: Runs 50 `IntcodeMachine` instances (`0..49`), routes `(dest, x, y)` triplets, feeds `-1` idle polls when no NIC is running, and detects confirmed idle rounds for NAT delivery.
- `EXAMPLE_NIC_PROGRAM`: Self-contained 50-NIC Intcode test program yielding `142` (Part 1) and `200` (Part 2).
- `viz/NetworkVisualizer.tsx`: Interactive playback UI with telemetry badges, `NetworkRingSvg` packet-arc diagram, and `PlaybackControls`.

## Maintainer Architecture

Module DAG (strictly acyclic, zero `viz/` imports in `shared/index.ts`):
- `types.ts` -> standalone constants and immutable trace/policy contracts
- `policy.ts` -> `types.ts` (`FIRST_NAT_Y_POLICY`, `REPEATED_NAT_Y_POLICY`)
- `nicCluster.ts` -> `../../shared/intcode`, `types.ts`
- `network.ts` -> `../../../shared/core`, `../../shared/intcode`, `nicCluster.ts`, `types.ts`
- `exampleProgram.ts` -> standalone Intcode example constants
- `solver.ts` -> `../../../shared/core`, `../../shared/intcode`, `network.ts`, `types.ts`
- `viz/NetworkRingSvg.tsx` & `viz/NetworkVisualizer.tsx` -> React light-mode SVG UI consuming `shared/index.ts` and `shared/viz`
