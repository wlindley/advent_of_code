# AoC 2018 Day 23 — Part 2: Experimental Emergency Teleportation

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Parses 3D nanobot positions and signal radii, then runs exact octree branch-and-bound (`OPTIMAL_POINT_POLICY`) to find the shortest Manhattan distance from `(0, 0, 0)` to a point in range of the maximum number of nanobots.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`TeleportationSolver(OPTIMAL_POINT_POLICY)` and `TeleportationVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
