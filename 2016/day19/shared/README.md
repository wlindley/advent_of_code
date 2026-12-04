# AoC 2016 Day 19 Shared Josephus Domain

## User / Consumer Guide

`2016/day19/shared` provides the pure-TypeScript Elf-circle parser, closed-form `O(log N)` Josephus policies (`STEAL_LEFT_POLICY` and `STEAL_ACROSS_POLICY`), and `JosephusSolver` for AoC 2016 Day 19.

### Key Exports (`2016/day19/shared/index.ts`)

- `parseElfCount(raw)` — Trims whitespace and validates a single positive safe integer `N >= 1`.
- `STEAL_LEFT_POLICY` — Part 1 policy (`p = 2^floor(log2 N)`, winner `2 * (N - p) + 1`).
- `STEAL_ACROSS_POLICY` — Part 2 policy (`p = 3^k < N`, winner `N - p` for `N <= 2p` or `2N - 3p` for `N > 2p`).
- `JosephusSolver(policy)` — Implements `PuzzleSolver<JosephusInput, string, JosephusFrame>` with `O(log N)` solving and dual-mode tracing (`simulation` for `N <= 48`, `analytic` reduction steps for `N > 48`).

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `josephus.ts` -> `index.ts`

- Both policies implement `JosephusPolicy` so Part 1 and Part 2 share the exact same solver, parser, and dual-mode visualizer without code duplication.
- Powers of 2 and 3 are computed iteratively via safe multiplication rather than bit shifts so arbitrarily large safe integers (`<= Number.MAX_SAFE_INTEGER`) remain exact.
- Visualization components live under `viz/` (`JosephusCircleCanvas.tsx`, `JosephusVisualizer.tsx`) and are never imported by `shared/index.ts`.
