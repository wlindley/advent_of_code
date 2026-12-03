# 2016 Shared Assembunny VM

Reusable pure-TypeScript Assembunny virtual machine shared across AoC 2016 Days 12, 23, and 25.

## Consumer Usage

- `parseAssembunnyProgram(rawInput)` parses and validates `cpy`, `inc`, `dec`, `jnz`, `tgl`, and `out` instructions into an immutable instruction array.
- `runAssembunny(program, options)` executes the program with explicit `initialRegisters`, `maxSteps`, `enablePeephole`, and `onOutput` callback (return `false` to stop streaming early).
- `traceAssembunny(program, options, maxTraceFrames)` records uniformly sampled `AssembunnyTraceFrame` snapshots bounded to `maxTraceFrames`.
- `formatInstruction(inst)` formats any instruction back to canonical assembly text.

## Maintainer Architecture

- `types.ts`: Pure value types and register index mapping (`a..d` -> `0..3`).
- `parser.ts`: Strict line-by-line parser enforcing arity, safe integer literals, and static register destination rules.
- `peephole.ts`: Sound pattern matcher folding 3-instruction `add-loop` blocks and 6-instruction `mul-acc` blocks with exact cycle accounting.
- `vm.ts`: Clones the instruction list before execution so `tgl` mutations never leak across runs; delegates trace sampling to `sampleTraceIndices`.
