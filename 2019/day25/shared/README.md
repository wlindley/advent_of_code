# 2019 Day 25 Shared — Cryostasis Intcode Explorer

## Consumer Usage
- `solver`: Pure TypeScript `PuzzleSolver<IntcodeProgram, string, CryostasisTraceFrame>` exported from `./index.ts` (`parse`, `solve`, `trace`).
- `DroidSession` & `isItemSafe`: Stateful ASCII Intcode console wrapper and isolated-VM hazard prober.
- `exploreAndUnlock`: Full automated DFS mapper, hazard filter, BFS router, and Gray-code airlock weight solver.
- `EXAMPLE_CRYOSTASIS_PROGRAM` / `EXAMPLE_PART1_ANSWER`: Self-contained pure-Intcode 3-room starship fixture (`'84210'`).

## Developer Architecture
- **DAG**: `types.ts` -> `asciiParser.ts` -> `droidSession.ts` -> `weightSearch.ts` -> `explorer.ts` -> `solver.ts` -> `index.ts`. Zero React or DOM imports.
- **Last-Header Parsing**: `parseRoomScreen` reads the final `== Room ==` section so Pressure-Sensitive Floor ejections resolve back to `Security Checkpoint` while retaining the `too-heavy` / `too-light` alert from the full console output.
- **Isolated Probing**: `isItemSafe` boots a fresh `DroidSession` per item and tests `take <item>` followed by a door step with `PROBE_STEP_LIMIT` to filter infinite loops, lethal halts, and movement-locking hazards before modifying the primary session.
- **Gray-Code & Monotonicity**: `searchAirlockWeight` visits subsets in Binary Reflected Gray Code order starting from all-held (`allMask ^ (idx ^ (idx >> 1))`), pruning supersets of `too-heavy` masks and subsets of `too-light` masks.
