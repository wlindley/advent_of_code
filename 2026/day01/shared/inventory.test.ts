import { describe, expect, it } from 'vitest';
import { compareMostCommon } from './frequency';
import { ContainerInventory, parseContainerInventory } from './inventory';

describe('ContainerInventory', () => {
  it('stores validated frozen BigInt IDs and computes frequencies', () => {
    const huge = (1n << 65n) + 9n;
    const source = [0n, huge, 42n, huge];
    const inventory = new ContainerInventory(source);
    source.push(99n);

    expect(Object.isFrozen(inventory)).toBe(true);
    expect(Object.isFrozen(inventory.ids)).toBe(true);
    expect(inventory.count).toBe(4);
    expect(inventory.ids).toEqual([0n, huge, 42n, huge]);
    expect(inventory.tallyFrequencies()).toEqual([
      { id: 0n, count: 1 },
      { id: huge, count: 2 },
      { id: 42n, count: 1 },
    ]);
    expect(inventory.selectTopFrequencies(2, compareMostCommon)).toEqual([
      { id: huge, count: 2 },
      { id: 0n, count: 1 },
    ]);
  });

  it('rejects empty inventories and negative IDs', () => {
    expect(() => new ContainerInventory([])).toThrow(RangeError);
    expect(() => new ContainerInventory([10n, -1n])).toThrow(RangeError);
  });
});

describe('parseContainerInventory', () => {
  it('parses CRLF/LF lines while trimming whitespace and skipping blank lines', () => {
    const inv = parseContainerInventory('  57 \r\n\r\n 0 \n 18446744073709551619 \n');
    expect(inv.ids).toEqual([57n, 0n, 18446744073709551619n]);
  });

  it('rejects empty input and non-digit lines', () => {
    expect(() => parseContainerInventory(' \n\t\r\n ')).toThrow(RangeError);
    expect(() => parseContainerInventory('57\n-3\n43')).toThrow(SyntaxError);
    expect(() => parseContainerInventory('57\nabc')).toThrow(SyntaxError);
    expect(() => parseContainerInventory('12.5')).toThrow(SyntaxError);
  });
});
