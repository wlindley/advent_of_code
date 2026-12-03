# 2017 Day 18 Part 1 — Duet

## User Documentation

Implements Advent of Code 2017 Day 18 Part 1 ("Duet"):
- Parses Duet assembly (`snd`, `rcv`, `jgz`, `set`, `add`, `mul`, `mod`) into a frozen `DuetProgram`.
- Executes the single-VM `SOUND_RECOVERY_POLICY` via `solver.solve(program)` and produces bounded trace frames via `solver.trace(program, options)`.
- Exposes `manifest` in `index.ts` and `Part1Visualizer` in `viz/Part1Visualizer.tsx`.

## Developer Documentation

- `domain/solver.ts` wires `new DuetSolver(SOUND_RECOVERY_POLICY)` from `../../shared` with zero domain duplication.
- `domain/solver.test.ts` and `index.test.ts` verify example execution (`4n`), bounded trace sampling, and manifest registration.
- `viz/Part1Visualizer.tsx` delegates to `../../shared/viz/DuetVisualizer`.
