# `2015/day03/shared` — House Delivery Domain & Grid Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode HiDPI Canvas 2D grid visualizer for Advent of Code 2015 Day 3 ("Perfectly Spherical Houses in a Vacuum").

- `index.ts`: pure TypeScript barrel exporting `DeliverySolver`, `parseDeliveryMoves`, `DEFAULT_MAX_TRACE_STEPS`, and frozen input/frame types (`DeliveryInput`, `DeliveryFrame`, `HouseCell`, `DeliveryBounds`, `Point2D`, `MoveChar`). Zero React/DOM imports.
- `viz/DeliveryVisualizer.tsx` & `viz/DeliveryGridCanvas.tsx`: shared interactive delivery-grid visualizer parameterized by `DeliverySolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 240` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: immutable frozen value types, courier-bitmask `HouseCell`, global `DeliveryBounds`, and `DeliveryFrame`.
- `parser.ts`: `parseDeliveryMoves` trims outer whitespace and rejects empty input or any character outside `^v<>`.
- `delivery.ts`: `DeliverySolver(courierCount)` validates `courierCount` via `validateMaxSteps`, solves in $O(N)$ using a total `MOVE_DELTAS` lookup table and visited coordinate set, and produces `sampleTraceIndices`-bounded `DeliveryFrame[]` with steady global `bounds` across the full walk.
