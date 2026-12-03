# `2018/day02/shared` — Inventory Management System Domain & Inspector Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode SVG inspector components for Advent of Code 2018 Day 2 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `BoxInventory`, `parseBoxInventory`, `inspectBoxId`, `computeInventoryChecksum`, `findPrototypeBoxPair`, `traceChecksum`, `tracePrototypePair`, `CHECKSUM_POLICY`, `PROTOTYPE_PAIR_POLICY`, and `InventorySolver`. Contains zero React/DOM imports.
- `viz/InventoryVisualizer.tsx` & `viz/BoxScannerSvg.tsx`: shared interactive frequency-barcode and character-diff SVG inspector parameterized by `InventorySolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 120` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: immutable `BoxInventory` entity with `/^[a-z]+$/` validation and dynamic `count` getter, plus frozen `BoxChecksumEntry`, `BoxMatchResult`, and `InventoryTraceFrame` snapshots.
- `parser.ts`: trims blank lines and delegates ID validation to `BoxInventory`.
- `inventory.ts`: Part 1 frequency inspection using `countFrequencies` from `shared/core`, Part 2 exact `O(N * L)` column-wildcard Hamming-distance-1 matcher (ignoring Hamming-distance-0 duplicate IDs), and sampled trace builders using `sampleTraceIndices`.
- `policy.ts` & `solver.ts`: strategy policies (`CHECKSUM_POLICY`, `PROTOTYPE_PAIR_POLICY`) injected into `InventorySolver`.
