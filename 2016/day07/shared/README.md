# 2016 Day 7 Shared Domain & Visualizer

Reusable domain logic and visualization components for Advent of Code 2016 Day 7 (*Internet Protocol Version 7*).

## Consumer Usage

- `parseIpv7Addresses(rawInput)` and `parseIpv7Address(rawLine, lineNumber)` parse non-empty lines of lowercase letters `[a-z]` and non-nested `[hypernet]` brackets into frozen `Ipv7Address` snapshots, rejecting empty input, inner blank lines, nested `[`, unmatched brackets, empty `[]`, and invalid characters.
- `findAbbas(text)` returns all overlapping 4-character ABBA substrings (`a !== b && a === d && b === c`).
- `findAbas(text)` returns all overlapping 3-character ABA substrings (`a !== b && a === c`).
- `Ipv7Solver` implements `PuzzleSolver<readonly Ipv7Address[], number, Ipv7TraceFrame>` parameterized by an `Ipv7ProtocolPolicy`:
  - `TLS_PROTOCOL_POLICY` (Part 1): requires at least one supernet ABBA and zero hypernet ABBAs.
  - `SSL_PROTOCOL_POLICY` (Part 2): collects unique supernet ABAs and checks hypernet segments for a matching inverse BAB.
- `Ipv7InspectorVisualizer` + `Ipv7SegmentsView` render labeled supernet / `[hypernet]` segment pills with highlighted matched patterns, Supported / Rejected status, reason text, running supported count, and `PlaybackControls`.

## Architecture & Invariants

- **Strict One-Way DAG**: `shared/index.ts` exports pure TypeScript domain symbols only and never imports `viz/`.
- **Shared Core Reuse**: Trace caps and sampling reuse `validateMaxSteps` and `sampleTraceIndices` from `shared/core`.
- **Immutable Snapshots**: Every parsed `Ipv7Address`, `IpSegment`, `ProtocolEvaluation`, and `Ipv7TraceFrame` is frozen via `Object.freeze`.
