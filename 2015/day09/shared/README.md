# `2015/day09/shared` — Hamiltonian Route Graph & Held-Karp Solver

## Consumer Guide
Pure TypeScript complete-graph parser, Held-Karp bitmask DP solver, and shared React canvas route visualizer for Advent of Code 2015 Day 9 ("All in a Single Night").

- `index.ts`: pure TypeScript barrel exporting `DistanceGraph`, `MAX_CITIES`, `SHORTEST_ROUTE_OBJECTIVE`, `LONGEST_ROUTE_OBJECTIVE`, `solveHamiltonianPath`, `buildRouteTrace`, `RouteSolver`, and route/trace types. Zero React/DOM imports.
- `viz/RouteVisualizer.tsx` & `viz/RouteGraphCanvas.tsx`: interactive HiDPI Canvas 2D complete-graph visualizer with circular city layout, active leg highlighting, route leg breakdown table, and `<PlaybackControls>` bounded to 500 frames.

## Maintainer Guide
- `types.ts`: immutable interfaces for edges, legs, optimization objectives, DP solutions, and playback trace frames.
- `graph.ts`: `DistanceGraph` parses symmetric `A to B = D` lines into a frozen complete-graph adjacency matrix while validating against empty input, malformed lines, self-loops, duplicate edges, missing pairs, and `> MAX_CITIES` cities.
- `routeSolver.ts`: exact `O(N^2 * 2^N)` Held-Karp DP using typed arrays (`Float64Array`, `Int8Array`) and parent backtracking, paired with `buildRouteTrace` delegating frame sampling to `shared/core`.
