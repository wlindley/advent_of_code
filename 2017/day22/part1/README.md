# 2017 Day 22 Part 1 — Sporifica Virus

## User / Consumer Guide

Solves AoC 2017 Day 22 Part 1 by simulating 10,000 bursts of the classic 2-state virus carrier starting at the exact center facing up on an unbounded `.`/`#` cluster grid and counting how many bursts infect a clean node.

- **Example answer**: `5587` (`..#\n#..\n...`)
- **Solver entrypoint**: `domain/solver.ts` (`export const solver = new SporificaSolver(CLASSIC_VIRUS_POLICY)`)
- **Manifest**: `index.ts` (`manifest` auto-discovered by the site and CLI)

## Developer / Maintainer Notes

- Thin wrapper over `2017/day22/shared/` (`SporificaSolver`, `CLASSIC_VIRUS_POLICY`, `VirusVisualizer`).
- `Part1Visualizer` delegates rendering and playback directly to `VirusVisualizer` with zero domain logic in React components.
