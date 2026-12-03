# AoC 2018 Day 16 Part 1 — Chronal Classification

## User Documentation
Tests every observed `Before / Instruction / After` register transition against all 16 wrist-device opcodes and counts how many samples match 3 or more distinct opcodes.

- **Solver (`part1/domain/solver.ts`)**: `ChronalClassificationSolver` bound to `AMBIGUOUS_SAMPLES_POLICY`.
- **Manifest (`part1/index.ts`)**: registers metadata, single-sample example (`1`), solver, and `Part1Visualizer`.
- **CLI**: `npm run aoc -- run 2018 16 1`

## Developer Documentation
- Thin wrapper over `2018/day16/shared` and `2018/shared/wristDevice`: `part1/domain/` contains zero React imports and zero duplicated VM/classification logic.
- `part1/viz/Part1Visualizer.tsx` delegates directly to `ClassificationVisualizer` with the Part 1 solver.
