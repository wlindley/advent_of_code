# `2018/day01/shared` — Chronal Calibration Domain & Oscilloscope Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode SVG oscilloscope components for Advent of Code 2018 Day 1 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `FrequencyDrift`, `parseFrequencyDrift`, `computeFinalFrequency`, `findFirstRepeatedFrequency`, `traceFinalFrequency`, `traceFirstRepeat`, `FINAL_FREQUENCY_POLICY`, `FIRST_REPEAT_POLICY`, and `ChronalCalibrationSolver`. Contains zero React/DOM imports.
- `viz/CalibrationVisualizer.tsx` & `viz/FrequencyChartSvg.tsx`: shared interactive frequency waveform visualizer parameterized by `ChronalCalibrationSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 120` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: immutable `FrequencyDrift` entity with dynamic `netDrift` and `length` getters (no stored derived state) and frozen `CalibrationTraceFrame` snapshots.
- `parser.ts`: validates newline- or comma-separated signed integer tokens (`/^[+-]?\d+$/`) within safe-integer bounds and normalizes `-0` to `0`.
- `calibration.ts`: Part 1 net drift sum and Part 2 exact `O(N log N)` congruence-bucket repeat detector modulo `|netDrift|`, plus `O(1)`-per-sample trace builders with trailing history windows.
- `policy.ts` & `solver.ts`: strategy policies (`FINAL_FREQUENCY_POLICY`, `FIRST_REPEAT_POLICY`) injected into `ChronalCalibrationSolver`.
