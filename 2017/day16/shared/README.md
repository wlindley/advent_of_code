# 2017 Day 16 Shared Permutation Promenade Module

## User / Consumer Overview
- **Exports**:
  - `parseDanceMoves(raw)` parses comma-separated spin (`sX`), exchange (`xA/B`), and partner (`pA/B`) moves into frozen `DanceMove` records.
  - `compileDance`, `composePerm`, `powPerm`, `formatLineup`, `runDances`, `SINGLE_DANCE_POLICY`, `BILLION_DANCES_POLICY`, and `PromenadeSolver` compute final program lineups after `1` or `1,000,000,000` dances.
- **UI**: `viz/PromenadeVisualizer.tsx` and `viz/DancerStageView.tsx` render a light-mode 16-dancer stage with per-letter pastel tints, position labels, active highlight rings, and playback controls.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` → `types.ts` → `parser.ts` → `algebra.ts` → `trace.ts` → `dance.ts` → `index.ts` → `viz/*` → `part1/*`.
- `index.ts` contains zero `viz/` or DOM imports so CLI and domain tests remain environment-independent.
- Position moves (`s`, `x`) and partner moves (`p`) commute, allowing `O(M)` compilation into `(posPerm, namePerm)` `Uint8Array` permutations followed by `O(N log K)` binary exponentiation.
- `traceSingleDance` samples move-by-move progression across `0..M`; `traceBillionDances` records binary-exponentiation `2^b` composition steps converging to `1,000,000,000`.
