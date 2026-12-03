# `2017/day09/shared` — Stream Lexer Domain & Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode stream-tape visualizer for Advent of Code 2017 Day 9 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseStream`, `analyzeStream`, `traceStream`, `GROUP_SCORE_POLICY`, `GARBAGE_CHARS_POLICY`, `StreamProcessingSolver`, and frozen trace/model types. Contains zero React/DOM imports.
- `viz/StreamVisualizer.tsx` & `viz/StreamWindowView.tsx`: shared interactive sliding-window character-tape visualizer parameterized by `StreamProcessingSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: `DEFAULT_MAX_TRACE_STEPS`, `STREAM_WINDOW_CHARS`, `StreamMode`, `CharKind`, `StreamToken`, `StreamAnalysis`, and `StreamTraceFrame`.
- `parser.ts`: `parseStream` trims outer whitespace and rejects empty inputs.
- `stream.ts`: single-pass finite-state lexer (`analyzeStream`, `traceStream` sampling via `sampleTraceIndices` & `validateMaxSteps`, and policy-parameterized `StreamProcessingSolver`).
