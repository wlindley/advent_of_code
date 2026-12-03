# 2019 Day 22 Shared Domain

Pure TypeScript modular-affine domain engine and SVG layout helpers for AoC 2019 Day 22 (Slam Shuffle).

## Consumer API
- `AffineMap`, `modPositive`, `modInverseBigInt`: immutable invertible linear congruential maps `f(x) = (a*x + b) mod M` with composition, inversion, and binary exponentiation (`pow`, `powSteps`).
- `parseShuffleScript` / `ShuffleScript`: polymorphic instruction parser (`deal into new stack`, `cut k`, `deal with increment k`).
- `ForwardPositionPolicy` (`TRACK_CARD_2019_POLICY`) & `InverseCardPolicy` (`CARD_AT_2020_POLICY`): policy strategies parameterizing deck size, repetition count, and forward/inverse evaluation.
- `ShuffleSolver`: `PuzzleSolver` implementation with bounded `trace` output (`DEFAULT_MAX_TRACE_STEPS = 120`).
- `buildRingLayout` / `buildLocalDeckWindow`: pure SVG ring coordinates and local deck neighborhood builder.

## Maintainer Notes
- Strict DAG: `affine` -> `instructions` -> `policy` -> `solver` -> `vizLayout` -> `viz/*`.
- All domain modules are pure TypeScript with `BigInt` modular arithmetic and zero DOM/React dependencies.
