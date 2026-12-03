# 2018 Shared Wrist-Device VM

## User Documentation
Reusable 16-opcode register VM supporting Advent of Code 2018 Days 16 (4 registers, numeric opcodes), 19, and 21 (6 registers + `#ip` binding).

- `OPCODE_NAMES`, `OPCODE_SPECS`, `isOpcodeName`: canonical mnemonics and operand-mode metadata (`readsRegA`, `readsRegB`).
- `tryExecuteInstruction(op, a, b, c, regs)`: pure execution returning a frozen register snapshot or `null` if any read/written register operand is out of bounds.
- `applyInstructionInPlace(op, a, b, c, regs)`: fast in-place register update throwing `RangeError` on out-of-bounds register operands.
- `parseIpProgram(raw, registerCount)` & `stepIpProgram(program, regs, ip)`: `#ip` program parser and single-step executor.

## Developer Documentation
- Pure TypeScript with zero DOM/React dependencies and zero external imports.
- Operand-mode metadata (`readsRegA`, `readsRegB`) guarantees exact bounds checking without confusing immediate operands (e.g. `seti 99 99 2`) with register indices.
- Bitwise `ban*` and `bor*` use unsigned right-shift (`>>> 0`) so 32-bit high bits stay non-negative.
