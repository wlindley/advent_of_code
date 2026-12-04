# 2015 Day 24 Shared Module — It Hangs in the Balance

## Consumer Documentation

Provides strict package weight parsing, exact witness-constructing `m`-way equal-sum partitioning, cardinality-first branch-and-bound quantum entanglement minimization, bounded trace sampling, and a light-mode Canvas 2D balance visualizer shared across Day 24 parts.

### Exports (`2015/day24/shared/index.ts`)
- Policies & constants: `THREE_GROUP_POLICY`, `FOUR_GROUP_POLICY`, `DEFAULT_MAX_TRACE_STEPS`, `validatePartitionPolicy`.
- Parser & math: `parsePackageWeights(raw)`, `computeQuantumEntanglement(weights)`.
- Partition & solver: `partitionEqualGroups`, `solveSleighBalance`, `traceSleighBalance`, `SleighBalanceSolver`.
- Types: `PartitionPolicy`, `BalanceSolution`, `BalanceEventKind`, `BalanceTraceFrame`.
- UI (`2015/day24/shared/viz/`): `SleighBalanceCanvas.tsx`, `SleighBalanceVisualizer.tsx`.

---

## Maintainer Documentation

- **Strict one-way DAG**: `shared/core` -> `2015/day24/shared` -> `part1/domain` -> `part1/viz`. `2015/day24/shared/index.ts` has zero React/DOM imports.
- **Soundness over heuristic shortcuts**: Every candidate Group 1 subset is verified against an exact witness-constructing `(k - 1)`-way equal-sum partitioner (`partitionEqualGroups`) so infeasible combinations cannot falsely lower `bestQe`.
- **Two-way DP witness reconstruction**: For `m = 2`, `partitionIntoTwo` fixes `sortedDesc[0]` in Group A and uses a 1D `Int32Array` parent-pointer DP table (`-1` unreachable, `-2` sum `0`) for `O(|R| * target)` feasibility + `O(|R|)` group reconstruction without freezing TypedArrays.
- **BigInt precision & bounded traces**: Quantum entanglement products are maintained in `bigint` to prevent 53-bit IEEE-754 precision loss; traces are uniformly sampled up to `DEFAULT_MAX_TRACE_STEPS` (`200`) frames via `sampleTraceIndices`.
