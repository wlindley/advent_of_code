# 2018 Day 11 Shared Chronal Charge Domain

## Consumer Guide

- **`parseGridSerialNumber(raw)`**: Parses and validates a single non-negative integer grid serial number.
- **`buildFuelGrid(serialNumber, gridSize)`**: Constructs an immutable `FuelGrid` with `Int8Array` cell powers in `[-5, 4]` and a 2D `Int32Array` summed-area table (`sat`) supporting O(1) `squareSum(x, y, size)` queries.
- **`ChronalChargeSolver` & Policies**: `FIXED_3X3_POLICY` (Part 1 `"x,y"`) and `ANY_SIZE_POLICY` (Part 2 `"x,y,size"`), backed by `computeBestSquaresBySize` and `findBestSquareAnySize`.

## Maintainer Guide

- Pure TypeScript modules (`types.ts`, `parser.ts`, `fuelGrid.ts`, `policy.ts`, `solver.ts`, `index.ts`) have zero React/DOM imports and never import from `viz/`.
- `FuelGrid` freezes only its wrapper instance (`Object.freeze(this)`) and never freezes its `TypedArray` backing buffers; `extractPowersCopy()` returns a defensive slice.
- `traceChargeSearch` produces a bounded frame sequence (`<= maxSteps`) using `sampleTraceIndices`, guaranteeing the final frame reflects the exact winning `bestSoFar`.
- `viz/` (`FuelGridCanvas.tsx`, `ChargeVisualizer.tsx`) renders a HiDPI Canvas 2D power heatmap using `shared/viz/canvasTokens.tsx`, active/best square overlays, a 5×5 neighborhood table (for 3×3), and a peak-power curve (for any-size).
