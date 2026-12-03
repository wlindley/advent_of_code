# `2016/day03/shared` — Squares With Three Sides Domain & Geometry Visualizer

## Consumer Guide
Pure TypeScript triangle-inequality domain primitives and shared light-mode SVG geometric visualizer for Advent of Code 2016 Day 3.

- `index.ts`: pure TypeScript barrel exporting `parseSideRows`, `isValidTriangle`, `evaluateTriangle`, `ROW_GROUPING_POLICY`, `COLUMN_GROUPING_POLICY`, `TrianglesSolver`, and frozen triangle/trace types. Zero React/DOM imports.
- `viz/TriangleVisualizer.tsx` & `viz/TriangleGeometryView.tsx`: shared interactive geometric sketch parameterized by `TrianglesSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen domain value types (`Triple`, `TriangleGroupingMode`, `TriangleCheck`, `TriangleTraceFrame`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseSideRows` trims outer blank lines, validates 3 positive safe integers per row, and returns a frozen array of frozen triples.
- `triangles.ts`: strict triangle inequality evaluation (`a + b > c`), `ROW_GROUPING_POLICY`, `COLUMN_GROUPING_POLICY` (requires `rows.length % 3 === 0`), bounded trace sampling via `sampleTraceIndices`/`validateMaxSteps`, and `TrianglesSolver`.
