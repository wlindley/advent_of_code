# 2021 Day 24 Shared Domain & Visualizer (`2021/day24/shared`)

## Consumer Overview

Pure-TypeScript ALU interpreter, MONAD structural analyzer, digit-pair policy solver, and bounded block-by-block trace shared across Part 1 (`MAX_MODEL_POLICY`) and Part 2 (`MIN_MODEL_POLICY`).

- `parseAluProgram(raw)` parses textual ALU instructions (`inp`, `add`, `mul`, `div`, `mod`, `eql`) into an immutable `AluProgram`.
- `analyzeMonad(program)` validates the 14x18 MONAD block structure and extracts 7 LIFO `DigitConstraint` pairs.
- `solveMonadModel(program, policy)` solves the 14 digits under `MAX_MODEL_POLICY` or `MIN_MODEL_POLICY` and verifies `z === 0` via `runAluProgram`.
- `createMonadSolver(policy)` creates a `PuzzleSolver` with `parse`, `solve`, and `trace`.
- `viz/` provides `.tsx`-only `MonadVisualizer` and `MonadDiagramSvg`.

## Maintainer Notes

### Module DAG

```
alu.ts (AluState, BINARY_OPS, executeAluSlice, runAluProgram, decodeBase26Stack)
  └── parser.ts (AluProgram, parseAluProgram)
        └── monad.ts (MonadBlock, DigitConstraint, MonadStructure, analyzeMonad)
              ├── modelSolver.ts (+ policy.ts -> MonadSolution, solveMonadModel)
              │     └── trace.ts (+ alu.ts, monad.ts, policy.ts -> traceMonad)
              │           └── solver.ts -> createMonadSolver
policy.ts (leaf)
example.ts (leaf)
index.ts -> pure TS barrel (zero viz imports)
```

### Invariants

- `AluState` normalizes `-0` to `+0` via `v + 0` on construction and `withRegister`.
- `analyzeMonad` enforces `0 <= addY <= 16` and `addX >= 10` on PUSH blocks so base-26 stack frames never collide, plus balanced LIFO pairing with `-8 <= delta <= 8`.
- `MonadTraceFrame` and `MonadSolution` store minimal state and compute derived values dynamically via getters.
