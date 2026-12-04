# 2026 Day 4 Part 2 — Perilous Pier

## User / Consumer
- `index.ts` exports `manifest` registering the Part 2 solver, 14-line concatenated example (`16`), and `Part2Visualizer`.
- `domain/solver.ts` exports `solver` (`GiantBarcodeSolver`), which strips all whitespace from input and returns the minimum valid period `p` (`1 <= p <= L`).

## Developer / Maintainer
- `parseConcatenatedBarcode` removes all whitespace (`/\s+/g`) before parsing a single `DamagedBarcode`.
- `findMinimumPeriod` extracts only known (`!== '?'`) positions into `Int32Array` / `Uint8Array` buffers and probes candidate periods with a reusable stamp array (`stamp[r] === period`), avoiding per-period allocation or clearing and aborting immediately on conflict.
- `Part2Visualizer` bounds trace steps to `DEFAULT_MAX_TRACE_STEPS = 240` and renders a 2D period-folded matrix via `PeriodFoldCanvas`, highlighting clashing residue columns and cells during invalid probes.
