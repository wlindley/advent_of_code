# 2018 Day 9 Shared Marble Mania Domain

## Consumer Guide

- **`parseMarbleGameSpec(raw)`**: Parses `<players> players; last marble is worth <points> points` into an immutable, validated `MarbleGameSpec`.
- **`playMarbleGame(players, lastMarble)`**: Simulates the marble circle in `O(M)` time and returns the highest Elf score.
- **`traceMarbleGame(players, lastMarble, maxSteps)`**: Produces a single-pass uniformly sampled trace of `MarbleTraceFrame`s capped at `maxSteps` (`DEFAULT_MAX_TRACE_STEPS = 80`), recording a `2 * LOCAL_WINDOW_RADIUS + 1` local marble window and top-8 Elf scores.
- **`MarbleManiaSolver` & Policies**: `STANDARD_MARBLE_POLICY` (`1x`, Part 1) and `HUNDRED_X_MARBLE_POLICY` (`100x`, Part 2).

## Maintainer Guide

- Pure TypeScript modules (`types.ts`, `parser.ts`, `marbleGame.ts`, `policy.ts`, `solver.ts`, `index.ts`) have zero React/DOM imports and never import from `viz/`.
- The simulation stores circular doubly-linked links in pre-allocated `Int32Array` `next`/`prev` tables and scores in `Float64Array` for zero per-turn heap allocation across multi-million-marble Part 2 runs.
- `viz/` (`MarbleRingSvg.tsx`, `MarbleVisualizer.tsx`) renders a circular marble wheel when the full ring fits in `windowMarbles` (`<= 17`) and switches to a zoomed local ribbon centered on `currentMarble` for larger rings, alongside top-8 Elf score bars and `PlaybackControls`.
