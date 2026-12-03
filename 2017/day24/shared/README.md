# 2017 Day 24 — Shared Electromagnetic Moat Domain & Visualizer

## User Documentation

Shared domain engine and interactive bridge visualizer for Advent of Code 2017 Day 24 ("Electromagnetic Moat").

### Public API (`shared/index.ts`)
- `parseBridgeComponents(raw)` — parses `A/B` non-negative integer lines into frozen `BridgeComponent` records.
- `searchOptimalBridge(components, policy)` — finds the optimal bridge starting at port `0` using backtracking DFS with self-loop dominance.
- `ElectromagneticMoatSolver` — implements `PuzzleSolver<readonly BridgeComponent[], number, BridgeTraceFrame>` parameterized by `BridgeObjectivePolicy`.
- `STRONGEST_BRIDGE_POLICY` (Part 1) — maximizes total bridge strength (breaking strength ties by greater length).
- `LONGEST_STRONGEST_POLICY` (Part 2) — maximizes bridge length first, breaking length ties by maximum strength.

### Shared Visualizer (`shared/viz/BridgeVisualizer.tsx`)
- Renders a bounded playback trace (`<= 48` frames) of improvement milestones discovered during DFS.
- `BridgeSpanView` displays the port `0` magnetic anchor, chained oriented `fromPort | toPort` segments subtly tinted by segment strength, length/strength KPI strip, and states-explored progress.

## Developer Documentation

### Module DAG
`types.ts` -> `parser.ts` -> `search.ts` -> `bridge.ts` -> `index.ts`

- **Self-Loop Dominance**: Components with `portA === portB` are indexed separately in `selfLoopsByPort`. On first visit to `port`, all unused self-loops at `port` are immediately appended to `currentPath` (adding `2 * port` strength and `+1` length each) before branching over regular edges (`portA !== portB`), and cleanly popped on backtrack. Because port values are non-negative, taking all available self-loops on first visit is strictly optimal for both objectives and eliminates duplicate self-edge traversals.
- **Bounded Trace**: `ElectromagneticMoatSolver.trace` samples discovered improvement milestones uniformly via `sampleTraceIndices` up to `DEFAULT_MAX_TRACE_STEPS` (`48`).
