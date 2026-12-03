# 2018 Day 9 Part 1 — Marble Mania

## Consumer Guide

- **`solver`** (`./domain`): Pure TypeScript `PuzzleSolver<MarbleGameSpec, number, MarbleTraceFrame>` computing the winning Elf score at `1x` marble count.
- **`manifest`** (`./index.ts`): Registers puzzle metadata, official example (`32`), `solver`, and `Part1Visualizer`.

## Maintainer Guide

- Thin wrapper around `../shared`'s `MarbleManiaSolver(STANDARD_MARBLE_POLICY)` and `MarbleVisualizer`.
- Keeps `domain/` pure TypeScript and delegates `Int32Array` circular-list simulation, parsing, validation, and bounded tracing to `../shared`.
