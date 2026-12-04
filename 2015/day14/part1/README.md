# 2015 Day 14 Part 1 — Reindeer Olympics

## User Documentation

Given reindeer flight speeds, flight durations, and rest durations (`Name can fly V km/s for F seconds, but then must rest for R seconds.`), computes the winning distance traveled after 2503 seconds.

- **Example Input**: Comet (`14 km/s`, `10s` fly, `127s` rest) and Dancer (`16 km/s`, `11s` fly, `162s` rest) -> `2660` km at 2503 seconds.
- **Visualization**: Animated multi-lane race track showing each reindeer's distance bar, flying vs resting status indicator, active leader badge, and sorted standings table.

## Developer Documentation

- `domain/solver.ts`: exports `solver = new ReindeerRaceSolver(DISTANCE_SCORING_POLICY, RACE_DURATION_SECONDS)`.
- `viz/Part1Visualizer.tsx`: thin wrapper rendering `ReindeerRaceVisualizer` with `DISTANCE_SCORING_POLICY` and `RACE_DURATION_SECONDS`.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for site discovery and CLI execution.
