# 2017 Day 23 — Shared Coprocessor VM Domain & Visualizer

## User Documentation

Shared domain engine and interactive Coprocessor VM visualizer for Advent of Code 2017 Day 23 ("Coprocessor Conflagration").

### Public API (`shared/index.ts`)
- `parseCoprocessorProgram(raw)` — parses Coprocessor assembly (`set`, `sub`, `mul`, `jnz`) with `bigint` immediates, pre-formats canonical lines, and detects any 16-instruction `O(b^2)` trial-division composite loop.
- `CoprocessorSolver` — implements `PuzzleSolver<CoprocessorProgram, bigint, CoprocessorTraceFrame>` parameterized by `CoprocessorPolicy`.
- `DEBUG_MUL_COUNT_POLICY` (Part 1) — runs with `a = 0n` (raw stepping) and returns total `mul` instructions executed.
- `RELEASE_H_VALUE_POLICY` (Part 2) — runs with `a = 1n` and `O(sqrt(b))` composite-loop acceleration, returning final register `h`.

### Shared Visualizer (`shared/viz/CoprocessorVisualizer.tsx`)
- Renders a bounded playback trace (`<= 120` frames) with an 8-register bank (`a..h`), assembly listing with active IP and composite-loop region highlights, and either live `mul` inspection (debug mode) or prime/composite factor check table (release mode).

## Developer Documentation

### Module DAG
`types.ts` -> `accelerator.ts` -> `parser.ts` -> `machine.ts` -> `policies.ts` -> `index.ts`

- **Exact Acceleration Equivalence**: When `accelerate` is enabled and `ip === loop.startIp` with `register(targetReg) >= 3n`, `CoprocessorVm` computes `findSmallestFactor(b)` in `O(sqrt(b))` and updates `flagReg`, `outerReg`, `innerReg`, `scratchReg`, `mulCount += (b - 2n)^2`, and `ip = loop.exitIp` bit-for-bit identically to raw execution.
- **Bounded Trace**: `CoprocessorSolver.trace` uses two-pass uniform sampling via `sampleTraceIndices` and retains a sliding window of `RECENT_CHECKS_LIMIT` (`14`) factor checks.
