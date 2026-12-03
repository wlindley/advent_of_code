# AoC 2017 Day 4 — Part 2: High-Entropy Passphrases

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Audits each passphrase for anagram collisions by canonicalizing words via sorted letters (`ANAGRAM_CANONICAL_POLICY`) and returns the valid count.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`PassphraseSolver(ANAGRAM_CANONICAL_POLICY)` and `PassphraseVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
