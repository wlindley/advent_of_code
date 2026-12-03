# 2017 Day 12 Part 1 — Digital Plumber

## User / Consumer Overview
- **Goal**: Determine the size of the connected component containing program ID `0` across an undirected program-pipe network.
- **Visualizer**: Displays union-merge progress, the active `fromId <-> toId` link, and a horizontal histogram comparing Group 0 against the largest remaining connected components.

## Developer / Maintainer Architecture
- `domain/solver.ts` instantiates `new DigitalPlumberSolver(GROUP_ZERO_SIZE_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `PlumbingVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
