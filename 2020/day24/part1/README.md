# 2020 Day 24 Part 1 — Lobby Layout

## User Overview
Parses each line of hexagonal step instructions (`e`, `se`, `sw`, `w`, `nw`, `ne`), walks from the reference tile `(0, 0)` to its destination axial coordinate `(q, r)`, toggles that tile's side (white ↔ black), and counts the black tiles remaining after all instructions run.

## Developer Notes
- **Domain Entry (`domain/solver.ts`)**: Binds `LobbyLayoutSolver` to `INITIAL_FLOOR_POLICY` and re-exports `solver` via `domain/index.ts`.
- **Visualizer (`viz/LobbyPart1Visualizer.tsx`)**: Thin wrapper passing `solver` to `LobbyVisualizer` (pointy-top HiDPI Canvas 2D floor mosaic).
- **Manifest (`index.ts`)**: Exports `manifest` (`PuzzlePartManifest`) with the 20-line official example (`exampleAnswer: '10'`).
