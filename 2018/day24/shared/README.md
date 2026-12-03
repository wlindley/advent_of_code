# 2018 Day 24 Shared Immune System Combat Engine

## Consumer Guide
- `parseCombatGroups(raw)` parses `Immune System:` and `Infection:` blocks into frozen `CombatGroup` records, validating headers, positive integers, unique initiatives, and modifier clauses.
- `simulateBattle(groups, boost)` runs a full combat simulation with an optional non-negative immune-system attack boost and returns a frozen `BattleResult`.
- `findMinimumBoost(groups)` linearly scans boosts up to the saturation upper bound (handling non-monotonic target-selection flips and stalemates) to locate the smallest winning immune-system boost.
- `traceUnboostedBattle` and `traceMinimumBoost` capture bounded `CombatTraceFrame` sequences via `sampleTraceIndices`.
- `ImmuneSystemSolver` implements `PuzzleSolver` parameterized by `UNBOOSTED_BATTLE_POLICY` or `MINIMUM_BOOST_POLICY`.
- `viz/ImmuneSystemVisualizer.tsx` and `viz/CombatArenaView.tsx` render a light-mode two-column battleground with unit proportion bars, round attack logs, and boost-sweep trajectories.

## Developer Architecture
- **DAG**: `shared/core` -> `types.ts` -> `parser.ts` -> `combat.ts` -> `trace.ts` -> `policies.ts` -> `index.ts` -> `viz/*`.
- **Single Source of Truth**: Effective power (`units * attackDamage`) is always computed live from current unit counts and never cached on mutable fighters, preventing mid-round drift.
- **Immutability**: All exported groups, attack logs, snapshots, results, policies, and trace frames are frozen via `Object.freeze`; mutable unit counters remain strictly encapsulated inside `combat.ts`.
