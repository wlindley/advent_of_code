# 2017 Day 22 Shared Module — Sporifica Virus

## User / Consumer Guide

Provides the shared grid parser, flat-array virus simulator, unified solver (`SporificaSolver`), policy presets (`CLASSIC_VIRUS_POLICY` for Part 1, `EVOLVED_VIRUS_POLICY` for Part 2), and interactive Canvas 2D visualizer (`VirusVisualizer`).

- **Pure domain barrel**: `index.ts` exports `parseVirusGrid`, `simulateVirus`, `SporificaSolver`, policy presets, and types with zero React/DOM imports.
- **Visualizer**: `viz/VirusVisualizer.tsx` and `viz/ClusterCanvas.tsx` render a bounded `<= 81x81` centered viewport with 4-state color coding and directional carrier marker.

## Developer / Maintainer Notes

- **Unified 4-state transition**: States `0=Clean, 1=Weakened, 2=Infected, 3=Flagged` use `TURN_DELTA = [3, 0, 1, 2]` and `(state + stateStep) & 3` (`stateStep = 2` for classic, `1` for evolved).
- **Dynamic recentering grid**: `Uint8Array` (`side x side`, `DEFAULT_INITIAL_SIDE = 512`) doubles via `growGrid` whenever the carrier exits `[0, side)`, shifting coordinates by `oldSide >>> 1` to keep `(0, 0)` centered.
- **Bounded tracing**: `SporificaSolver.trace` advances a single simulation cursor across sampled target bursts and snapshots at most `81x81` cells around `(0, 0)`.
