# `2018/day06/shared` — Chronal Coordinates Domain & Voronoi Visualizer

## Consumer Guide
Pure TypeScript domain primitives and light-mode HiDPI Canvas components for Advent of Code 2018 Day 6 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `CoordinateField`, `VoronoiGridSnapshot`, `parseCoordinateField`, `computeVoronoiAnalysis`, `computeAxisDistances`, `countSafeRegionSize`, `traceVoronoi`, `traceSafeRegion`, `LARGEST_FINITE_AREA_POLICY`, `SAFE_REGION_10000_POLICY`, `createSafeRegionPolicy`, and `ChronalCoordinatesSolver`. Contains zero React/DOM imports.
- `viz/ChronalVisualizer.tsx` & `viz/VoronoiCanvas.tsx`: interactive HiDPI Canvas visualizer rendering offscreen `ImageData` Voronoi partitions (with dimmed infinite regions, `--gold` winner, `--border` tie ridges, and coordinate pins) and `--ok` safe-region distance masks with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: immutable `CoordinateField` (dynamic `count` and `bounds` getters, zero stored derived state) and `VoronoiGridSnapshot` (encapsulating a private `Int16Array` without freezing the TypedArray).
- `parser.ts`: trims blank lines and parses unique integer `x, y` coordinate pairs into `CoordinateField`.
- `voronoi.ts`: exact Manhattan Voronoi grid labeling with bounding-box infinity detection and sampled progressive trace builder via `sampleTraceIndices`.
- `safeRegion.ts`: separable 1D convex distance enumeration (`computeAxisDistances`), two-pointer `O(|dx| + |dy|)` safe-region counting (`countSafeRegionSize`), and threshold-sweep trace builder (`traceSafeRegion`).
- `policy.ts` & `solver.ts`: strategy policies injected into `ChronalCoordinatesSolver`.
