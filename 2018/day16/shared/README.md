# AoC 2018 Day 16 Shared Domain — Chronal Classification

## User Documentation
Shared parser, opcode compatibility classifier, constraint-peeling bijection solver, and bounded trace generator for 2018 Day 16 Parts 1 & 2.

- `parseClassificationInput(raw)`: parses `Before/Instruction/After` sample blocks and optional test program lines.
- `matchingOpcodesForSample(sample)` & `countAmbiguousSamples(samples, minMatches)`: Part 1 classification.
- `deduceOpcodeMap(samples)` & `executeTestProgram(program, opcodeMap)`: Part 2 constraint peeling and execution.
- `ChronalClassificationSolver(policy)`: parameterized by `AMBIGUOUS_SAMPLES_POLICY` (Part 1) or `RUN_PROGRAM_POLICY` (Part 2).

## Developer Documentation
- Depends strictly downward on `2018/shared/wristDevice` and `shared/core` (`popcount32`, `sampleTraceIndices`, `validateMaxSteps`).
- Uses 16-bit candidate masks (`0xFFFF`) and iterative singleton peeling (`popcount32(mask) === 1`) for `O(16^2)` bijection deduction.
- Trace sampling uses `sampleTraceIndices` so playback stays bounded within `DEFAULT_MAX_TRACE_STEPS` (`400`) frames.
