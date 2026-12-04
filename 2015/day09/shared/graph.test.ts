import { describe, expect, it } from 'vitest';
import { DistanceGraph, MAX_CITIES } from './graph';

const EXAMPLE_3 = [
  'London to Dublin = 464',
  'London to Belfast = 518',
  'Dublin to Belfast = 141',
].join('\n');

const GRAPH_4 = [
  'Alpha to Beta = 10',
  'Alpha to Gamma = 25',
  'Alpha to Delta = 40',
  'Beta to Gamma = 15',
  'Beta to Delta = 30',
  'Gamma to Delta = 20',
].join('\n');

describe('DistanceGraph', () => {
  it('parses a valid 3-city complete graph with symmetric distances and derived edges', () => {
    const graph = DistanceGraph.parse(`\n  ${EXAMPLE_3}  \r\n`);

    expect(graph.cityCount).toBe(3);
    expect(graph.edgeCount).toBe(3);
    expect(graph.cities).toEqual(['London', 'Dublin', 'Belfast']);
    expect(graph.distance(0, 0)).toBe(0);
    expect(graph.distance(0, 1)).toBe(464);
    expect(graph.distance(1, 0)).toBe(464);
    expect(graph.distance(0, 2)).toBe(518);
    expect(graph.distance(1, 2)).toBe(141);
    expect(graph.edges).toEqual([
      { from: 'London', to: 'Dublin', distance: 464 },
      { from: 'London', to: 'Belfast', distance: 518 },
      { from: 'Dublin', to: 'Belfast', distance: 141 },
    ]);
    expect(Object.isFrozen(graph)).toBe(true);
    expect(Object.isFrozen(graph.cities)).toBe(true);
    expect(Object.isFrozen(graph.edges)).toBe(true);
  });

  it('parses a 4-city complete graph and supports city names with digits, underscores, hyphens', () => {
    const graph = DistanceGraph.parse(GRAPH_4);
    expect(graph.cityCount).toBe(4);
    expect(graph.edgeCount).toBe(6);
    expect(graph.distance(1, 3)).toBe(30);
    expect(graph.distance(3, 1)).toBe(30);

    const special = DistanceGraph.parse('City_1 to City-2 = 99');
    expect(special.cities).toEqual(['City_1', 'City-2']);
    expect(special.distance(0, 1)).toBe(99);
  });

  it('throws on out-of-range or non-integer city indices in distance()', () => {
    const graph = DistanceGraph.parse(EXAMPLE_3);
    expect(() => graph.distance(-1, 0)).toThrow(RangeError);
    expect(() => graph.distance(0, 3)).toThrow(RangeError);
    expect(() => graph.distance(1.5, 0)).toThrow(RangeError);
  });

  it('throws on empty input', () => {
    expect(() => DistanceGraph.parse('')).toThrow(/empty/i);
    expect(() => DistanceGraph.parse('   \n  \n')).toThrow(/empty/i);
  });

  it('throws on malformed lines', () => {
    expect(() => DistanceGraph.parse('London -> Dublin = 464')).toThrow(/malformed/i);
    expect(() => DistanceGraph.parse('London to Dublin = -5')).toThrow(/malformed/i);
  });

  it('throws on self-loops', () => {
    expect(() => DistanceGraph.parse('London to London = 10')).toThrow(/self-loop/i);
  });

  it('throws on duplicate undirected edges in same or reversed direction', () => {
    const sameOrder = ['A to B = 10', 'A to B = 10'].join('\n');
    const reversedOrder = ['A to B = 10', 'B to A = 12'].join('\n');
    expect(() => DistanceGraph.parse(sameOrder)).toThrow(/duplicate/i);
    expect(() => DistanceGraph.parse(reversedOrder)).toThrow(/duplicate/i);
  });

  it('throws on incomplete graphs missing any city pair', () => {
    const missingEdge = ['A to B = 10', 'B to C = 20'].join('\n');
    expect(() => DistanceGraph.parse(missingEdge)).toThrow(/missing edge/i);
  });

  it('throws when city count exceeds MAX_CITIES', () => {
    const lines: string[] = [];
    for (let i = 1; i <= MAX_CITIES; i += 1) {
      lines.push(`C0 to C${i} = 1`);
    }
    expect(() => DistanceGraph.parse(lines.join('\n'))).toThrow(/MAX_CITIES/);
  });
});
