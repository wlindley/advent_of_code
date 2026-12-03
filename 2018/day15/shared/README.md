# AoC 2018 Day 15 Shared Domain & Visualizer — Beverage Bandits

## User Documentation
Pure TypeScript combat simulation engine and HiDPI Canvas 2D battle visualizer shared by Part 1 and Part 2:

- **`parseCaveMap(raw)`**: parses `# . E G` cavern layouts into a 1-cell `#`-padded `CaveMap`.
- **`simulateBattle(map, config)` / `traceBattle(map, config, maxSteps)`**: deterministic reading-order combat simulation with bounded frame sampling.
- **`STANDARD_COMBAT_POLICY` / `FLAWLESS_ELF_POLICY`**: polymorphic policies parameterizing `BeverageBanditsSolver`.
- **`BattleVisualizer` (`shared/viz/BattleVisualizer.tsx`)**: shared `<div className="stack">` canvas + playback controls + optional Part 2 AP trial ribbon.

## Developer Documentation
- **Module DAG**: `model.ts` -> `parser.ts`, `pathfinder.ts` -> `engine.ts` -> `policy.ts` -> `solver.ts` -> `index.ts` (zero React imports in `shared/*.ts`). `viz/` components import from `shared/` and `shared/viz/`.
- **Pathfinding Invariant**: `findNextStep` uses a two-pass generation-stamped BFS (`BfsScratch`) over a 1-cell `#`-padded `Uint8Array` grid. Pass 1 identifies the closest reachable open in-range square breaking ties by ascending cell ID (reading order); Pass 2 runs reverse BFS from that chosen target to pick the reading-order first step.
- **Immutability**: `UnitSnapshot`, `BattleSnapshot`, `BattleResult`, `PowerTrial`, `CombatTraceFrame`, and `CaveMap` freeze themselves and compute all aggregates dynamically via getters.
