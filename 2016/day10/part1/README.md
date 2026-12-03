# 2016 Day 10 Part 1 — Balance Bots

## Consumer / User Documentation

Identifies which factory bot compares microchip values `17` and `61`:

- `domain/solver.ts`: exports `solver = new BalanceBotsSolver(createComparatorPolicy(17, 61))` (`PuzzleSolver<FactorySpec, number, BotTraceFrame>`).
- `viz/Part1Visualizer.tsx`: renders `BalanceBotsVisualizer` with step playback, active transfer highlights, holding bots, and output bins.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for the site registry and CLI runner.

## Developer / Maintainer Documentation

Part 1 is a thin binding over `2016/day10/shared/` with zero duplicated simulation logic:

- `domain/` depends only on `2016/day10/shared` (no React/DOM imports).
- `viz/` delegates trace playback and rendering to `2016/day10/shared/viz/BalanceBotsVisualizer.tsx`.
- `exampleInput` uses the 6-line factory topology seeded with values `61`, `17`, and `3` so `exampleAnswer` is `'2'`.
