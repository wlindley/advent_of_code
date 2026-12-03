import { describe, expect, it } from 'vitest';
import { parseRegisterProgram } from './parser';

const EXAMPLE_INPUT = [
  'b inc 5 if a > 1',
  'a inc 1 if b < 5',
  'c dec -10 if a >= 1',
  'c inc -20 if c == 10',
].join('\n');

describe('parseRegisterProgram', () => {
  it('parses the official example into frozen instructions', () => {
    const parsed = parseRegisterProgram(EXAMPLE_INPUT);
    expect(parsed).toHaveLength(4);
    expect(parsed[0]).toEqual({
      index: 0,
      target: 'b',
      op: 'inc',
      amount: 5,
      condReg: 'a',
      condOp: '>',
      condValue: 1,
    });
    expect(parsed[2]).toEqual({
      index: 2,
      target: 'c',
      op: 'dec',
      amount: -10,
      condReg: 'a',
      condOp: '>=',
      condValue: 1,
    });
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed[0])).toBe(true);
  });

  it('supports all six comparison operators, inc/dec, CRLF, blank lines, and -0 normalization', () => {
    const raw = [
      '',
      '  a inc -0 if b <= 0  \r',
      'b dec 4 if c != -7',
      'd inc 2 if e < 3',
      'f dec -5 if g == -0',
      '',
    ].join('\n');
    const parsed = parseRegisterProgram(raw);
    expect(parsed).toHaveLength(4);
    expect(Object.is(parsed[0]!.amount, 0)).toBe(true);
    expect(Object.is(parsed[3]!.condValue, 0)).toBe(true);
    expect(parsed.map((item) => item.condOp)).toEqual(['<=', '!=', '<', '==']);
    expect(parsed.map((item) => item.index)).toEqual([0, 1, 2, 3]);
  });

  it('rejects empty input', () => {
    expect(() => parseRegisterProgram('   \n\r\n  ')).toThrow(/at least one instruction/i);
  });

  it('rejects malformed instruction lines', () => {
    expect(() => parseRegisterProgram('a mul 3 if b > 0')).toThrow(SyntaxError);
    expect(() => parseRegisterProgram('a inc 3 when b > 0')).toThrow(/line 1/i);
  });

  it('rejects unsafe integers in amount or condition value', () => {
    expect(() => parseRegisterProgram('a inc 999999999999999999 if b == 0')).toThrow(RangeError);
    expect(() => parseRegisterProgram('a inc 1 if b == -999999999999999999')).toThrow(RangeError);
  });
});
