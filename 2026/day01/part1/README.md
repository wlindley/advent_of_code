# 2026 Day 1 Part 1 — Dusty Shed

## Consumer Guide
Exports `manifest` from `2026/day01/part1/index.ts` and `solver` from `2026/day01/part1/domain/solver.ts`:
- `solver.parse(raw)`: validates newline-delimited non-negative `bigint` container IDs into `ContainerInventory`.
- `solver.solve(inventory)`: computes the exact `bigint` product of the 3 most frequent container IDs (throwing `RangeError` if fewer than 3 distinct IDs exist).
- `solver.trace(inventory, options)`: emits up to `maxSteps` (default `120`) sampled `InventoryScanFrame` snapshots for `InventoryVisualizer`.

## Maintainer Notes
- Domain logic lives strictly in `domain/` and `../../shared/` with zero React/DOM dependencies.
- `InventoryVisualizer` renders a Top-10 leaderboard SVG bar chart with a Top-3 multiplier highlight band and bounded playback controls.
