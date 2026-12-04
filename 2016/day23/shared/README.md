# 2016 Day 23 Shared Solver & Visualizer

Shared domain and visualization components for AoC 2016 Day 23 ("Safe Cracking").

## Consumer Usage

- `new SafeCrackingSolver(initialEggs)` implements `PuzzleSolver<readonly AssembunnyInstruction[], string, AssembunnyTraceFrame>`.
- Part 1 uses `initialEggs = 7` (`{ a: 7, b: 0, c: 0, d: 0 }`); Part 2 uses `initialEggs = 12` (`{ a: 12, b: 0, c: 0, d: 0 }`).
- `viz/SafeCrackingVisualizer.tsx` renders keypad register tiles, live self-modifying instruction listing with `TOGGLED` badges, peephole indicators, and playback controls.

## Maintainer Architecture

- Delegates parsing, `tgl` self-modification, peephole optimization (`mul-acc` and `add-loop`), VM execution, and trace sampling directly to `2016/shared/assembunny/`.
- `index.ts` is a pure-TypeScript barrel with zero UI imports; `viz/SafeProgramView.tsx` derives toggled line texts purely from observed trace frames up to the current playback step.
