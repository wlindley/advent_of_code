# `2017/day08/shared` — Register Machine Domain & Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode visualizer for Advent of Code 2017 Day 8 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseRegisterProgram`, `executeProgram`, `traceProgram`, `FINAL_MAX_POLICY`, `ALL_TIME_MAX_POLICY`, `RegisterMachineSolver`, and frozen trace/model types. Contains zero React/DOM imports.
- `viz/RegisterVisualizer.tsx` & `viz/RegisterBankView.tsx`: shared interactive signed horizontal bar-chart visualizer parameterized by `RegisterMachineSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: `DEFAULT_MAX_TRACE_STEPS`, `RegisterMode`, `RegisterOp`, `ComparisonOp`, `RegisterInstruction`, `RegisterEntry`, `ExecutionSummary`, and `RegisterTraceFrame`.
- `parser.ts`: `parseRegisterProgram` validates strict line syntax, normalizes `-0`, validates safe integers, and returns frozen `RegisterInstruction[]`.
- `registers.ts`: `COMPARATORS` total dispatch map, deterministic alphabetically pre-populated register bank, `executeProgram`, `traceProgram` (sampling via `sampleTraceIndices` & `validateMaxSteps`), and policy-parameterized `RegisterMachineSolver`.
