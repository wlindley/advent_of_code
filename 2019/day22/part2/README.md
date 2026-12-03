# 2019 Day 22 Part 2 — Slam Shuffle (119T-Card Deck / 101T Shuffles)

## Consumer Documentation

Composes the shuffle script into an invertible affine map modulo `119315717514047`, raises it to the `101741582076661`-th power in `O(log K)` steps, inverts the resulting map, and returns the exact `BigInt` card number landing in slot `2020`.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `CARD_AT_2020_POLICY` from `2019/day22/shared` into `ShuffleSolver` and `ShuffleVisualizer`, with zero edits to `shared/` or `part1/`.
- **Verification**: Cross-checked against an independent closed-form geometric-series modular exponentiation oracle (`modPowBigInt` + `modInverseBigInt`) and exact forward-inverse round-trip proofs (`F^K(card) === 2020n`).
