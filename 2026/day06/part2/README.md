# 2026 Day 6 Part 2 — Obscured Airfield

## Consumer Guide
- `solver` (`./domain/solver.ts`) unfolds the airfield grid, recovers the unique dihedral `D4` orientation and translation aligning anchor lights `1`, `2`, and `3`, and returns the world `x,y` coordinates of light `2026` (or light `7` on the compact 3×3 example).
- `manifest` (`./index.ts`) registers Part 2 metadata, the official 3×3 calibrated example (`12,22`), and `Part2Visualizer`.

## Maintainer Guide
- Zero-churn Part 2: plugs `PART2_ORIENTATION_POLICY` directly into `AirfieldGridSolver` and `AirfieldVisualizer` from `../shared/` with zero modifications to `../shared/` or `../part1/`.
- All world coordinates and translation offsets use exact `BigInt` arithmetic.
