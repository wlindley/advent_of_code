# 2026 Day 8 Shared Module — Word Pass

## Consumer Guide
Import pure-TS Word Pass parsing, exact backward index tracing, and the policy-driven solver from `./index.ts`:
- `parseWordPassSpec(raw)` parses `Seed`, `Password start`, and `Password length` into an immutable `WordPassSpec`.
- `tracePositionToSeed(seed, targetPos, rule)` resolves any arbitrary-precision 1-based position back to its originating seed index in `O(log log p)` exact `BigInt` steps using `bigintIsqrt`.
- `WordPassSolver` + `WordPassPolicy` (e.g., `PART1_PASSWORD_POLICY`) implement `PuzzleSolver` with endpoint-preserving trace sampling.

Import light-mode React visualizers from `./viz/WordPassVisualizer.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- Keep `ExtensionRule` polymorphic and `WordPassSpec` uncoupled from Part 1 slice rules so Part 2 policies can swap rules or spec transforms with zero edits here.
- `ReverseSliceRule.backstep` never uses floating-point arithmetic, preserving exact precision across arbitrarily large `BigInt` positions.
