# 2015 Day 20 Shared Module — Infinite Elves and Infinite Houses

## Consumer Documentation

Provides the parameterized divisor-sum sieve, exact single-house oracle, solver class, and interactive record-climbing visualizer shared by both Day 20 parts.

### Exports (`2015/day20/shared/index.ts`)
- Policies: `UNLIMITED_DELIVERY_POLICY` (10× presents, unlimited houses), `LIMITED_50_DELIVERY_POLICY` (11× presents, max 50 houses/elf).
- Domain functions: `parseTargetPresents`, `countEligibleDivisors`, `presentsAtHouse`, `findLowestHouse`.
- Solver: `ElfDeliverySolver` implementing `PuzzleSolver<string, string, HouseRecordStep>`.
- UI (`2015/day20/shared/viz/HouseDeliveryVisualizer.tsx`): playback-driven canvas staircase and record-house table.

---

## Maintainer Documentation

- **Progressive-doubling harmonic sieve**: Since house `h = requiredSum = ceil(target / presentsPerElf)` always receives at least `presentsPerElf * h >= target`, `requiredSum` is a guaranteed upper bound. Starting at `cap = min(requiredSum, 16384)` and doubling avoids over-allocating memory for typical inputs while staying fast (`Uint32Array(cap + 1)` stores raw divisor sums `sigma(h)` without overflow).
- **Pure domain boundary**: `shared/index.ts` exports zero React/DOM modules; `shared/viz/` imports only from `shared/index.ts` and `shared/viz/canvasTokens`.
