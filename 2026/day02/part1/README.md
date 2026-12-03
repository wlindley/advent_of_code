# 2026 Day 2 Part 1 — Fulminating Farmland

## User / Consumer
- Exported `manifest` in `index.ts` registers the Part 1 solver and `FarmlandVisualizer`.
- Pure domain `solver` in `domain/index.ts` accepts a trimmed `[roygbv]+` instruction string and returns the total forward `bigint` distance on the canonical `roygbv` track.

## Developer / Maintainer
- `ForwardNextColorRule` delegates step distance computation to `WaypointTrack.forwardDistanceFrom`.
- `FarmlandVisualizer` delegates rendering and playback to `WaypointTrackVisualizer` with bounded trace sampling (`DEFAULT_MAX_TRACE_STEPS = 120`).
