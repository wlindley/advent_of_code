# 2015 Day 13 Part 1 — Knights of the Dinner Table

## User Documentation

Given pairwise directed happiness rules (`X would gain/lose N happiness units by sitting next to Y.`), computes the maximum total happiness achievable around a circular dinner table where every guest has two neighbors.

- **Example Input**: 4 guests (Alice, Bob, Carol, David) -> `330`
- **Visualization**: Animated round banquet table showing seats placed sequentially and the closing cycle edge, plus signed mutual happiness badges and a full pair breakdown table.

## Developer Documentation

- `domain/solver.ts`: exports `solver = new DinnerTableSolver(GUESTS_ONLY_POLICY)`.
- `viz/Part1Visualizer.tsx`: thin wrapper rendering `DinnerTableVisualizer` with `GUESTS_ONLY_POLICY`.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for site discovery and CLI execution.
