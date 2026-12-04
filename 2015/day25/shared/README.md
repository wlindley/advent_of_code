# 2015 Day 25 Shared — Weather Machine Manual

## Consumer Documentation

Pure TypeScript domain library and interactive Canvas 2D visualizer for Advent of Code 2015 Day 25 (*Let It Snow*).

### Public API (`./index.ts`)
- `parseGridCoordinate(raw)`: parses `row <r>, column <c>` coordinates into a frozen `GridCoordinate`.
- `cantorSequenceIndex(row, col)`: maps 1-based `(row, col)` onto its 1-based Cantor diagonal index `N`.
- `computeWeatherCode(coord)`: computes `(INITIAL_CODE * MULTIPLIER^(N-1)) mod MODULUS` in `O(log N)` using `shared/core` `modPowBigInt`.
- `traceWeatherCode(coord, maxSteps)`: emits binary-exponentiation trace frames bounded via `sampleTraceIndices`.
- `WeatherMachineSolver`: `Required<PuzzleSolver<GridCoordinate, string, WeatherCodeTraceFrame>>` implementation (`parse`, `formatAnswer`, `solve`, `trace`).

### Visualizer (`./viz/WeatherMachineVisualizer.tsx`)
Renders a two-panel HiDPI Canvas 2D diagram (`WeatherMachineCanvas.tsx`) with a 6×6 Cantor diagonal grid preview and live binary-exponentiation bit ribbon/registers driven by `PlaybackControls`.

---

## Maintainer Documentation

### Module DAG
`shared/core` -> `2015/day25/shared/{types,parser,manual,index}` -> `2015/day25/shared/viz/`

### Invariants
- `2015/day25/shared/index.ts` is pure TypeScript with zero React/DOM imports.
- All coordinate and computation records are frozen via `Object.freeze`.
- `cantorSequenceIndex` uses `bigint` arithmetic to avoid 53-bit precision loss for large coordinates.
