# 2015 Day 17 — Shared Eggnog Subset-Sum DP Model & Visualizer

## Consumer Documentation

Provides the container capacity parser, 2D 0/1 subset-sum dynamic programming engine, Part 1 / Part 2 counting policies, `EggnogContainerSolver`, and interactive DP visualizer for AoC 2015 Day 17 ("No Such Thing as Too Much").

### Public Exports (`shared/index.ts`)
- `TARGET_EGGNOG_LITERS` (`150`) / `DEFAULT_MAX_TRACE_STEPS` (`100`): domain defaults.
- `parseContainerCapacities(input)`: parses positive integer capacities per line, preserving duplicates because equal-capacity containers remain distinct choices.
- `ALL_COMBINATIONS_POLICY` / `MIN_CONTAINERS_POLICY`: Part 1 (`totalWays`) and Part 2 (`minContainerWays`) answer policies.
- `runEggnogDp(capacities, targetLiters, maxSteps)`: runs 2D DP `dp[k][v]` using an unfrozen `Float64Array` and returns sampled `EggnogTraceStep` snapshots.
- `EggnogContainerSolver`: `PuzzleSolver<string, string, EggnogTraceStep>` parameterized by `ContainerCountingPolicy` and `targetLiters`.

### UI Components (`shared/viz/`)
- `EggnogVisualizer`: playback-driven DP explorer with `PlaybackControls`, summary metrics, `EggnogDpCanvas`, and container-count breakdown table.
- `EggnogDpCanvas`: HiDPI Canvas 2D chart showing combinations by container count `k` (highlighting `minContainerCount`) alongside a `0..targetLiters` volume-reachability sparkline.

## Maintainer Documentation

- **Pure Domain / UI Split**: `shared/index.ts` is pure TypeScript with zero React or DOM imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
- **Exact Integer DP Storage**: `dp` uses a flat mutable `Float64Array((N + 1) * (T + 1))` traversed in descending `k` and `v` order so counts stay exact up to `2^53 - 1` without 0/1 double counting.
- **Bounded Trace**: `runEggnogDp` samples `N + 1` checkpoints (from `0` containers through `N`) via `sampleTraceIndices`, keeping browser playback responsive on large inputs.
