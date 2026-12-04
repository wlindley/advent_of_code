# 2015 Day 20 Part 1 — Infinite Elves and Infinite Houses

## Consumer Documentation

Finds the lowest house number receiving at least the target number of presents when each elf `n` delivers `10 * n` presents to every house `k * n`.

### Entrypoints
- `domain/solver.ts`: exports `solver = new ElfDeliverySolver(UNLIMITED_DELIVERY_POLICY)`.
- `viz/Part1Visualizer.tsx`: renders `HouseDeliveryVisualizer` with `UNLIMITED_DELIVERY_POLICY`.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 20`, `part: 1`, `exampleInput: '150'`, `exampleAnswer: '8'`).

---

## Maintainer Documentation

Thin Part 1 entrypoint delegating all parsing, sieving, tracing, and rendering to `2015/day20/shared`.
- `domain/` is pure TypeScript with zero React/DOM imports.
- `viz/Part1Visualizer.tsx` forwards `rawInput` and `UNLIMITED_DELIVERY_POLICY` to `HouseDeliveryVisualizer`.
