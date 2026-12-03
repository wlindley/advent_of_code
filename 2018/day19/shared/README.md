# 2018 Day 19 Shared Flow VM & Divisor Kernel

## Consumer Guide
- Reuses `parseIpProgram` and `stepIpProgram` from `2018/shared/wristDevice` with `REGISTER_COUNT = 6`.
- `detectDivisorKernel(program)` structurally recognizes the `1..15` O(N^2) divisor-sum loop across 6 distinct registers (handling commutative operands for `mulr`, `eqrr`, `addr`).
- `collectDivisors(n)` and `sumOfDivisors(n)` compute exact positive divisors in O(sqrt(n)) time.
- `runFlowProgram` and `traceFlowProgram` simulate execution (optionally fast-forwarding detected kernels at `ip === 1` while preserving bit-for-bit identical exit registers) and bound trace output via `sampleTraceIndices`.
- `FlowSolver` implements `PuzzleSolver` parameterized by `INITIAL_R0_ZERO_POLICY` (Part 1) or `INITIAL_R0_ONE_POLICY` (Part 2).
- `viz/FlowVisualizer.tsx` and `viz/FlowCpuSvg.tsx` render a light-mode 6-register CPU view, instruction window, divisor-sum breakdown chips, and playback controls.

## Developer Architecture
- **DAG**: `types.ts` -> `kernel.ts` -> `executor.ts` <- `policy.ts` <- `solver.ts` -> `index.ts`. `shared/index.ts` is pure TypeScript with zero `viz/` imports.
- **Exact Fast-Forward Invariant**: When `kernel !== null && ip === 1 && regs[targetReg] >= 1`, `fastForwardKernel` sets `accReg += sumOfDivisors(N)`, `outerReg = N + 1`, `innerReg = N + 1`, `tmpReg = 1`, `ipRegister = 15`, and advances to `ip = 16` so instruction `16` executes normally via `stepIpProgram`.
- **Immutability**: `DivisorKernel`, `FlowRunResult`, `FlowTraceFrame`, and policy objects freeze themselves and their array snapshots (`Object.freeze`).
