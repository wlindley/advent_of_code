# 2026 Day 6 Shared Module — Obscured Airfield

## Consumer Guide
Import pure-TS wiring manual parsing, deterministic square-grid unfolding, and the policy-driven solver from `./index.ts`:
- `parseWiringManual(raw)` parses undirected `id-n1,n2,...` lines into a symmetric `LightGraph`.
- `unfoldSquareGrid(graph)` reconstructs the full `N x N` `UnfoldedLightGrid` in `O(V)` time and verifies every orthogonal wire.
- `AirfieldGridSolver` + `AirfieldGridPolicy` (e.g., `CENTER_LIGHT_POLICY`) implement `PuzzleSolver` with endpoint-preserving trace sampling.

Import light-mode React visualizers from `./viz/AirfieldVisualizer.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- Grid reconstruction anchors on the lexicographically smallest degree-2 corner, traces the top border via degree `<= 3` neighbors, completes all subsequent rows by unique square completion, and verifies exact orthogonal adjacency across all cells.
- `UnfoldedLightGrid` freezes its row-major cell buffer and exposes derived properties (`size`, `centerId`, `corners`) without redundant stored state.
