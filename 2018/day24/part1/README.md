# 2018 Day 24 Part 1 — Immune System Simulator 20XX

## Consumer Guide
- Exports `solver` (`2018/day24/part1/domain`) using `UNBOOSTED_BATTLE_POLICY` to simulate unboosted combat and return the winning army's remaining unit count.
- Exports `manifest` (`2018/day24/part1/index.ts`) with the 4-group example (`5216`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating group parsing, target selection, initiative-ordered combat execution, bounded round tracing, and battleground visualization to `2018/day24/shared/`.
- `domain/` contains pure TypeScript with zero React or DOM dependencies.
