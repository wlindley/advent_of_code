# `2015/day07/shared` — 16-Bit Logic Circuit Engine & Wave Visualizer

## Consumer Guide
Pure TypeScript DAG-ordered 16-bit logic circuit evaluator and shared Canvas 2D wave visualizer for Advent of Code 2015 Day 7 ("Some Assembly Required").

- `index.ts`: pure TypeScript barrel exporting `LogicCircuit`, polymorphic gate classes (`AssignGate`, `NotGate`, `BinaryGate`), `parseCircuitGates`, `DirectCircuitPolicy`, `FeedbackOverridePolicy`, `CircuitSolver`, and circuit/trace types. Zero React/DOM imports.
- `viz/CircuitVisualizer.tsx` & `viz/CircuitCanvas.tsx`: interactive topological wire-wave heatmap and 16-bit signal register viewer bounded to `DEFAULT_MAX_TRACE_STEPS = 240` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen interfaces (`CircuitGate`, `CircuitEvaluation`, `CircuitTraceStep`, `CircuitTrace`, `CircuitEvaluator`, `CircuitRunPolicy`) and `DEFAULT_MAX_TRACE_STEPS`.
- `gates.ts`: `UINT16_MASK`, `validateUint16`, `resolveAtom`, and frozen polymorphic gate classes with table-driven `BINARY_OPS`.
- `parser.ts`: `parseCircuitGates` validates `lhs -> wire` syntax, uint16 literals (`0..65535`), lowercase wire names, and duplicate output rejection.
- `circuit.ts`: `LogicCircuit` builds a consumer `DirectedGraph` for Kahn topological sorting (rejecting cycles and undefined wires), supports immutable `withOverride`, and samples traces via `sampleTraceIndices`.
- `policies.ts`: `DirectCircuitPolicy` (Part 1), `FeedbackOverridePolicy` (Part 2), and `CircuitSolver`.
