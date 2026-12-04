# 2026 Day 4 Part 1 — Perilous Pier

## User / Consumer
- `index.ts` exports `manifest` registering the Part 1 solver, 6-line example (`16`), and `Part1Visualizer`.
- `domain/solver.ts` exports `solver`, which parses non-empty barcode lines and returns the string sum of minimum valid periods.

## Developer / Maintainer
- For each barcode of length `L`, `shortestProgram()` scans candidate periods `p = 1..L` and picks the smallest `p` where no residue class `i mod p` has conflicting known colors.
- `Part1Visualizer` wraps `BarcodeVisualizer` (`BarcodeStripView` + `PlaybackControls`), bounding trace steps to `DEFAULT_MAX_TRACE_STEPS = 240`.
