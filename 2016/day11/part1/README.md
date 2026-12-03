# AoC 2016 Day 11 Part 1: Radioisotope Thermoelectric Generators

## User Guide

- **Input**: Four floor description lines (`first` through `fourth`) listing generators, compatible microchips, or `nothing relevant`.
- **Output**: Minimum elevator steps to bring all generators and microchips to floor 4 without exposing any unshielded microchip to another generator.
- **Visualizer**: Displays all four floors (`F4` down to `F1`), the elevator car `[E]` and carried items, `G`/`M` badges with shielded-pair markers, step narration, and canonical BFS metrics.

## Developer Guide

- `domain/solver.ts` instantiates `new RtgFacilitySolver(STANDARD_SETUP_POLICY)` from `2016/day11/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `FacilityVisualizer` in `2016/day11/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
