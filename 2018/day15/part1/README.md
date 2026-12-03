# AoC 2018 Day 15 Part 1 — Beverage Bandits

## User Documentation
Simulates standard cavern combat (`attackPower = 3` for both Elves and Goblins) until one faction is eliminated, returning `fullRounds * remainingHp`.

- **Solver (`part1/domain/solver.ts`)**: `BeverageBanditsSolver` bound to `STANDARD_COMBAT_POLICY`.
- **Manifest (`part1/index.ts`)**: registers metadata, 7x7 combat example (`27730`), solver, and `Part1Visualizer`.
- **CLI**: `npm run aoc -- run 2018 15 1`

## Developer Documentation
- Thin wrapper over `2018/day15/shared`: `part1/domain/` contains zero duplicated simulation code and zero React imports.
- `part1/viz/Part1Visualizer.tsx` delegates directly to `BattleVisualizer` with the Part 1 solver.
