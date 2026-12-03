# 2020 Day 24 Part 2 — Lobby Layout (100-Day Living Art Exhibit)

## Consumer Documentation

Simulates 100 simultaneous days of the hexagonal living art exhibit from the initial flipped floor configuration (black survives with 1–2 black neighbors; white flips black with exactly 2 black neighbors) and returns the final black-tile count.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: 20 flip paths -> `10` initial black tiles -> `2208` black tiles after Day 100.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `LIVING_EXHIBIT_POLICY` from `2020/day24/shared` into `LobbyLayoutSolver` and `LobbyVisualizer`, strictly maintaining the one-way DAG with zero imports from `part1/`.
- **Verification**: Cross-checked against all 20 official Day 0–100 milestones plus an independent sparse `Set<string>` hexagonal automaton oracle.
