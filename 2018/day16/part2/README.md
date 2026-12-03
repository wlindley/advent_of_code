# 2018 Day 16 Part 2 — Chronal Classification

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide Before/Instruction/After samples followed by the numeric test program to deduce the 16-opcode mapping and return the final value of register `0`.

## Maintainer Documentation
- Thin wrapper over `2018/day16/shared` binding `RUN_PROGRAM_POLICY` into `ChronalClassificationSolver` and `ClassificationVisualizer`.
- Zero edits to `2018/shared/wristDevice`, `2018/day16/shared/`, or `part1/`.
