# 2018 Day 20 Part 2 — A Regular Map

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a `^...$` branching facility regex to count all rooms whose shortest path from `(0, 0)` passes through at least `1,000` doors.

## Maintainer Documentation
- Thin wrapper over `2018/day20/shared` binding `DISTANT_ROOMS_1000_POLICY` into `RegularMapSolver` and `FacilityVisualizer`.
- Zero edits to `shared/` or `part1/`.
