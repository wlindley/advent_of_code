# AoC 2017 Day 2 — Part 2: Corruption Checksum

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Finds the unique evenly divisible pair per spreadsheet row (`EVEN_DIVISOR_POLICY`) and sums the integer quotients.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`CorruptionChecksumSolver(EVEN_DIVISOR_POLICY)` and `ChecksumVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
