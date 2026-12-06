import { describe, expect, it } from 'vitest';
import { parseWiringManual } from './parser';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

describe('2026 day06 shared wiring manual parser', () => {
  it('parses symmetric undirected adjacency lists and ignores blank lines', () => {
    const graph = parseWiringManual(`\n${EXAMPLE_INPUT}\n\n`);
    expect(graph.size).toBe(9);
    expect([...graph.get('6')!].sort()).toEqual(['1', '5', '8', '9']);
    expect([...graph.get('4')!].sort()).toEqual(['1', '9']);
    expect([...graph.get('7')!].sort()).toEqual(['5', '8']);
  });

  it('rejects empty inputs, malformed lines, missing IDs, and self-loops', () => {
    expect(() => parseWiringManual('   \n  ')).toThrow(/empty/i);
    expect(() => parseWiringManual('1234')).toThrow(/missing '-'/i);
    expect(() => parseWiringManual('-2,3')).toThrow(/empty light/i);
    expect(() => parseWiringManual('1-2,,3')).toThrow(/empty neighbor/i);
    expect(() => parseWiringManual('5-5')).toThrow(/self-loop/i);
  });
});
