# 2021 Day 25 Part 1 — Sea Cucumber

## Consumer Overview
Finds the first 1-based step on which neither the east-facing (`>`) nor south-facing (`v`) herd can move on a wrapping seafloor grid, and renders an interactive playback canvas.

## Developer Notes
- `domain/solver.ts` exports the pure `PuzzleSolver` implementation delegating to `2021/day25/shared`.
- `viz/SeaCucumberVisualizer.tsx` uses shared `usePlayback` and `PlaybackControls` with `SeafloorCanvas` switching between vector chevrons (`cell >= 10px`) and crisp `ImageData` rendering (`cell < 10px`).
