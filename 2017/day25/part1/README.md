# 2017 Day 25 Part 1 — The Halting Problem

## User Guide

- **Manifest**: `2017/day25/part1/index.ts` exports `manifest` with the official 6-step example (`exampleAnswer: '3'`).
- **Solver**: `2017/day25/part1/domain/solver.ts` exports `solver` (an instance of `TuringMachineSolver`).
- **Visualizer**: `2017/day25/part1/viz/Part1Visualizer.tsx` renders `TuringVisualizer` with interactive step playback across a 25-slot sliding window around the read/write head.

## Developer Notes

- Part 1 delegates parsing, flat-table compilation, recentering `Uint8Array` execution, and bounded trace sampling (`<= 48` frames) directly to `2017/day25/shared/`.
- Zero React/DOM imports exist inside `domain/` or `shared/*.ts`.
