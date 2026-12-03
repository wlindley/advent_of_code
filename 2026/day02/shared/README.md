# 2026 Day 2 Shared Domain

## User / Consumer
Pure TypeScript domain primitives shared across Day 2 parts:
- `colors.ts`: rainbow waypoint color union (`r | o | y | g | b | v`), palette metadata, and prototype-safe validation.
- `track.ts`: `WaypointTrack` and `CANONICAL_RAINBOW_TRACK` (`roygbv`, period 6) with `bigint` phase and forward-distance queries.
- `program.ts`: `WaypointProgram` parser and immutable instruction tape.
- `simulation.ts`: `MotionRule` strategy interface, `simulateRobot`, and bounded `traceRobot` frame sampler.

## Developer / Maintainer
- Zero React/DOM imports in `shared/index.ts`; `viz/` stays decoupled.
- Motion rules plug in via `MotionRule` without modifying the core track or simulation loop.
