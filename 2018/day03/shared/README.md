# `2018/day03/shared` — Fabric Claim Domain & HiDPI Quilt Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode HiDPI Canvas components for Advent of Code 2018 Day 3 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `FabricClaim`, `FabricPlan`, `FabricCoverageMap`, `parseFabricPlan`, `buildCoverageGrid`, `countOverlappingInches`, `findIntactClaimId`, `traceFabric`, `OVERLAP_AREA_POLICY`, `INTACT_CLAIM_POLICY`, and `FabricSolver`. Contains zero React/DOM imports.
- `viz/FabricVisualizer.tsx` & `viz/FabricCanvas.tsx`: shared interactive quilt visualizer rendering per-inch claim density via offscreen `ImageData` scaling with `<PlaybackControls>` capped at `DEFAULT_MAX_TRACE_STEPS = 80` frames.

## Maintainer Guide
- `types.ts`: immutable `FabricClaim`, `FabricPlan` (with dynamic `count`, `boundsWidth`, `boundsHeight` getters), and `FabricCoverageMap` wrapping an internal `Uint16Array` without freezing the TypedArray.
- `parser.ts`: trims blank lines and parses `#id @ left,top: widthxheight` records into `FabricPlan`.
- `fabric.ts`: exact `O(N + W * H)` 2D difference-array coverage grid builder, `O(N + W * H)` 2D prefix-sum intact-claim detector (`O(1)` per claim check), and sampled trace frame generator via `sampleTraceIndices`.
- `policy.ts` & `solver.ts`: strategy policies (`OVERLAP_AREA_POLICY`, `INTACT_CLAIM_POLICY`) injected into `FabricSolver`.
