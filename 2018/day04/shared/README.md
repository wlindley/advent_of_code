# `2018/day04/shared` — Repose Record Domain & Sleep Heatmap Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode SVG heatmap visualizer for Advent of Code 2018 Day 4 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseGuardLog`, `extractSleepIntervals`, `buildSleepProfiles`, `selectByTotalSleep`, `selectByMostFrequentMinute`, `traceGuardSchedule`, `STRATEGY_1_POLICY`, `STRATEGY_2_POLICY`, `ReposeRecordSolver`, and `GuardSleepProfile`. Contains zero React/DOM imports.
- `viz/ReposeVisualizer.tsx` & `viz/SleepHeatmapSvg.tsx`: shared interactive midnight-hour sleep heatmap with `<PlaybackControls>` capped at `DEFAULT_MAX_TRACE_STEPS = 80` frames.

## Maintainer Guide
- `types.ts`: immutable `GuardSleepProfile` (dynamic `totalMinutesAsleep`, `peakMinute`, `peakCount` getters) and frozen entry, interval, selection, and trace frame types.
- `parser.ts`: parses `[YYYY-MM-DD HH:MM] ...` records and sorts chronologically by timestamp.
- `schedule.ts`: validates strict guard sleep/wake state transitions into half-open `[startMinute, endMinute)` intervals, builds 60-minute guard histograms, implements Strategy 1 & Strategy 2 selectors, and samples trace frames via `sampleTraceIndices`.
- `policy.ts` & `solver.ts`: strategy policies (`STRATEGY_1_POLICY`, `STRATEGY_2_POLICY`) injected into `ReposeRecordSolver`.
