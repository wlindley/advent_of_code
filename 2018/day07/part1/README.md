# 2018 Day 7 Part 1 — The Sum of Its Parts

## Consumer Guide

- **`solver`** (`./domain`): Pure TypeScript `PuzzleSolver<AssemblyGraph, string, AssemblyTraceFrame>` returning the lexicographical completion order.
- **`manifest`** (`./index.ts`): Registers metadata, official example (`CABDFE`), `solver`, and `Part1Visualizer`.

## Maintainer Guide

- Thin wrapper around `../shared`'s `AssemblySolver(LEXICOGRAPHICAL_ORDER_POLICY)` and `AssemblyVisualizer`.
- Keeps `domain/` pure TS and delegates all Kahn + `MinHeap` logic and cycle rejection to `../shared`.
