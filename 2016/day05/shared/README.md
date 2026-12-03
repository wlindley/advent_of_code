# 2016 Day 5 Shared Domain & Visualizer

Reusable domain logic and visualization components for Advent of Code 2016 Day 5 (*How About a Nice Game of Chess?*).

## Consumer Usage

- `parseDoorId(rawInput)` validates a trimmed printable ASCII Door ID (`1..40` characters, no whitespace).
- `DoorPasswordSolver` implements `PuzzleSolver<string, string, DoorTraceFrame>` parameterized by a `PasswordPolicy`, `passwordLength`, and `startIndex`:
  - `SEQUENTIAL_PASSWORD_POLICY`: fills slots `0..passwordLength-1` in order using the 6th hex digit of `00000...` MD5 digests.
  - `POSITIONAL_PASSWORD_POLICY`: uses the 6th hex digit as slot index and 7th hex digit as character, ignoring out-of-range or already-filled slots.
- `DoorCrackerVisualizer` renders password slot progression, matched `doorId + index`, highlighted MD5 prefix/nibbles, and `PlaybackControls` without any `.card` or `<InputRunner>` wrapper.

## Architecture & Invariants

- **Strict One-Way DAG**: `shared/index.ts` exports pure TypeScript domain modules only and never imports `viz/`.
- **Zero-Allocation Hot Loop**: `DoorPasswordSolver` writes the Door ID bytes once into a reusable `Uint8Array(64)`, appends decimal indices in-place via `writeDecimalAscii`, hashes via `shared/core` `md5AsciiSingleBlock`, checks 5 leading hex zeros via `(out[0]! & 0x00f0ffff) === 0`, and formats full hex only for matching hits.
- **Bounded Trace Snapshots**: `trace()` freezes every `DoorTraceFrame` and `slots` snapshot and caps emitted frames via `sampleTraceIndices`.
