# 2016 Day 25 Shared Clock Signal Domain & Visualizer

Shared domain and oscilloscope visualization modules for AoC 2016 Day 25 ("Clock Signal").

## Consumer Usage

- `evaluateClockCandidate(program, initialA, maxVmSteps, maxOutputs)` executes an Assembunny program with `{ a: initialA, b: 0, c: 0, d: 0 }` and classifies the outcome (`cycle-proven`, `mismatch`, `halted`, `step-limit`, `output-limit`).
- `new ClockSignalSolver(maxCandidateA, maxVmSteps, maxOutputs)` implements `PuzzleSolver<readonly AssembunnyInstruction[], string, ClockCandidateFrame>`.
- `viz/ClockSignalVisualizer.tsx` renders candidate metrics, a HiDPI square-wave oscilloscope (`ClockOscilloscopeCanvas`), bit stream chips, and playback controls.

## Maintainer Architecture

- Directly reuses `2016/shared/assembunny/` (`parseAssembunnyProgram`, `runAssembunny`) with peephole acceleration enabled and rejects self-modifying `tgl` programs so `(ip, a, b, c, d, expectedBit)` cycle detection provides a sound induction proof of an infinite `0, 1, 0, 1, ...` signal.
- `index.ts` is a pure-TypeScript barrel with zero UI imports.
