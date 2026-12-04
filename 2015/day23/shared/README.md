# 2015 Day 23 Shared Module — Opening the Turing Lock

## Consumer Documentation

Provides the strict two-register (`a`, `b`) Turing Lock assembly parser, arbitrary-precision `bigint` virtual machine, bounded trace simulator, and interactive canvas visualizer shared across Day 23 parts.

### Exports (`2015/day23/shared/index.ts`)
- Policies & constants: `ZERO_INIT_POLICY`, `ONE_INIT_POLICY`, `DEFAULT_MAX_EXEC_STEPS`, `DEFAULT_MAX_TRACE_STEPS`.
- Parser: `parseProgram(raw)` -> `readonly Instruction[]`.
- VM & solver: `stepInstruction`, `executeProgram`, `simulateProgramTrace`, `TuringLockSolver`.
- Types: `RegisterName`, `Opcode`, `Instruction`, `RegisterFile`, `RegisterInitPolicy`, `ExecutionTraceFrame`, `ExecutionResult`, `StepOutcome`.
- UI (`2015/day23/shared/viz/`): `TuringLockCanvas.tsx`, `TuringLockVisualizer.tsx`.

---

## Maintainer Documentation

- **Strict one-way DAG**: `shared/core` -> `2015/day23/shared` -> `part1/domain` -> `part1/viz`. `2015/day23/shared/index.ts` has zero React/DOM imports.
- **Total opcode dispatch**: `STEP_HANDLERS` and `LINE_PARSERS` map all six opcodes (`hlf`, `tpl`, `inc`, `jmp`, `jie`, `jio`) with zero `switch` chains.
- **BigInt precision**: Register values are non-negative `bigint`s so Collatz peaks cannot overflow IEEE-754 safe integers; sparkline scaling uses `bigintLog2(a + 1n)`.
- **Loop guard & bounded traces**: `executeProgram` throws if `maxExecSteps` is exceeded (`jmp +0` guard), and `simulateProgramTrace` samples up to `DEFAULT_MAX_TRACE_STEPS` (`500`) frames via `sampleTraceIndices`.
