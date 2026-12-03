# `2017/day02/shared` — Corruption Checksum Domain & Spreadsheet Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode spreadsheet visualizer for Advent of Code 2017 Day 2 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseSpreadsheet`, `evaluateSpreadsheet`, `traceSpreadsheet`, `MIN_MAX_DIFF_POLICY`, `EVEN_DIVISOR_POLICY`, `CorruptionChecksumSolver`, and frozen result/trace types. Contains zero React/DOM imports.
- `viz/ChecksumVisualizer.tsx` & `viz/SpreadsheetView.tsx`: shared interactive spreadsheet matrix visualizer parameterized by `CorruptionChecksumSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value types (`RowEvaluation`, `ChecksumResult`, `ChecksumTraceFrame`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseSpreadsheet` normalizes CRLF, skips blank lines, splits rows on `/\s+/`, validates safe integers, and returns a frozen matrix.
- `checksum.ts`: strategy policies (`MIN_MAX_DIFF_POLICY`, `EVEN_DIVISOR_POLICY`), `evaluateSpreadsheet`, bounded `traceSpreadsheet` using `sampleTraceIndices`/`validateMaxSteps`, and `CorruptionChecksumSolver`.
