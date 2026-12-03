# 2016 Day 9 Shared Domain & Visualizer

## User Guide

Shared parser, decompression length engine, and interactive stream visualizer for **Explosives in Cyberspace** (Advent of Code 2016 Day 9).

- `parseCompressedStream(rawInput)` strips all whitespace (`/\s+/g`) and rejects empty input.
- `parseMarkerAt(stream, openIndex, rangeEnd)` validates `(<length>x<repeat>)` syntax (`>= 1` safe integers) and ensures the payload fits inside `[openIndex, rangeEnd)`.
- `DecompressionSolver(policy)` implements `PuzzleSolver<string, bigint, DecompressionTraceFrame>`:
  - `V1_FLAT_POLICY` (`mode: 'v1'`, `recursive: false`): measures marker payloads as raw literal spans (Part 1).
  - `V2_RECURSIVE_POLICY` (`mode: 'v2'`, `recursive: true`): recursively measures marker payloads (Part 2).
- `DecompressionVisualizer` renders a light-mode sliding-window stream inspector (`MarkerStreamView`) highlighting active markers, payloads, literals, formula breakdowns, and exact + compact `bigint` totals.

## Developer Guide

- **Module DAG**: `types.ts` <- `parser.ts` <- `decompress.ts` <- `index.ts`. `index.ts` is 100% pure TypeScript with zero `viz/` imports; React UI components live exclusively under `viz/*.tsx`.
- **Memory & Precision Invariants**: Decompressed output is never materialized in memory; `measureDecompressedLength` accumulates exact `bigint` totals directly over `[start, end)` index slices.
- **Trace Sampling**: `trace(compressed, options)` records top-level literal runs and markers, sampled via `sampleTraceIndices` up to `DEFAULT_MAX_TRACE_STEPS` (`500`).
