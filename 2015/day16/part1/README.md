# 2015 Day 16 Part 1 — Aunt Sue

## User Documentation

Matches Aunt Sue profiles against the 10-compound MFCSAM target reading using exact equality (`=`) on every remembered compound, returning the unique matching Sue ID.

- **Example Input**: 5 synthetic Sues where Sue 3 (`children: 3, cats: 7, goldfish: 5`) uniquely matches exact readings (`3`), while Sue 4 (`cats: 9, goldfish: 2`) satisfies Part 2 range rules (`4`).
- **Visualization**: Animated MFCSAM audit playback showing summary metrics, the 10-compound ticker tape (`PASS`, `FAIL`, `?`), and recent audited Sues.

## Developer Documentation

- `domain/solver.ts`: exports `solver = new AuntSueSolver(EXACT_MFCSAM_POLICY, MFCSAM_READING)`.
- `viz/Part1Visualizer.tsx`: thin wrapper rendering `MfcsamVisualizer` with `EXACT_MFCSAM_POLICY`.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for site discovery and CLI execution.
