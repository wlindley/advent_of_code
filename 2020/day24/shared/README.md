# 2020 Day 24 Shared Domain

## User Guide
Pure TypeScript domain package for AoC 2020 Day 24 (*Lobby Layout*).
Instantiate `new LobbyLayoutSolver(INITIAL_FLOOR_POLICY)` for Part 1 or
`new LobbyLayoutSolver(LIVING_EXHIBIT_POLICY)` for Part 2 via `./index.ts`.

## Developer Architecture
- `hex.ts`: Prefix-free direction scanner (`parseHexDirections`), immutable `HexPath` / `LobbyPlan` entities, and axial bounds validation.
- `trace.ts`: Immutable `HexFloorSnapshot` (`Uint8Array` diff states `0..3`) and `LobbyTraceFrame` with dynamic telemetry getters.
- `automaton.ts`: Padded ping-pong `Uint8Array` `HexFloorAutomaton` with monotonic expanding envelope `E_d = initBounds ± d` and 6-neighbor flat axial strides.
- `engine.ts`: Policy-agnostic `simulateLobbyFloor`, `traceInitialFlips`, and `traceLivingExhibit`.
- `policies.ts`: Polymorphic `LobbyPolicy` (`INITIAL_FLOOR_POLICY`, `LIVING_EXHIBIT_POLICY`).
- `solver.ts`: `LobbyLayoutSolver` implementing `PuzzleSolver`.
