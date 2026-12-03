# 2018 Day 7 Shared Assembly DAG Domain

## Consumer Guide

- **`parseAssemblyGraph(raw)`**: Parses `Step X must be finished before step Y can begin.` lines into an immutable, deduplicated `AssemblyGraph`.
- **`computeLexicographicalOrder(graph)`**: Computes the Part 1 alphabetical topological order (`order`) and step-by-step `AssemblyTraceFrame` snapshots using `MinHeap` from `shared/core`.
- **`simulateParallelAssembly(graph, workerCount, baseDuration)`**: Runs event-driven multi-worker DAG scheduling for Part 2 (`totalTime`, `order`, and `frames`).
- **`AssemblySolver` & Policies**: `LEXICOGRAPHICAL_ORDER_POLICY` (Part 1), `createParallelPolicy(workerCount, baseDuration)`, and `PARALLEL_5_WORKERS_POLICY` (Part 2).

## Maintainer Guide

- Pure TypeScript domain modules (`types.ts`, `parser.ts`, `scheduler.ts`, `policy.ts`, `solver.ts`, `index.ts`) have zero React/DOM imports and never import from `viz/`.
- `AssemblyGraph` deduplicates identical edges and stores only frozen `steps` and `edges`, computing `inDegrees()` dynamically as the single source of truth.
- `viz/` (`SleighDagSvg.tsx`, `AssemblyVisualizer.tsx`) renders topological depth layers with light-mode CSS tokens and `PlaybackControls` bounded to `DEFAULT_MAX_TRACE_STEPS`.
