# 2015 Day 22 Part 1 — Wizard Simulator 20XX

## Consumer Documentation

Finds the minimum total mana spent across a winning sequence of spells against the puzzle's boss starting from 50 HP and 500 mana under Normal difficulty.

### Entrypoints
- `domain/solver.ts`: exports `solver = new WizardSimulatorSolver(NORMAL_POLICY, DEFAULT_PLAYER_CONFIG)`.
- `viz/Part1Visualizer.tsx`: renders `WizardBattleVisualizer` with `NORMAL_POLICY` and `DEFAULT_PLAYER_CONFIG`.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 22`, `part: 1`, `exampleAnswer: '847'`).

---

## Maintainer Documentation

Thin Part 1 wrapper delegating boss parsing, combat rules, Dijkstra minimum-mana search, trace replay, and rendering to `2015/day22/shared`.
- `domain/` is pure TypeScript with zero React/DOM imports.
- `viz/Part1Visualizer.tsx` binds `NORMAL_POLICY` and `DEFAULT_PLAYER_CONFIG` to `WizardBattleVisualizer`.
