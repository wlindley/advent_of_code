# 2021 Day 24 Part 2 — Arithmetic Logic Unit

## Consumer Guide
- **Domain entrypoint**: `domain/index.ts` exports `solver` (`createMonadSolver(MIN_MODEL_POLICY)`).
- **Manifest**: `index.ts` exports `manifest` with a synthetic 14-block MONAD example (`exampleAnswer: '16131119161415'`).
- **CLI**: `npm run aoc -- run 2021 24 2`.

## Maintainer Guide
- Thin zero-churn wrapper reusing `2021/day24/shared/` (`MIN_MODEL_POLICY`, `MonadVisualizer`, `MonadDiagramSvg`).
- Zero imports from `part1/`; zero DOM/React imports in `domain/`.
