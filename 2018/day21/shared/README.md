# 2018 Day 21 Shared Chronal Conversion Engine

## Consumer Guide
- Reuses `parseIpProgram` and `stepIpProgram` from `2018/shared/wristDevice` with `REGISTER_COUNT = 6`.
- `detectHaltCheckSite(program)` locates the unique `eqrr` instruction comparing register `0` against another register (`compareReg`).
- `detectDivLoopKernel(program)` structurally matches the 9-instruction floor-division inner loop (`seti 0 _ q .. seti k _ ip`) across 4 distinct registers.
- `collectHaltCandidates(program, stopAfterFirst, allowDivFastForward, maxVmSteps)` probes halt candidates at `haltSite.ip` while fast-forwarding `floor(dividend / divisor)` when `dividend >= 0`.
- `ChronalConversionSolver` implements `PuzzleSolver` parameterized by `FEWEST_STEPS_POLICY` (Part 1) or `MOST_STEPS_POLICY` / `LAST_UNIQUE_HALT_VALUE_POLICY` (Part 2).
- `viz/ConversionVisualizer.tsx` and `viz/OrbitChartSvg.tsx` provide bounded interactive CPU trace (Part 1) and orbit scatter plot (Part 2) playback.

## Developer Architecture
- **DAG**: `types.ts` -> `analyzer.ts` -> `executor.ts` <- `policy.ts` <- `solver.ts` -> `index.ts`. `shared/index.ts` is pure TypeScript with zero `viz/` imports.
- **Exact Fast-Forward Invariant**: When `ip === entryIp && regs[dividendReg] >= 0`, `advanceOneStep` sets `quotientReg = Math.floor(dividend / divisor)`, `tmpReg = 1`, `ipRegister = exitIp - 1`, and advances to `ip = exitIp`, matching pure `stepIpProgram` bit-for-bit.
- **Non-Halting Orbit Probe**: Part 2 initializes `regs[0] = -1` so a non-negative `0` candidate cannot prematurely trigger `eqrr` halt before cycle closure.
