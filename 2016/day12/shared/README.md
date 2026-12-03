# 2016 Day 12 Shared Solver & Visualizer

Shared domain and visualization components for AoC 2016 Day 12 ("Leonardo's Monorail").

## Consumer Usage

- `new MonorailSolver(initialRegisters)` implements `PuzzleSolver<readonly AssembunnyInstruction[], number, AssembunnyTraceFrame>`.
- Part 1 passes `{ a: 0, b: 0, c: 0, d: 0 }`; Part 2 passes `{ a: 0, b: 0, c: 1, d: 0 }`.
- `viz/MonorailVisualizer.tsx` renders interactive register banks, highlighted active `ip`, peephole acceleration badges, and playback controls.

## Maintainer Architecture

- Delegates parsing, peephole optimization, VM execution, and trace sampling directly to `2016/shared/assembunny/`.
- Keeps UI strictly decoupled from domain rules; `MonorailVisualizer` builds a bounded trace (`DEFAULT_MAX_TRACE_FRAMES = 500`) via `solver.trace`.
