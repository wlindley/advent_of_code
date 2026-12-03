# 2018 Day 10 Shared Star Alignment Domain

## Consumer Guide

- **`parseStarField(raw)`**: Parses `position=<x, y> velocity=<vx, vy>` lines into an immutable, validated `StarField`.
- **`findAlignmentTime(field)`**: Uses exponential bracketing and discrete ternary search over `BigInt` bounding-box area to locate the earliest second `t >= 0` of tightest star alignment.
- **`renderAlignedGrid(field, time)` / `decodeSkyMessage(rows)`**: Rasterizes stars into a tight grid and decodes contiguous vertical glyph bands against the canonical AoC 2018 Day 10 `6x10` uppercase font and the `8`-tall `HI` example glyphs.
- **`StarsAlignSolver` & Policies**: `SKY_MESSAGE_POLICY` (Part 1 message string) and `ALIGNMENT_TIME_POLICY` (Part 2 alignment seconds).

## Maintainer Guide

- Pure TypeScript modules (`types.ts`, `parser.ts`, `tallFont.ts`, `alignment.ts`, `policy.ts`, `solver.ts`, `index.ts`) have zero React/DOM imports and never import from `viz/`.
- `traceStarAlignment` builds a bounded convergence window (`<= 41` frames by default) guaranteed to include `alignedTime` with `isAligned: true`.
- `viz/` (`StarSkySvg.tsx`, `StarsVisualizer.tsx`) renders converging star dots in `--accent` and crisp aligned pixel tiles in `--gold` with `PlaybackControls`.
