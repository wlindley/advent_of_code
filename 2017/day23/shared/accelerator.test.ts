import { describe, expect, it } from 'vitest';
import {
  buildCompositeLoopTemplate,
  detectCompositeLoop,
  findSmallestFactor,
} from './accelerator';
import type { CoprocessorInstruction } from './types';

function makeCanonInstrs(f: 'f' | 'h', d: 'd' | 'a', e: 'e' | 'c', g: 'g' | 'f', b: 'b' | 'e'): CoprocessorInstruction[] {
  return [
    { op: 'set', reg: f, rhs: { kind: 'imm', value: 1n } },
    { op: 'set', reg: d, rhs: { kind: 'imm', value: 2n } },
    { op: 'set', reg: e, rhs: { kind: 'imm', value: 2n } },
    { op: 'set', reg: g, rhs: { kind: 'reg', name: d } },
    { op: 'mul', reg: g, rhs: { kind: 'reg', name: e } },
    { op: 'sub', reg: g, rhs: { kind: 'reg', name: b } },
    { op: 'jnz', cond: { kind: 'reg', name: g }, offset: { kind: 'imm', value: 2n } },
    { op: 'set', reg: f, rhs: { kind: 'imm', value: 0n } },
    { op: 'sub', reg: e, rhs: { kind: 'imm', value: -1n } },
    { op: 'set', reg: g, rhs: { kind: 'reg', name: e } },
    { op: 'sub', reg: g, rhs: { kind: 'reg', name: b } },
    { op: 'jnz', cond: { kind: 'reg', name: g }, offset: { kind: 'imm', value: -8n } },
    { op: 'sub', reg: d, rhs: { kind: 'imm', value: -1n } },
    { op: 'set', reg: g, rhs: { kind: 'reg', name: d } },
    { op: 'sub', reg: g, rhs: { kind: 'reg', name: b } },
    { op: 'jnz', cond: { kind: 'reg', name: g }, offset: { kind: 'imm', value: -13n } },
  ];
}

describe('2017 Day 23 accelerator', () => {
  it('computes smallest prime factor or null for primes and rejects n < 2n', () => {
    expect(() => findSmallestFactor(1n)).toThrow(RangeError);
    expect(findSmallestFactor(2n)).toBeNull();
    expect(findSmallestFactor(3n)).toBeNull();
    expect(findSmallestFactor(4n)).toBe(2n);
    expect(findSmallestFactor(9n)).toBe(3n);
    expect(findSmallestFactor(15n)).toBe(3n);
    expect(findSmallestFactor(17n)).toBeNull();
    expect(findSmallestFactor(25n)).toBe(5n);
    expect(findSmallestFactor(49n)).toBe(7n);
    expect(findSmallestFactor(109900n)).toBe(2n);
    expect(findSmallestFactor(109903n)).toBeNull();
  });

  it('builds canonical 16-line composite loop template for any 5 registers', () => {
    const lines = buildCompositeLoopTemplate('f', 'd', 'e', 'g', 'b');
    expect(lines).toHaveLength(16);
    expect(lines[0]).toBe('set f 1');
    expect(lines[5]).toBe('sub g b');
    expect(lines[15]).toBe('jnz g -13');
  });

  it('detects canonical and permuted composite loops while rejecting mismatches', () => {
    const instrs = makeCanonInstrs('f', 'd', 'e', 'g', 'b');
    const lines = buildCompositeLoopTemplate('f', 'd', 'e', 'g', 'b');
    expect(detectCompositeLoop(instrs.slice(0, 10), lines.slice(0, 10))).toBeNull();

    const prefix: CoprocessorInstruction = { op: 'set', reg: 'b', rhs: { kind: 'imm', value: 6n } };
    expect(detectCompositeLoop([prefix, ...instrs], ['set b 6', ...lines])).toEqual({
      startIp: 1,
      exitIp: 17,
      flagReg: 'f',
      outerReg: 'd',
      innerReg: 'e',
      scratchReg: 'g',
      targetReg: 'b',
    });

    const permInstrs = makeCanonInstrs('h', 'a', 'c', 'f', 'e');
    const permLines = buildCompositeLoopTemplate('h', 'a', 'c', 'f', 'e');
    expect(detectCompositeLoop(permInstrs, permLines)).toEqual({
      startIp: 0,
      exitIp: 16,
      flagReg: 'h',
      outerReg: 'a',
      innerReg: 'c',
      scratchReg: 'f',
      targetReg: 'e',
    });

    const jnzSlot = [...instrs];
    jnzSlot[0] = { op: 'jnz', cond: { kind: 'imm', value: 1n }, offset: { kind: 'imm', value: 1n } };
    expect(detectCompositeLoop(jnzSlot, lines)).toBeNull();

    const immSlot5 = [...instrs];
    immSlot5[5] = { op: 'sub', reg: 'g', rhs: { kind: 'imm', value: 1n } };
    expect(detectCompositeLoop(immSlot5, lines)).toBeNull();

    const dupReg = makeCanonInstrs('f', 'd', 'd' as 'e', 'g', 'b');
    const dupLines = buildCompositeLoopTemplate('f', 'd', 'd', 'g', 'b');
    expect(detectCompositeLoop(dupReg, dupLines)).toBeNull();

    const wrongOffsetLines = [...lines];
    wrongOffsetLines[15] = 'jnz g -12';
    expect(detectCompositeLoop(instrs, wrongOffsetLines)).toBeNull();
  });
});
