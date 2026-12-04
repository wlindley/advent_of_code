# 2015 Day 18 Part 1 — Like a GIF For Your Yard

## User Documentation

Simulates 100 generations of Conway's Game of Life (`B3/S23`) on a rectangular grid of yard lights (`#` = on, `.` = off) with off-grid neighbors treated as always off, then reports the number of lights remaining on.

- **Example Input**: 6×6 AoC example grid, yielding `4` lights on after 4 steps and remaining at `4` through step 100 (a stable 2×2 block).
- **Visualization**: Animated HiDPI grid playback (`0..100` generations) showing lit/off cells, per-generation births/deaths, and a lit-count history sparkline.

## Developer Documentation

- `domain/solver.ts`: exports `solver = new YardLifeSolver(STANDARD_CORNER_POLICY, DEFAULT_STEPS)`.
- `viz/Part1Visualizer.tsx`: thin wrapper rendering `YardLifeVisualizer` with `STANDARD_CORNER_POLICY` and `DEFAULT_STEPS`.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for site discovery and CLI execution.
