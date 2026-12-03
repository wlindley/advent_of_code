# 2017 Day 23 Part 1 — Coprocessor Conflagration

## User Documentation

Implements Advent of Code 2017 Day 23 Part 1 ("Coprocessor Conflagration"):
- Parses Coprocessor assembly (`set`, `sub`, `mul`, `jnz`) into a frozen `CoprocessorProgram`.
- Executes `DEBUG_MUL_COUNT_POLICY` (`a = 0n`, raw stepping) via `solver.solve(program)` and returns total `mul` instructions executed.
- Produces bounded trace frames via `solver.trace(program, options)` and renders `Part1Visualizer`.

## Developer Documentation

- `domain/solver.ts` wires `new CoprocessorSolver(DEBUG_MUL_COUNT_POLICY)` from `../../shared` with zero domain duplication.
- `domain/solver.test.ts` and `index.test.ts` verify the 32-line example (`16n`), bounded trace sampling, and manifest registration.
- `viz/Part1Visualizer.tsx` delegates to `../../shared/viz/CoprocessorVisualizer`.
