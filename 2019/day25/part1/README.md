# 2019 Day 25 Part 1 — Cryostasis

## Consumer Usage
- Exports `manifest: PuzzlePartManifest` from `./index.ts` and `solver` from `./domain/index.ts`.
- Interactive visualization (`Part1Visualizer` + `ShipMapSvg`) animates room discovery, hazard filtering, shortest-path travel, Gray-code weighing feedback, and airlock unlock using `PlaybackControls` bounded to `DEFAULT_MAX_TRACE_STEPS`.

## Developer Architecture
- **Domain**: Thin re-export of `solver` from `../../shared` (`2019/day25/shared/solver.ts`), keeping business logic 100% pure TypeScript.
- **Visualization**: `ShipMapSvg` projects discovered `(x, y)` room coordinates, corridor edges, checkpoint sensor link, and droid beacon using light-mode CSS theme tokens (`var(--text)`, `var(--surface)`, `var(--border)`, `var(--accent)`, `var(--ok)`, `var(--gold)`, `var(--err)`).
