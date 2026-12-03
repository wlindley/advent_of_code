# 2017 Day 18 — Shared Duet VM Domain & Visualizer

## User Documentation

Shared domain engine and interactive dual/single-VM visualizer for Advent of Code 2017 Day 18 ("Duet").

### Public API (`shared/index.ts`)
- `parseDuetProgram(raw)` — parses Duet assembly (`snd`, `rcv`, `jgz`, `set`, `add`, `mul`, `mod`) with arbitrary-precision `bigint` immediates and sorted register discovery.
- `DuetSolver` — implements `PuzzleSolver<DuetProgram, bigint, DuetTraceFrame>` parameterized by `DuetExecutionPolicy`.
- `SOUND_RECOVERY_POLICY` (Part 1) — recovers the last played frequency on the first non-zero `rcv`.
- `DUAL_CHANNEL_POLICY` (Part 2) — runs two VMs (`p=0`, `p=1`) communicating over cross-connected FIFO channels and returns Program 1's send count.

### Shared Visualizer (`shared/viz/DuetVisualizer.tsx`)
- `DuetVisualizer` renders a step-by-step trace using `PlaybackControls` and `DuetStageView`, showing the assembly listing with active IP badges (`P0`/`P1`), per-VM register banks, and FIFO queue previews.

## Developer Documentation

### Module DAG
`types.ts` -> `parser.ts` & `queue.ts` -> `machine.ts` -> `runner.ts` -> `policies.ts` -> `index.ts`

- **Exact Arithmetic**: Register values and immediates use `bigint` to prevent IEEE-754 integer precision loss across repeated multiplications.
- **KPN Determinism**: Dual-channel scheduling supports `'lockstep'`, `'greedy-p0'`, and `'greedy-p1'`; because FIFO channels form a Kahn Process Network, all schedules terminate with identical Program 1 send counts.
- **Trace Bounding**: Both policies use two-pass sampling via `sampleTraceIndices(totalSteps + 1, maxSteps)` to guarantee O(1) memory bounded frames (`<= 200` by default).
