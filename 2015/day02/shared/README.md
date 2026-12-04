# `2015/day02/shared` — Gift Order Domain & Isometric Box Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode isometric SVG box visualizer for Advent of Code 2015 Day 2.

- `index.ts`: pure TypeScript barrel exporting `GiftBox`, `parseGiftBoxes`, `WRAPPING_PAPER_POLICY`, `RIBBON_LENGTH_POLICY`, `GiftOrderSolver`, `DEFAULT_MAX_TRACE_STEPS`, and frozen input/frame types. Zero React/DOM imports.
- `viz/GiftOrderVisualizer.tsx` & `viz/GiftBoxView.tsx`: shared interactive present-order visualizer parameterized by `GiftOrderSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 240` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen immutable `GiftBox` class (single source of truth via derived getters for `surfaceArea`, `smallestSideArea`, `wrappingPaperArea`, `smallestPerimeter`, `volume`, `ribbonLength`), frozen `GiftOrderInput`, `GiftOrderPolicy`, and `GiftOrderFrame`.
- `parser.ts`: `parseGiftBoxes` trims lines, skips blank lines, rejects empty input or malformed `LxWxH` lines, and validates positive safe integers via `GiftBox`.
- `giftOrder.ts`: strategy policies (`WRAPPING_PAPER_POLICY`, `RIBBON_LENGTH_POLICY`) and `GiftOrderSolver` (`parse`, `solve`, and `sampleTraceIndices`-bounded `trace`).
