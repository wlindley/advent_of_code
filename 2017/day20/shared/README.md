# 2017 Day 20 Shared Particle Swarm Engine & Visualizer

## User / Consumer Guide

`2017/day20/shared/` provides the particle parser, exact asymptotic closest-particle ranking, exact BigInt quadratic collision solver, policy-driven `ParticleSwarmSolver`, and shared Canvas 2D playback visualizer for AoC 2017 Day 20 ("Particle Swarm").

### Public API (`index.ts`)

- `parseParticles(raw)`: Parses `p=<x,y,z>, v=<vx,vy,vz>, a=<ax,ay,az>` lines (with optional internal whitespace) into frozen `Particle` records indexed `0..N-1`.
- `positionAtTick(particle, tick)`: Evaluates exact `p + v*t + a*t*(t+1)/2` at integer `tick >= 0`.
- `findLongTermClosest(particles)`: Implements `LONG_TERM_CLOSEST_POLICY` (Part 1) by minimizing `(c2, c1, c0, id)` lexicographically for `2 * |p(t)|_1` as `t -> +infinity`.
- `findPairCollisionTicks(p1, p2)`: Solves `A*t^2 + B*t + C = 0` using `bigintIsqrt` across all three axes for exact non-negative integer collision ticks.
- `resolveCollisions(particles)`: Implements `SURVIVORS_POLICY` (Part 2) by processing pairwise collision events in chronological batches so simultaneous collisions eliminate particles together and prevent later dead-particle collisions.
- `ParticleSwarmSolver(policy)`: `PuzzleSolver` implementation parameterized by `LONG_TERM_CLOSEST_POLICY` or `SURVIVORS_POLICY`.

### Shared Visualization (`viz/`)

- `SwarmCanvas`: HiDPI Canvas 2D renderer projecting 3D particle positions with an `<0,0,0>` origin crosshair, focus-particle halo in `closest` mode, and collision burst markers in `survivors` mode.
- `SwarmVisualizer`: Interactive playback wrapper using `usePlayback` and `PlaybackControls`.

## Developer / Maintainer Notes

- **Zero tick heuristics**: Part 1 uses exact asymptotic signs `s_c` (`a_c` -> `v_c` -> `p_c`) and Part 2 uses exact `BigInt` quadratic roots, avoiding overflow and finite-horizon approximations.
- **Strict module DAG**: `shared/index.ts` is pure TypeScript with zero `viz/` imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
