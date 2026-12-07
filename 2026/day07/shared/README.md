# 2026 Day 7 Shared Module — Lava Flows

## Consumer Guide
Import pure-TS location instruction parsing, iterative forward resolution, and the policy-driven solver from `./index.ts`:
- `parseLocationManual(raw)` parses `at`, `offset`, and `between` instructions into an immutable `LocationManual` while preserving duplicate or unresolved entries outside the target component.
- `resolveTargetForward(manual, target)` computes exact `BigInt` coordinates for a target location and its reachable dependency DAG in post-order without recursion limits.
- `LocationSolver` + `LocationPolicy` (e.g., `SHOVEL_LOCATION_POLICY`) implement `PuzzleSolver` with endpoint-preserving trace sampling and plot projections.

Import light-mode React visualizers from `./viz/LocationVisualizer.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- Keep all instruction subclasses immutable (`Object.freeze`) and polymorphic via `LocationInstruction`.
- Keep `LocationManual` validation structural (not Part-1-specific) so Part 2 policies can reuse the same parsed model with zero edits here.
