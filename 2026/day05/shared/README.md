# 2026 Day 5 Shared Module — Rhythmic Factory

## Consumer Guide
Import pure-TS button models, BFS catalog exploration, and the policy-driven solver from `./index.ts`:
- `parseMicrowaveButtons(raw)` parses bracketed button tokens (`[A]`, `[*A]`, `[/A]`, `[A->B]`, `[oct]`, `[bksp]`) into frozen polymorphic `MicrowaveButton` instances.
- `exploreReachable(buttons, maxPresses, initialValue)` runs fixed-depth BFS and returns an immutable `ReachableCatalog` with shortest-path reconstruction (`reconstructPath`), `levelCounts`, and exact `BigInt` `sum`.
- `exploreBoundedReachable(buttons, maxDisplayValue, initialValue)` and `BoundedMicrowaveSolver` run unbounded-press fixed-point BFS under a display ceiling (ignoring overflowing presses).
- `MicrowaveReachabilitySolver` + `createSumReachablePolicy(maxPresses, initialValue)` implements `PuzzleSolver` with endpoint-preserving trace sampling (`sampleCatalogTrace`).

Import light-mode React visualizers and shared chrome from `./viz/MicrowaveVisualizer.tsx` and `./viz/MicrowaveChrome.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- All arithmetic uses `BigInt` to remain exact past `2^53` and `2^63`.
- Button behavior is dispatched polymorphically through `MicrowaveButton.apply(value)` (zero type-tag `switch` chains).
- `ReachableCatalog` stores only the BFS entry map, ordered values, and level counts; `size`, `maxDepth`, and `sum` are derived via getters.
