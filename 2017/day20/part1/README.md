# 2017 Day 20 Part 1 — Particle Swarm

## User / Consumer Guide

Solves AoC 2017 Day 20 Part 1 by determining which particle stays closest to `<0,0,0>` by Manhattan distance as `t -> +infinity`, breaking acceleration magnitude ties using exact asymptotic velocity and initial position terms.

- **Example answer**: `0`
- **Solver entrypoint**: `domain/solver.ts` (`export const solver = new ParticleSwarmSolver(LONG_TERM_CLOSEST_POLICY)`)
- **Manifest**: `index.ts` (`manifest` auto-discovered by the site and CLI)

## Developer / Maintainer Notes

- Thin wrapper over `2017/day20/shared/` (`ParticleSwarmSolver`, `LONG_TERM_CLOSEST_POLICY`, `SwarmVisualizer`).
- `Part1Visualizer` delegates rendering and playback directly to `SwarmVisualizer` with zero domain logic in React components.
