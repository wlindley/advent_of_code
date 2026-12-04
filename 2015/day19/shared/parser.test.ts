import { describe, expect, it } from 'vitest';
import { parsePlantSpec, tokenizeMolecule } from './parser';

describe('2015 Day 19 parser', () => {
  it('parses replacement rules and target molecule separated by a blank line', () => {
    const raw = [
      'H => HO',
      'H => OH',
      'O => HH',
      '',
      '  HOH  ',
      '',
    ].join('\n');

    const spec = parsePlantSpec(raw);
    expect(spec.rules).toEqual([
      { from: 'H', to: 'HO' },
      { from: 'H', to: 'OH' },
      { from: 'O', to: 'HH' },
    ]);
    expect(spec.molecule).toBe('HOH');
    expect(Object.isFrozen(spec)).toBe(true);
    expect(Object.isFrozen(spec.rules)).toBe(true);
    expect(Object.isFrozen(spec.rules[0])).toBe(true);
  });

  it('handles CRLF line endings and extra whitespace around =>', () => {
    const raw = 'e=>H\r\nH  =>  HO\r\n\r\nHO';
    const spec = parsePlantSpec(raw);
    expect(spec.rules).toEqual([
      { from: 'e', to: 'H' },
      { from: 'H', to: 'HO' },
    ]);
    expect(spec.molecule).toBe('HO');
  });

  it('throws when input is missing the blank line or has extra blank sections', () => {
    expect(() => parsePlantSpec('')).toThrow(/blank line/i);
    expect(() => parsePlantSpec('H => HO\nHOH')).toThrow(/blank line/i);
    expect(() => parsePlantSpec('H => HO\n\nHO\n\nOH')).toThrow(/blank line/i);
  });

  it('throws on invalid rule syntax', () => {
    expect(() => parsePlantSpec('H -> HO\n\nHOH')).toThrow(/invalid replacement rule/i);
    expect(() => parsePlantSpec('H =>\n\nHOH')).toThrow(/invalid replacement rule/i);
  });

  it('throws when molecule section contains multiple lines or whitespace', () => {
    expect(() => parsePlantSpec('H => HO\n\nHO\nOH')).toThrow(/single non-empty line/i);
    expect(() => parsePlantSpec('H => HO\n\nHO H')).toThrow(/single non-empty line/i);
  });

  it('tokenizes chemical elements and single-character symbols into frozen array', () => {
    const tokens = tokenizeMolecule('CRnCaSi2Ar');
    expect(tokens).toEqual(['C', 'Rn', 'Ca', 'Si', '2', 'Ar']);
    expect(Object.isFrozen(tokens)).toBe(true);
    expect(tokenizeMolecule('e')).toEqual(['e']);
  });

  it('throws when tokenizeMolecule receives an empty string', () => {
    expect(() => tokenizeMolecule('')).toThrow(/non-empty/i);
  });
});
