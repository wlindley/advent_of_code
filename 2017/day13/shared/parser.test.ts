import { describe, expect, it } from 'vitest';
import { parseFirewallLayers } from './parser';

const EXAMPLE_INPUT = ['0: 3', '1: 2', '4: 4', '6: 4'].join('\n');

describe('parseFirewallLayers', () => {
  it('parses the official example into frozen ascending layers with exact periods', () => {
    const layers = parseFirewallLayers(EXAMPLE_INPUT);
    expect(layers).toEqual([
      { depth: 0, range: 3, period: 4 },
      { depth: 1, range: 2, period: 2 },
      { depth: 4, range: 4, period: 6 },
      { depth: 6, range: 4, period: 6 },
    ]);
    expect(Object.isFrozen(layers)).toBe(true);
    expect(Object.isFrozen(layers[0])).toBe(true);
  });

  it('handles range = 1 (period = 1), CRLF, blank lines, and sorts unsorted depths', () => {
    const raw = '\r\n  6: 1 \r\n\n 2 : 5 \r\n 0: 2\n';
    const layers = parseFirewallLayers(raw);
    expect(layers).toEqual([
      { depth: 0, range: 2, period: 2 },
      { depth: 2, range: 5, period: 8 },
      { depth: 6, range: 1, period: 1 },
    ]);
  });

  it('rejects empty input', () => {
    expect(() => parseFirewallLayers('  \n\r\n  ')).toThrow();
  });

  it('rejects malformed lines', () => {
    expect(() => parseFirewallLayers('0 - 3')).toThrow();
    expect(() => parseFirewallLayers('-1: 3')).toThrow();
  });

  it('rejects range < 1', () => {
    expect(() => parseFirewallLayers('0: 0')).toThrow();
  });

  it('rejects unsafe integers', () => {
    expect(() => parseFirewallLayers('99999999999999999999: 3')).toThrow();
    expect(() => parseFirewallLayers('0: 99999999999999999999')).toThrow();
  });

  it('rejects duplicate depths', () => {
    expect(() => parseFirewallLayers('2: 3\n2: 4')).toThrow();
  });
});
