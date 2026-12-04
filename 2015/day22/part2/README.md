# AoC 2015 — Day 22, Part 2: Wizard Simulator 20XX (Hard Mode)

## Consumer Overview
Computes the minimum total mana needed to defeat the boss under Hard difficulty (`-1` player HP at the start of every player turn before active effects tick).

- **Solver entrypoint**: `solver` in `domain/solver.ts` (`WizardSimulatorSolver` bound to `HARD_POLICY` and `DEFAULT_PLAYER_CONFIG`).
- **Manifest entrypoint**: `manifest` in `index.ts` (auto-discovered by `site/registry.ts`).
- **Visualizer**: `Part2Visualizer` in `viz/Part2Visualizer.tsx` (binds `HARD_POLICY` into `WizardBattleVisualizer`).

## Maintainer Notes
Thin composition wrapper over `2015/day22/shared/` with zero imports from `part1/` and zero edits to shared combat rules or Dijkstra search.
