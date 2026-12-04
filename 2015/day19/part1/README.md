# 2015 Day 19 Part 1 — Medicine for Rudolph

## Consumer Documentation

Counts distinct molecules reachable in a single replacement step from the parsed medicine molecule.

### Entrypoints
- `domain/solver.ts`: exports `solver = new MedicineSolver(CALIBRATION_STRATEGY)` (`PuzzleSolver<PlantSpec, string, CalibrationStep>`).
- `viz/Part1Visualizer.tsx`: renders `CalibrationVisualizer` with bounded step playback.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 19`, `part: 1`, `exampleAnswer: '4'`).

---

## Maintainer Documentation

Thin entrypoint delegating all parsing, solving, tracing, and visualization to `2015/day19/shared`.
- `domain/` contains zero React/DOM imports and zero duplicated logic.
- `viz/Part1Visualizer.tsx` forwards `rawInput` directly to `CalibrationVisualizer`.
