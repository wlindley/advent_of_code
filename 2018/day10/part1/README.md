# 2018 Day 10 Part 1 — The Stars Align

## Consumer Guide

- **`solver`** (`./domain`): Pure TypeScript `PuzzleSolver<StarField, string, StarTraceFrame>` returning the decoded uppercase message at alignment time.
- **`manifest`** (`./index.ts`): Registers puzzle metadata, official example (`HI`), `solver`, and `Part1Visualizer`.

## Maintainer Guide

- Thin wrapper binding `SKY_MESSAGE_POLICY` into `StarsAlignSolver` and delegating visualization to `StarsVisualizer`.
- Keeps `domain/` pure TypeScript and delegates ternary search, raster OCR, validation, and bounded convergence tracing to `../shared`.
