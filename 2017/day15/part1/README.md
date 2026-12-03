# 2017 Day 15 Part 1 — Dueling Generators

## User / Consumer Overview
- **Goal**: Advance Generator A (`factor 16807`) and Generator B (`factor 48271`) modulo `2147483647` for `40,000,000` pairs and count lowest-16-bit matches.
- **Visualizer**: Displays side-by-side 32-bit binary strips separating the ignored upper 16 bits from the judged lowest 16 bits with per-bit match/mismatch highlights and playback controls.

## Developer / Maintainer Architecture
- `domain/solver.ts` instantiates `new DuelingGeneratorsSolver(UNFILTERED_JUDGE_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `DuelVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
