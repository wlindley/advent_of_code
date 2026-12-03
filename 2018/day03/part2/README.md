# 2018 Day 3 Part 2 — No Matter How You Slice It (Intact Claim)

## Consumer Documentation

Locates the unique rectangular fabric claim that shares zero square inches with any other claim and returns its numeric ID.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: 3 claims -> intact claim ID `3`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `INTACT_CLAIM_POLICY` from `2018/day03/shared` into `FabricSolver` and `FabricVisualizer`, with zero edits to `shared/` or `part1/`.
