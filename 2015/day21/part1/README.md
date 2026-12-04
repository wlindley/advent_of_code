# 2015 Day 21 Part 1 — RPG Simulator 20XX

## Consumer Documentation

Determines the minimum gold cost required to equip 1 weapon, 0–1 armor, and 0–2 distinct rings to defeat the puzzle's boss starting from 100 HP.

### Entrypoints
- `domain/solver.ts`: exports `solver = new RpgSimulatorSolver(CHEAPEST_VICTORY_POLICY, PLAYER_MAX_HP)`.
- `viz/Part1Visualizer.tsx`: renders `RpgShopVisualizer` with `CHEAPEST_VICTORY_POLICY` and `PLAYER_MAX_HP`.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 21`, `part: 1`, `exampleAnswer: '91'`).

---

## Maintainer Documentation

Thin Part 1 entrypoint delegating all parsing, loadout enumeration, tracing, and rendering to `2015/day21/shared`.
- `domain/` is pure TypeScript with zero React/DOM imports.
- `viz/Part1Visualizer.tsx` binds `CHEAPEST_VICTORY_POLICY` and `PLAYER_MAX_HP` to `RpgShopVisualizer`.
