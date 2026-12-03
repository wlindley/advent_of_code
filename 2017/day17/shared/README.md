# 2017 Day 17 Shared Spinlock Module

## User / Consumer Overview
- **Exports**:
  - `parseSpinlockStep(raw)` parses a single positive integer step size into a frozen `SpinlockInput`.
  - `simulateSpinlockBuffer`, `findValueAfterZero`, `collectAfterZeroUpdates`, `AFTER_LAST_POLICY`, `AFTER_ZERO_POLICY`, and `SpinlockSolver` solve Part 1 (`2,017` insertions) and Part 2 (`50,000,000` insertions).
- **UI**: `viz/SpinlockVisualizer.tsx` and `viz/SpinlockRingCanvas.tsx` render a light-mode HiDPI circular ring showing the active insertion window or anchored `0 -> buffer[1]` neighbor alongside playback controls.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` -> `types.ts` -> `parser.ts` -> `spinlock.ts` -> `index.ts` -> `viz/*` -> `part1/*`.
- `index.ts` contains zero `viz/` or DOM imports so CLI and domain tests remain environment-independent.
- **Skip-ahead invariant**: When `len - pos - 1 >= stepSize`, `skip = Math.floor((len - pos - 1) / stepSize)` consecutive insertions neither wrap nor land at index `1` (since `pos + stepSize + 1 >= 2`), advancing `O(stepSize * log N)` time across `50,000,000` insertions.
- **Trace framing**: `AFTER_LAST_POLICY` samples up to `maxSteps` states across `0..2,017` with a centered circular neighborhood window; `AFTER_ZERO_POLICY` samples across `[0]`, every index-`1` overwrite event, and the completed `50,000,000`-step state.
