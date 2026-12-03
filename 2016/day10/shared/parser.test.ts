import { describe, expect, it } from 'vitest';
import { parseFactorySpec } from './parser';

describe('parseFactorySpec', () => {
  it('parses value assignments and bot routing rules into frozen snapshots', () => {
    const raw = [
      'value 5 goes to bot 2',
      'bot 2 gives low to bot 1 and high to bot 0',
      'value 3 goes to bot 1',
      'bot 1 gives low to output 1 and high to bot 0',
      'bot 0 gives low to output 2 and high to output 0',
      'value 2 goes to bot 2',
    ].join('\r\n');

    const spec = parseFactorySpec(`\n${raw}\n`);

    expect(Object.isFrozen(spec)).toBe(true);
    expect(Object.isFrozen(spec.inputs)).toBe(true);
    expect(spec.inputs).toEqual([
      { value: 5, botId: 2 },
      { value: 3, botId: 1 },
      { value: 2, botId: 2 },
    ]);
    expect(Object.isFrozen(spec.inputs[0])).toBe(true);

    const rule2 = spec.rules.get(2);
    expect(rule2).toEqual({
      botId: 2,
      low: { kind: 'bot', id: 1 },
      high: { kind: 'bot', id: 0 },
    });
    expect(Object.isFrozen(rule2)).toBe(true);
    expect(Object.isFrozen(rule2!.low)).toBe(true);
    expect(spec.rules.get(0)).toEqual({
      botId: 0,
      low: { kind: 'output', id: 2 },
      high: { kind: 'output', id: 0 },
    });
  });

  it('parses zero values and output-to-bot routing', () => {
    const spec = parseFactorySpec(
      'value 0 goes to bot 0\nbot 0 gives low to output 0 and high to bot 1',
    );
    expect(spec.inputs[0]).toEqual({ value: 0, botId: 0 });
    expect(spec.rules.get(0)).toEqual({
      botId: 0,
      low: { kind: 'output', id: 0 },
      high: { kind: 'bot', id: 1 },
    });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseFactorySpec('')).toThrow(/empty/i);
    expect(() => parseFactorySpec('  \n\t ')).toThrow(/empty/i);
  });

  it('rejects inner blank lines', () => {
    expect(() => parseFactorySpec('value 1 goes to bot 0\n\nvalue 2 goes to bot 0')).toThrow(
      /empty.*line 2/i,
    );
  });

  it('rejects malformed lines', () => {
    expect(() => parseFactorySpec('bot 1 gives low to bin 2 and high to bot 3')).toThrow(
      /invalid.*line 1/i,
    );
  });

  it('rejects out-of-range integers', () => {
    expect(() => parseFactorySpec('value 99999999999999999999 goes to bot 0')).toThrow(
      RangeError,
    );
  });

  it('rejects duplicate routing rules for the same bot ID', () => {
    const raw = [
      'bot 4 gives low to output 0 and high to output 1',
      'bot 4 gives low to output 2 and high to output 3',
    ].join('\n');
    expect(() => parseFactorySpec(raw)).toThrow(/duplicate.*bot 4/i);
  });
});
