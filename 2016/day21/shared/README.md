# AoC 2016 Day 21 Shared Scrambler Domain

## User / Consumer Guide

`2016/day21/shared` provides the pure-TypeScript instruction parser, polymorphic `ScrambleOperation` implementations, and bidirectional `ScramblerSolver` for Advent of Code 2016 Day 21 ("Scrambled Letters and Hash").

### Key Exports (`2016/day21/shared/index.ts`)

- `parseScrambleProgram(raw)` — Parses non-empty scrambling instructions into a frozen `ScramblerInput` (throws on empty input or unrecognized lines).
- `SwapPositionOp`, `SwapLetterOp`, `RotateStepsOp`, `RotateByLetterOp`, `ReverseSpanOp`, `MovePositionOp` — Polymorphic `ScrambleOperation` classes implementing both `apply(chars)` and exact `invert(chars)` with bounds/presence validation.
- `ScramblerSolver(seed, direction)` — Implements `PuzzleSolver<ScramblerInput, string, ScramblerFrame>` for `'forward'` scrambling and `'reverse'` unscrambling with sampled trace snapshots.

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `operations.ts` -> `parser.ts` -> `scrambler.ts` -> `index.ts`

- Cyclic shifts delegate to `euclideanMod` in `shared/core/math.ts`, and trace downsampling delegates to `validateMaxSteps` and `sampleTraceIndices` in `shared/core/trace.ts`.
- `RotateByLetterOp.invert` searches all candidate preimage indices `0..len-1` and throws `RangeError` unless a unique preimage exists (bijective for length 8).
- Visualization components live under `viz/` (`PasswordTilesView.tsx`, `ScramblerVisualizer.tsx`) and are never imported by `shared/index.ts`.
