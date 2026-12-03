# 2021 Day 25 Shared Seafloor Module

## Consumer Overview
Provides the immutable `SeafloorMap` grid model, `parseSeafloorMap`, and toroidal double-buffered simulation helpers (`stepSeafloor`, `simulateUntilDeadlock`, `traceSeafloorSimulation`).

## Developer Notes
- `SeafloorMap` encapsulates a defensive `Uint8Array` (`0 = .`, `1 = >`, `2 = v`) and derives herd counts dynamically with zero stored derived state.
- `simulator.ts` precomputes `nextCol` and `nextRowOffset` wrap tables and alternates `current` and `scratch` buffers for simultaneous east-then-south phases.
- `traceSeafloorSimulation` performs a two-pass bounded sample (default 80 frames) preserving step `0` and `deadlockStep`.
