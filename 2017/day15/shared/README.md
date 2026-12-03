# 2017 Day 15 Shared Dueling Generators Module

## User / Consumer Overview
- **Exports**:
  - `parseGeneratorSeeds(raw)` parses starting positive integer seeds for Generator A and Generator B into a frozen `GeneratorSeeds`.
  - `nextGeneratorValue`, `countGeneratorMatches`, `UNFILTERED_JUDGE_POLICY`, `PICKY_JUDGE_POLICY`, and `DuelingGeneratorsSolver` evaluate Lehmer LCG pairs (`mod 2^31 - 1`) and count lowest-16-bit matches.
- **UI**: `viz/DuelVisualizer.tsx` and `viz/BitDuelView.tsx` provide a light-mode 32-bit binary strip comparison with upper/lower 16-bit separation, hex/decimal readouts, progress bar, and playback controls.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` → `types.ts` → `parser.ts` → `duel.ts` → `index.ts` → `viz/*` → `part1/*`.
- `index.ts` has zero `viz/` or DOM imports so CLI and domain tests remain environment-independent.
- Hot loops use branchless Mersenne prime (`2^31 - 1`) bit-folding (`(p & M) + ((p * 2^-31) | 0)`) and localized constants to stay under ~1.3s for 40M+5M pairs.
- `DuelingGeneratorsSolver.trace` samples ascending pair indices via `validateMaxSteps` and advances a single `Int32Array(3)` cursor in one pass.
