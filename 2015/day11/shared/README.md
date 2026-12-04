# `2015/day11/shared` — Password Odometer Engine & Visualizer

## Consumer Guide
Pure TypeScript base-26 password odometer, Security-Elf policy validator, parameterized solver, and shared React visualizer for Advent of Code 2015 Day 11 ("Corporate Policy").

- `index.ts`: pure TypeScript barrel exporting `parsePasswordCodes`, `codesToPassword`, `auditPassword`, `incrementCodes`, `skipForbiddenLetters`, `findNextPasswords`, `PasswordExpirationSolver`, `PASSWORD_LENGTH`, and immutable audit/trace types. Zero React/DOM imports.
- `viz/PasswordVisualizer.tsx` & `viz/PasswordOdometerView.tsx`: interactive odometer visualizer highlighting 3-letter increasing straights, forbidden letters (`i`, `o`, `l`), and two distinct non-overlapping pairs, wired to `<PlaybackControls>` bounded to 500 frames.

## Maintainer Guide
- `types.ts`: `PASSWORD_LENGTH` (`8`) and immutable audit, trace step, and rotation result interfaces.
- `password.ts`: represents 8-letter lowercase passwords as mutable `Uint8Array(8)` byte codes (`0..25`), jumps past leftmost forbidden codes (`8`, `11`, `14`) in O(1) per skip while computing exact skipped combination counts (`26^(7-i) - suffixValue`), and compacts/samples trace buffers via `sampleTraceIndices` from `shared/core`.
- `solver.ts`: `PasswordExpirationSolver(rotations)` validates `rotations >= 1`, solves with `maxTraceSteps = 1`, and delegates bounded trace generation to `findNextPasswords`.
