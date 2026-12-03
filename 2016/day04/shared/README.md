# `2016/day04/shared` — Security Through Obscurity Domain & Cipher Visualizer

## Consumer Guide
Pure TypeScript room-checksum and Caesar-cipher domain primitives plus a shared light-mode visualizer for Advent of Code 2016 Day 4.

- `index.ts`: pure TypeScript barrel exporting `parseRoomLines`, `analyzeRoom`, `decryptRoomName`, `SUM_REAL_SECTORS_POLICY`, `createDecryptedSearchPolicy`, `RoomSecuritySolver`, and frozen record/trace types. Zero React/DOM imports.
- `viz/RoomCipherVisualizer.tsx` & `viz/RoomInspectionView.tsx`: shared interactive frequency-bar, checksum, and Caesar-shift visualizer parameterized by `RoomSecuritySolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value interfaces (`RoomRecord`, `LetterFrequency`, `RoomAnalysis`, `RoomPolicy`, `RoomTraceFrame`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseRoomLines` trims outer blank lines, validates `<name>-<sector>[<checksum>]` format and safe integer sector IDs, and returns frozen `RoomRecord` arrays.
- `rooms.ts`: letter frequency tallying via `countFrequencies` with alphabetical tie-breaking, Caesar decryption modulo 26, polymorphic `RoomPolicy` evaluators, bounded trace sampling (preserving matching rooms in `decrypt` mode), and `RoomSecuritySolver`.
