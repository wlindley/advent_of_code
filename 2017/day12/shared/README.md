# 2017 Day 12 Shared Plumbing Module

## User / Consumer Overview
- **Exports**:
  - `parsePipeRecords(raw)` parses `id <-> n1, n2, ...` lines into frozen `PipeRecord` entries with duplicate-ID and safe-integer validation.
  - `analyzePipes(records)` validates program ID `0` and all neighbor references, merges undirected pipes via `shared/core` `DisjointSet`, and returns `groupZeroSize`, `totalGroups`, `mergeEdges`, and `topGroupSizes`.
  - `DigitalPlumberSolver` implements `PuzzleSolver` parameterized by `GROUP_ZERO_SIZE_POLICY` (Part 1) or `TOTAL_GROUPS_POLICY` (Part 2).
- **UI**: `viz/PlumbingVisualizer.tsx` and `viz/PipeGroupsView.tsx` render a light-mode component-size histogram highlighting Group 0 in `--gold`, remaining top connected groups in `--accent`, merge progress, and the active union link.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` → `types.ts` → `parser.ts` → `plumbing.ts` → `index.ts` → `viz/*` → `part1/*`.
- `index.ts` is pure TypeScript with zero UI/DOM imports so CLI execution and domain tests remain environment-independent.
- `tracePipes` uses `sampleTraceIndices` and `validateMaxSteps` to bound frame count on large pipe networks.
