# 2017 Day 13 Shared Packet Scanners Module

## User / Consumer Overview
- **Exports**:
  - `parseFirewallLayers(raw)` parses `depth: range` records into ascending-depth frozen `ScannerLayer` entries (`period = range === 1 ? 1 : 2 * (range - 1)`).
  - `scannerPositionAt(range, period, time)` computes a scanner's 0-based row in `O(1)` via modular reflection.
  - `evaluateTrip(layers, delay)` simulates a departure at `delay`, returning caught depths, total severity, and explicit `isCaught` boolean (distinguishing depth-0 catches with severity 0).
  - `findMinimumSafeDelay(layers)` finds the smallest non-negative delay clearing every scanner undetected using period-sorted `Int32Array` checks bounded by the system LCM cycle.
  - `PacketScannersSolver` implements `PuzzleSolver` parameterized by `IMMEDIATE_SEVERITY_POLICY` (Part 1) or `SAFE_DELAY_POLICY` (Part 2).
- **UI**: `viz/FirewallVisualizer.tsx` and `viz/FirewallCanvas.tsx` render a light-mode HiDPI Canvas 2D depth/range firewall grid with moving scanners, collision highlights, and packet progression.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` -> `types.ts` -> `parser.ts` -> `firewall.ts` -> `index.ts` -> `viz/*` -> `part1/*`.
- `index.ts` is pure TypeScript with zero UI/DOM imports so CLI execution and domain tests remain environment-independent.
- Trace sampling uses `sampleTraceIndices` and `validateMaxSteps` to cap rendered frames at `DEFAULT_MAX_TRACE_STEPS` (48).
