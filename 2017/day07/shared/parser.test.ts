import { describe, expect, it } from 'vitest';
import { parseTowerSpecs } from './parser';

const EXAMPLE_INPUT = [
  'pbga (66)',
  'xhth (57)',
  'ebii (61)',
  'havc (66)',
  'ktlj (57)',
  'fwft (72) -> ktlj, cntj, xhth',
  'qoyq (66)',
  'padx (45) -> pbga, havc, qoyq',
  'tknk (41) -> ugml, padx, fwft',
  'jptl (61)',
  'ugml (68) -> gyxo, ebii, jptl',
  'gyxo (61)',
  'cntj (57)',
].join('\n');

describe('parseTowerSpecs', () => {
  it('parses the official example into frozen ProgramSpec records', () => {
    const specs = parseTowerSpecs(EXAMPLE_INPUT);
    expect(specs).toHaveLength(13);
    expect(Object.isFrozen(specs)).toBe(true);
    expect(specs[0]).toEqual({ name: 'pbga', weight: 66, children: [] });
    expect(specs[8]).toEqual({ name: 'tknk', weight: 41, children: ['ugml', 'padx', 'fwft'] });
    expect(Object.isFrozen(specs[8])).toBe(true);
    expect(Object.isFrozen(specs[8]!.children)).toBe(true);
  });

  it('ignores blank lines and handles CRLF line endings', () => {
    const specs = parseTowerSpecs('\r\n  aaa (10) -> bbb  \r\n\r\nbbb (5)\r\n');
    expect(specs).toEqual([
      { name: 'aaa', weight: 10, children: ['bbb'] },
      { name: 'bbb', weight: 5, children: [] },
    ]);
  });

  it('rejects empty input', () => {
    expect(() => parseTowerSpecs('   \n  \r\n ')).toThrow(/empty/i);
  });

  it('rejects malformed lines', () => {
    expect(() => parseTowerSpecs('bad line')).toThrow(/invalid program line/i);
  });

  it('rejects duplicate program names', () => {
    expect(() => parseTowerSpecs('aaa (10)\naaa (20)')).toThrow(/duplicate/i);
  });

  it('rejects non-positive or unsafe integer weights', () => {
    expect(() => parseTowerSpecs('aaa (0)')).toThrow(/positive safe integer/i);
    expect(() => parseTowerSpecs('aaa (999999999999999999)')).toThrow(/positive safe integer/i);
  });
});
