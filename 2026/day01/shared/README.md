# 2026 Day 1 Shared Domain

## Consumer Guide
Pure-TypeScript domain primitives shared across Day 1 parts (`import { ... } from '../../shared'`):
- `parseContainerInventory(raw)` / `ContainerInventory`: validates non-empty lists of non-negative `bigint` container IDs.
- `tallyIdFrequencies(ids)`, `compareBigIntAsc`, `compareMostCommon`, `selectTopK(entries, k, rankCompare)`, and `multiplyIds(entries)`: exact `bigint` frequency tallying and $O(M \log k)$ bounded top-$k$ selection.

## Maintainer Notes
- Prototype-safe `Map<bigint, number>` avoids object-key string coercion and preserves arbitrary-precision `bigint` keys (`0n` and $> 2^{63}$).
- `selectTopK` reuses `MinHeap` from `shared/core` inverted via `rankCompare(b, a)` so the worst candidate in the $k$-element heap stays at the root for $O(\log k)$ eviction.
- All returned arrays, entry objects, and `ContainerInventory` instances are `Object.freeze`d.
