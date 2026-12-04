# 2015 Day 14 — Shared Reindeer Race Model & Visualizer

## Consumer Documentation

Provides the immutable reindeer domain model, scoring policies, race simulator, and animated multi-lane track visualizer for AoC 2015 Day 14 ("Reindeer Olympics").

### Public Exports (`shared/index.ts`)
- `Reindeer`: parses a reindeer specification line into an immutable value object with `cycleSeconds`, `cycleDistanceKm`, `distanceAt(seconds)`, and `isFlyingDuring(second)`.
- `parseReindeerRoster(input)`: parses newline-separated rules into a frozen `Reindeer[]` rejecting empty inputs and duplicate names.
- `DISTANCE_SCORING_POLICY` / `LEAD_POINTS_SCORING_POLICY`: `RaceScoringPolicy` strategies for Part 1 (distance km) and Part 2 (cumulative lead points).
- `maxRaceDistance(reindeer, durationSeconds)`: O(N) closed-form maximum distance computation.
- `simulateRace(reindeer, durationSeconds, maxSteps)`: second-by-second race simulation returning bounded `RaceTraceStep` snapshots.
- `ReindeerRaceSolver`: `PuzzleSolver<string, string, RaceTraceStep>` parameterized by `RaceScoringPolicy` and race duration.

### UI Components (`shared/viz/`)
- `ReindeerRaceVisualizer`: interactive race playback view using `usePlayback`, `PlaybackControls`, `RaceTrackCanvas`, and a ranked standings table.
- `RaceTrackCanvas`: HiDPI Canvas 2D multi-lane horizontal track with flying/resting indicators and leader highlights.

## Maintainer Documentation

- **Pure Domain / UI Split**: `shared/index.ts` is 100% pure TypeScript with zero React or DOM imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
- **Shared Core Reuse**: Delegates trace sampling and `maxSteps` validation to `sampleTraceIndices` and `validateMaxSteps` in `../../../shared/core`.
- **Invariants**: `Reindeer` stores no derived state (`cycleSeconds` and `cycleDistanceKm` are getters), validates positive integer parameters, and rejects duplicate reindeer names in a roster.
