# 2017 Day 17 Part 1 — Spinlock

## User / Consumer Overview
- **Goal**: Starting from `[0]` at position `0`, step forward `stepSize` slots modulo buffer length and insert `1..2,017`, returning the value immediately following `2017`.
- **Visualizer**: Displays a light-mode HiDPI circular ring showing the local window around the inserted value, spotlighting the next neighbor, alongside a completion gauge and playback controls.

## Developer / Maintainer Architecture
- `domain/solver.ts` binds `AFTER_LAST_POLICY` into `SpinlockSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `SpinlockVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
