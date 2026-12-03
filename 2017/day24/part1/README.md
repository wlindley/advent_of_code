# 2017 Day 24 Part 1 — Electromagnetic Moat

## User Documentation

Implements Advent of Code 2017 Day 24 Part 1 ("Electromagnetic Moat"):
- Parses `A/B` magnetic component pairs into frozen `BridgeComponent` records.
- Executes `STRONGEST_BRIDGE_POLICY` via `solver.solve(components)` to find the maximum bridge strength starting at port `0`.
- Produces bounded improvement milestone trace frames via `solver.trace(components, options)` and renders `Part1Visualizer`.

## Developer Documentation

- `domain/solver.ts` wires `new ElectromagneticMoatSolver(STRONGEST_BRIDGE_POLICY)` from `../../shared` with zero domain duplication.
- `domain/solver.test.ts` and `index.test.ts` verify the 8-component official example (`31`), bounded trace sampling, and manifest registration.
- `viz/Part1Visualizer.tsx` delegates to `../../shared/viz/BridgeVisualizer`.
