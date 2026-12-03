# 2017 Day 13 Part 1 — Packet Scanners

## User / Consumer Overview
- **Goal**: Compute the total trip severity (`sum(depth * range)` over caught layers) when departing at picosecond `0`.
- **Visualizer**: Renders each firewall layer as a vertical column of `range` cells along the depth axis, animates scanner bounces and packet traversal, and highlights collisions.

## Developer / Maintainer Architecture
- `domain/solver.ts` instantiates `new PacketScannersSolver(IMMEDIATE_SEVERITY_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `FirewallVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
