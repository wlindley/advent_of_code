# 2026 Day 4 Shared Barcode Domain

## User / Consumer
Pure TypeScript primitives shared across Day 4 parts:
- `types.ts`: `BarcodeColor`, `BarcodeSymbol`, `BARCODE_COLORS`, `DEFAULT_FILL_COLOR`, `BarcodePeriodResult`, `BarcodeTraceStep`, `DEFAULT_MAX_TRACE_STEPS`, `PeriodConflict`, `PeriodProbeStep`, and `PATTERN_PREVIEW_LIMIT`.
- `periodScan.ts`: `KnownPositions`, `extractKnownPositions`, `findPeriodConflict`, and `findMinimumPeriod` (stamp-array fast scanner).
- `barcode.ts`: `DamagedBarcode` immutable value object (`parse`, `length`, `wildcardCount`, `knownCount`, `isValidPeriod`, `buildPattern`, `reconstruct`, `shortestProgram`) and `parseBarcodes`.
- `periodSearch.ts`: `parseConcatenatedBarcode` and `GiantBarcodeSolver` (`PuzzleSolver<string, string, PeriodProbeStep>`).
- `solver.ts`: `BarcodePeriodSolver` implementing `PuzzleSolver<string, string, BarcodeTraceStep>` with bounded trace sampling via `sampleTraceIndices`.

## Developer / Maintainer
- Strict acyclic DAG: `types.ts` <- `periodScan.ts` <- `barcode.ts` <- `periodSearch.ts` <- `index.ts`.
- `shared/index.ts` exports only pure domain types and classes with zero React or DOM imports.
- `findPeriodConflict` uses a `stamp[r] === period` marker in reusable `Int32Array`/`Uint8Array` buffers so scanning 20,000-character barcodes takes only a few milliseconds with zero per-period allocation or clearing.
- `shared/viz/` (`BarcodeStripView`, `BarcodeVisualizer`) holds React components strictly decoupled from domain modules.
