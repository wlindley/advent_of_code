# 2017 Day 14 Shared Disk Defragmentation Module

## User / Consumer Overview
- **Exports**:
  - `parseDiskKey(raw)` validates and trims a single non-empty puzzle key with no internal whitespace.
  - `unpackRowBytesToBits`, `buildDiskBits`, `labelConnectedRegions`, and `analyzeDisk` convert 128 Knot Hash rows (`${key}-${row}`) into a `128x128` bit grid (`Uint8Array`), per-row counts, and 4-connected region labels (`Int32Array`).
  - `DiskDefragSolver` implements `PuzzleSolver` parameterized by `USED_SQUARES_POLICY` (Part 1) or `REGION_COUNT_POLICY` (Part 2).
- **UI**: `viz/DiskVisualizer.tsx` and `viz/DiskGridCanvas.tsx` render a HiDPI light-mode `128x128` grid visualization with row-sweep playback, used-square bitmap view, and deterministic region coloring.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` & `2017/shared/knotHash` → `types.ts` → `parser.ts` → `disk.ts` → `index.ts` → `viz/*` → `part1/*`.
- `index.ts` contains zero UI/DOM imports so CLI execution and domain tests remain environment-independent.
- `TypedArray` buffers (`bits`, `rowUsedCounts`, `regionIds`) are never passed to `Object.freeze`.
- `DiskDefragSolver.trace` bounds frame count via `validateMaxSteps` and `sampleTraceIndices` over rows `1..128`.
