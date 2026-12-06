# 2026 Day 6 Part 1 — Obscured Airfield

## Consumer Guide
- `solver` (`./domain/solver.ts`) unfolds the square airfield wiring manual and returns the unique middle light ID.
- `manifest` (`./index.ts`) registers Part 1 metadata, the official 3×3 example (`6`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper binding `CENTER_LIGHT_POLICY` into `AirfieldGridSolver` and `AirfieldVisualizer` from `../shared/`.
- Full grid unfolding and wire verification live in `../shared/unfold.ts`.
