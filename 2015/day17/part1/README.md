# 2015 Day 17 Part 1 — No Such Thing as Too Much

## User Documentation

Counts all distinct combinations of eggnog containers whose capacities sum to exactly 150 liters.

- **Example Input**: `120, 90, 60, 30, 30` (6× scaled version of the 25-liter puzzle example so it executes at the 150-liter target), yielding `4` valid combinations (`[120, 30]`, `[120, 30]`, `[90, 60]`, `[90, 30, 30]`).
- **Visualization**: Animated 2D DP playback showing how container-count histograms (`k`) and intermediate volume reachability (`0..150 L`) evolve as each container is processed.

## Developer Documentation

- `domain/solver.ts`: exports `solver = new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, TARGET_EGGNOG_LITERS)`.
- `viz/Part1Visualizer.tsx`: thin wrapper rendering `EggnogVisualizer` with `ALL_COMBINATIONS_POLICY` and `TARGET_EGGNOG_LITERS`.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for site discovery and CLI execution.
