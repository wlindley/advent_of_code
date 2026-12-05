import { describe, expect, it } from 'vitest';
import {
  AppendButton,
  BackspaceButton,
  DivideButton,
  MultiplyButton,
  OctalButton,
  ReplaceButton,
  parseButtonToken,
  parseMicrowaveButtons,
} from './buttons';

describe('2026 day05 shared microwave buttons', () => {
  it('applies AppendButton on zero, positive, zero-digit, and multi-digit values', () => {
    const btn3 = new AppendButton('3');
    expect(btn3.kind).toBe('append');
    expect(btn3.label).toBe('[3]');
    expect(Object.isFrozen(btn3)).toBe(true);
    expect(btn3.apply(0n)).toBe(3n);
    expect(btn3.apply(3n)).toBe(33n);

    const btn0 = new AppendButton('0');
    expect(btn0.apply(0n)).toBe(0n);
    expect(btn0.apply(7n)).toBe(70n);

    const btn12 = new AppendButton('12');
    expect(btn12.apply(0n)).toBe(12n);
    expect(btn12.apply(4n)).toBe(412n);
  });

  it('applies MultiplyButton and DivideButton with exact BigInt arithmetic', () => {
    const mul = new MultiplyButton('11');
    expect(mul.kind).toBe('multiply');
    expect(mul.label).toBe('[*11]');
    expect(mul.apply(0n)).toBe(0n);
    expect(mul.apply(123n)).toBe(1353n);
    expect(mul.apply(10_000_000_000_000_000_001n)).toBe(110_000_000_000_000_000_011n);

    const div = new DivideButton('7');
    expect(div.kind).toBe('divide');
    expect(div.label).toBe('[/7]');
    expect(div.apply(118n)).toBe(16n);
    expect(div.apply(16n)).toBe(2n);
    expect(div.apply(2n)).toBe(0n);
    expect(() => new DivideButton('0')).toThrow(/positive/i);
  });

  it('applies ReplaceButton, OctalButton, and BackspaceButton accurately', () => {
    const rep18 = new ReplaceButton('1', '8');
    expect(rep18.kind).toBe('replace');
    expect(rep18.label).toBe('[1->8]');
    expect(rep18.apply(101n)).toBe(808n);
    expect(rep18.apply(22n)).toBe(22n);

    const rep08 = new ReplaceButton('0', '8');
    expect(rep08.apply(0n)).toBe(8n);

    const repZeroCollapse = new ReplaceButton('1', '0');
    expect(repZeroCollapse.apply(101n)).toBe(0n);
    expect(repZeroCollapse.apply(15n)).toBe(5n);

    const oct = new OctalButton();
    expect(oct.kind).toBe('octal');
    expect(oct.label).toBe('[oct]');
    expect(oct.apply(0n)).toBe(0n);
    expect(oct.apply(123n)).toBe(173n);
    expect(oct.apply(173n)).toBe(255n);

    const bksp = new BackspaceButton();
    expect(bksp.kind).toBe('backspace');
    expect(bksp.label).toBe('[bksp]');
    expect(bksp.apply(26n)).toBe(2n);
    expect(bksp.apply(2n)).toBe(0n);
    expect(bksp.apply(0n)).toBe(0n);
  });

  it('parses all six button forms and freezes the returned array', () => {
    const buttons = parseMicrowaveButtons('  [9] [*9]\n[/2]\t[1->9] [oct] [bksp]  ');
    expect(Object.isFrozen(buttons)).toBe(true);
    expect(buttons.map((b) => b.kind)).toEqual([
      'append',
      'multiply',
      'divide',
      'replace',
      'octal',
      'backspace',
    ]);
    expect(buttons.map((b) => b.label)).toEqual([
      '[9]',
      '[*9]',
      '[/2]',
      '[1->9]',
      '[oct]',
      '[bksp]',
    ]);
  });

  it('rejects empty inputs and malformed button tokens', () => {
    expect(() => parseMicrowaveButtons('   \n\t  ')).toThrow(/empty/i);
    expect(() => parseButtonToken('9')).toThrow(/bracket/i);
    expect(() => parseButtonToken('[abc]')).toThrow(/unknown/i);
    expect(() => parseButtonToken('[/0]')).toThrow(/positive/i);
    expect(() => parseButtonToken('[1->]')).toThrow(/unknown/i);
  });
});
