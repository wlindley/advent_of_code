# `2015/day06/shared` — Light Grid Engine & Heatmap Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode Canvas 2D visualizer for Advent of Code 2015 Day 6 ("Probably a Fire Hazard").

- `index.ts`: pure TypeScript barrel exporting `LightGridSolver`, `BINARY_LIGHT_POLICY`, `BRIGHTNESS_LIGHT_POLICY`, `parseLightInstructions`, `downsampleGrid`, constants (`GRID_SIZE`, `PREVIEW_SIZE`, `DEFAULT_MAX_TRACE_STEPS`), and frozen value types (`LightAction`, `LightInstruction`, `LightGridInput`, `LightControlPolicy`, `LightGridFrame`). Zero React/DOM imports.
- `viz/LightGridVisualizer.tsx` & `viz/LightGridCanvas.tsx`: shared 100x100 block-averaged heatmap and instruction-rectangle overlay visualizer bounded to `DEFAULT_MAX_TRACE_STEPS = 120` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: grid constants, frozen instruction/input/frame contracts, and `LightControlPolicy`.
- `parser.ts`: `parseLightInstructions` trims lines, skips blank lines, and validates actions and `0 <= x1 <= x2 < 1000`, `0 <= y1 <= y2 < 1000`.
- `policies.ts`: `BINARY_LIGHT_POLICY` (Part 1) and `BRIGHTNESS_LIGHT_POLICY` (Part 2) using total `Record<LightAction, RowMutator>` dispatch on flat `Uint16Array` rows.
- `lightGrid.ts`: `LightGridSolver` and `downsampleGrid` producing exact totals, max cell intensity, and `Float32Array` preview blocks via `sampleTraceIndices`.
