# 2026 Day 9 Shared Module — Peaceful Parlor

## Consumer Guide
Import pure-TS PCB mainboard parsing, edge-constraint modeling, and policy-driven deduction from `./index.ts`:
- `parseMainboard(raw)` parses rectangular `#`, `.`, and two-way pipe grids into an immutable `MainboardGrid`.
- `BoardConstraints` stores edge states (`-1`, `0`, `1`) in flat `Int8Array` buffers and resolves local degree-2 cells.
- `MainboardSolver` + `MainboardDeductionPolicy` (e.g., `LOCAL_DEGREE_POLICY`) compute exact `BigInt` print times and wave snapshots.

Import light-mode React visualizers from `./viz/MainboardVisualizer.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- Keep `MainboardGrid` and `BoardConstraints` strictly decoupled from Part 1's local propagation limit so Part 2 policies can swap in global or multi-step deduction rules with zero edits here.
