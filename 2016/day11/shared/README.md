# AoC 2016 Day 11 Shared RTG Containment Domain

## User / Consumer Guide

`2016/day11/shared` provides the pure-TypeScript parser, canonical BFS solver, concrete move reconstructor, setup policies, and trace builder for the four-floor Radioisotope Thermoelectric Generators (RTG) containment puzzle.

### Key Exports (`2016/day11/shared/index.ts`)

- `parseFacilitySpec(rawInput)` — Parses 4-floor containment notes into an immutable `FacilitySpec` with deterministic unique 2-character display codes (`shortCode`).
- `RtgFacilitySolver(policy)` — Implements `PuzzleSolver<FacilitySpec, number, FacilityTraceFrame>`.
- `STANDARD_SETUP_POLICY` — Part 1 identity policy.
- `PART2_EXPANDED_FLOOR1_POLICY` — Pre-built Part 2 policy appending `elerium` and `dilithium` pairs on floor 1 (`index 0`).
- `createExtraPairsPolicy(id, label, extras)` — Policy factory for appending custom validated element pairs.
- `solveFacility(spec)` / `buildFacilityTrace(spec, solution, maxSteps)` — Full concrete solution and sampled `FacilityTraceFrame` sequence.

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `canonicalBfs.ts` -> `reconstruct.ts` -> `solver.ts` -> `index.ts`

Visualization components under `viz/` (`ShaftView.tsx`, `FacilityVisualizer.tsx`) import from `../index` and `../../../../shared/viz` and are strictly excluded from `shared/index.ts`.

### Algorithm & Invariants

1. **Exact 30-Bit Canonical-Pair BFS (`canonicalBfs.ts`)**:
   - Encodes each generator/microchip pair as a 4-bit nibble `(g << 2) | m` (`0..15`), sorts nibbles ascending, and packs `(elevator, sortedNibbles)` into a non-negative 30-bit integer (supporting up to `MAX_PAIRS = 7`).
   - Uses **unpruned** BFS over all valid 1-item and 2-item transitions (`visited` `Set<number>` + flat `queueKeys`/`parentIdx` arrays) so adversarial staging inputs (such as moving items downward to empty lower floors) remain exact.
   - Safety check uses 4-bit floor bitmasks `(genMask & exposedMask) === 0`.
2. **Concrete Bisimulation Lifting (`reconstruct.ts`)**:
   - Replays the canonical key sequence against concrete labeled items (`HyG`, `HyM`, ...) by scanning 1-item and 2-item floor subsets until `packCanonicalFromConcrete` matches the next canonical key.
