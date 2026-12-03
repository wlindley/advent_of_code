# 2017 Day 20 — Part 2: Particle Swarm (Collision Survivors)

## Consumer Guide
- **Entrypoint**: `2017/day20/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day20/part2/domain/index.ts` exports `solver` (`ParticleSwarmSolver` bound to `SURVIVORS_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the exact number of particles remaining after all simultaneous collisions are resolved.

## Maintainer Notes
- Delegates all parsing, exact BigInt quadratic collision root finding (`bigintIsqrt`), simultaneous batch elimination, and 3D-projected HiDPI canvas rendering to `2017/day20/shared/` with zero dependency on `part1/`.
