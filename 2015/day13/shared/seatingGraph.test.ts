import { describe, expect, it } from 'vitest';
import { MAX_HELD_KARP_NODES } from '../../../shared/core';
import { SeatingGraph } from './seatingGraph';

const EXAMPLE_INPUT = [
  'Alice would gain 54 happiness units by sitting next to Bob.',
  'Alice would lose 79 happiness units by sitting next to Carol.',
  'Alice would lose 2 happiness units by sitting next to David.',
  'Bob would gain 83 happiness units by sitting next to Alice.',
  'Bob would lose 7 happiness units by sitting next to Carol.',
  'Bob would lose 63 happiness units by sitting next to David.',
  'Carol would lose 62 happiness units by sitting next to Alice.',
  'Carol would gain 60 happiness units by sitting next to Bob.',
  'Carol would gain 55 happiness units by sitting next to David.',
  'David would gain 46 happiness units by sitting next to Alice.',
  'David would lose 7 happiness units by sitting next to Bob.',
  'David would gain 41 happiness units by sitting next to Carol.',
].join('\n');

function buildCompleteLines(count: number): string {
  const lines: string[] = [];
  for (let i = 0; i < count; i += 1) {
    for (let j = 0; j < count; j += 1) {
      if (i !== j) {
        lines.push(`G${i} would gain ${i + j + 1} happiness units by sitting next to G${j}.`);
      }
    }
  }
  return lines.join('\n');
}

describe('SeatingGraph', () => {
  it('parses the 4-guest example and exposes directed and mutual happiness', () => {
    const graph = SeatingGraph.parse(`\n${EXAMPLE_INPUT}\n\n`);
    expect(graph.guestCount).toBe(4);
    expect(graph.guests).toEqual(['Alice', 'Bob', 'Carol', 'David']);
    expect(Object.isFrozen(graph)).toBe(true);
    expect(Object.isFrozen(graph.guests)).toBe(true);

    expect(graph.directedDelta(0, 1)).toBe(54);
    expect(graph.directedDelta(1, 0)).toBe(83);
    expect(graph.directedDelta(0, 2)).toBe(-79);
    expect(graph.mutualHappiness(0, 1)).toBe(137);
    expect(graph.mutualHappiness(0, 2)).toBe(-141);
    expect(graph.mutualHappiness(2, 2)).toBe(0);
  });

  it('rejects out-of-bounds or non-integer guest indices', () => {
    const graph = SeatingGraph.parse(EXAMPLE_INPUT);
    expect(() => graph.directedDelta(-1, 0)).toThrow(RangeError);
    expect(() => graph.directedDelta(0, 4)).toThrow(RangeError);
    expect(() => graph.directedDelta(1.5, 0)).toThrow(RangeError);
    expect(() => graph.mutualHappiness(0, 99)).toThrow(RangeError);
  });

  it('appends a neutral guest immutably with zero directed deltas', () => {
    const base = SeatingGraph.parse(EXAMPLE_INPUT);
    const extended = base.withNeutralGuest('Me');

    expect(base.guestCount).toBe(4);
    expect(extended.guestCount).toBe(5);
    expect(extended.guests).toEqual(['Alice', 'Bob', 'Carol', 'David', 'Me']);
    expect(Object.isFrozen(extended)).toBe(true);
    for (let i = 0; i < 4; i += 1) {
      expect(extended.directedDelta(4, i)).toBe(0);
      expect(extended.directedDelta(i, 4)).toBe(0);
      expect(extended.mutualHappiness(i, 4)).toBe(0);
    }
    expect(extended.directedDelta(0, 1)).toBe(54);
  });

  it('validates neutral guest name and capacity limit', () => {
    const base = SeatingGraph.parse(EXAMPLE_INPUT);
    expect(() => base.withNeutralGuest('')).toThrow(/empty/i);
    expect(() => base.withNeutralGuest('   ')).toThrow(/empty/i);
    expect(() => base.withNeutralGuest('Alice')).toThrow(/already exists/i);

    const maxGraph = SeatingGraph.parse(buildCompleteLines(MAX_HELD_KARP_NODES));
    expect(() => maxGraph.withNeutralGuest('Me')).toThrow(/exceed/i);
  });

  it('throws on empty input, malformed lines, self-edges, and duplicate pairs', () => {
    expect(() => SeatingGraph.parse('   \n  ')).toThrow(/empty/i);
    expect(() => SeatingGraph.parse('Alice likes Bob')).toThrow(/malformed/i);
    expect(() =>
      SeatingGraph.parse('Alice would gain 5 happiness units by sitting next to Alice.'),
    ).toThrow(/self/i);
    expect(() =>
      SeatingGraph.parse([
        'Alice would gain 5 happiness units by sitting next to Bob.',
        'Bob would gain 5 happiness units by sitting next to Carol.',
        'Carol would gain 5 happiness units by sitting next to Alice.',
        'Alice would lose 3 happiness units by sitting next to Bob.',
      ].join('\n')),
    ).toThrow(/duplicate/i);
  });

  it('throws on fewer than 3 guests, incomplete graphs, or exceeding max guests', () => {
    expect(() =>
      SeatingGraph.parse([
        'Alice would gain 10 happiness units by sitting next to Bob.',
        'Bob would gain 20 happiness units by sitting next to Alice.',
      ].join('\n')),
    ).toThrow(/at least 3/i);

    expect(() =>
      SeatingGraph.parse([
        'Alice would gain 10 happiness units by sitting next to Bob.',
        'Bob would gain 20 happiness units by sitting next to Alice.',
        'Alice would gain 5 happiness units by sitting next to Carol.',
        'Carol would gain 5 happiness units by sitting next to Alice.',
        'Bob would gain 5 happiness units by sitting next to Carol.',
      ].join('\n')),
    ).toThrow(/incomplete/i);

    expect(() => SeatingGraph.parse(buildCompleteLines(MAX_HELD_KARP_NODES + 1))).toThrow(/exceed/i);
  });
});
