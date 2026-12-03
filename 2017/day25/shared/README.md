# 2017 Day 25 Shared Domain & Visualizer

Reusable domain logic and React visualizer for AoC 2017 Day 25 ("The Halting Problem").

## Consumer API (`2017/day25/shared`)

- `parseTuringBlueprint(raw)`: Parses and validates a Turing machine blueprint into a frozen `TuringBlueprint` (accepts `0`/`1` branches in either order).
- `runTuringMachine(blueprint, initialTapeSize)`: Compiles state rules into flat typed tables and executes `checksumSteps` on a recentering `Uint8Array` tape, returning the diagnostic checksum.
- `traceTuringMachine(blueprint, maxSteps, initialTapeSize)`: Captures up to `maxSteps` uniformly sampled `TuringTraceFrame` snapshots without allocating a full step history.
- `TuringMachineSolver`: Implements `PuzzleSolver<TuringBlueprint, number, TuringTraceFrame>` with `DEFAULT_INITIAL_TAPE_SIZE = 16384` and `DEFAULT_MAX_TRACE_STEPS = 48`.
- `viz/TuringVisualizer` & `viz/TuringTapeView`: Interactive light-mode tape window (`25` slots centered on the read/write head), state transition rule cards, progress bar, and playback controls.

## Developer Notes

- **DAG**: `types.ts` -> `parser.ts` -> `turing.ts` -> `index.ts`; `viz/` depends only on `../index` and `../../../../shared/viz`.
- **Flat-tape design**: States are indexed `0..S-1` into `writeTable` (`Uint8Array`), `moveTable` (`Int8Array`), and `nextStateTable` (`Uint16Array`). When `cursor < 0` or `cursor >= tape.length`, the tape doubles and recenters by `tape.length >> 1` while tracking `onesCount` incrementally in O(1) per step.
