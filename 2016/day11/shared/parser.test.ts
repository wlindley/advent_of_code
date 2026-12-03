import { describe, expect, it } from 'vitest';
import { assignShortCodes, parseFacilitySpec } from './parser';

const EXAMPLE_INPUT = [
  'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
  'The second floor contains a hydrogen generator.',
  'The third floor contains a lithium generator.',
  'The fourth floor contains nothing relevant.',
].join('\n');

describe('parseFacilitySpec', () => {
  it('parses the official 2-pair example and freezes output', () => {
    const spec = parseFacilitySpec(`  \n${EXAMPLE_INPUT}\r\n  `);
    expect(spec.initialElevator).toBe(0);
    expect(spec.pairs).toEqual([
      { element: 'hydrogen', shortCode: 'Hy', generatorFloor: 1, microchipFloor: 0 },
      { element: 'lithium', shortCode: 'Li', generatorFloor: 2, microchipFloor: 0 },
    ]);
    expect(Object.isFrozen(spec)).toBe(true);
    expect(Object.isFrozen(spec.pairs)).toBe(true);
    expect(Object.isFrozen(spec.pairs[0])).toBe(true);
  });

  it('parses Oxford-comma lists, "an" articles, and prototype-named elements', () => {
    const raw = [
      'The first floor contains an elerium generator, an elerium-compatible microchip, and a constructor generator.',
      'The second floor contains a constructor-compatible microchip and a prototype generator.',
      'The third floor contains a prototype-compatible microchip.',
      'The fourth floor contains nothing relevant.',
    ].join('\r\n');
    const spec = parseFacilitySpec(raw);
    expect(spec.pairs.map((p) => [p.element, p.shortCode, p.generatorFloor, p.microchipFloor])).toEqual([
      ['elerium', 'El', 0, 0],
      ['constructor', 'Co', 0, 1],
      ['prototype', 'Pr', 1, 2],
    ]);
  });

  it('assigns deterministic collision-free shortCodes including numeric fallbacks', () => {
    expect(assignShortCodes(['cobalt', 'copper'], new Set())).toEqual(['Co', 'Cp']);
    expect(assignShortCodes(['a', 'aa', 'aaa'], new Set())).toEqual(['A1', 'Aa', 'A2']);
    expect(assignShortCodes(['elerium', 'dilithium'], new Set(['El']))).toEqual(['Ee', 'Di']);
  });

  it('rejects wrong line count or malformed floor lines', () => {
    expect(() => parseFacilitySpec('The first floor contains nothing relevant.')).toThrow(/4 floor lines/);
    expect(() =>
      parseFacilitySpec([
        'The first floor contains a hydrogen generator.',
        'The third floor contains a hydrogen-compatible microchip.',
        'The second floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/second floor/);
    expect(() =>
      parseFacilitySpec([
        'First floor contains nothing relevant.',
        'The second floor contains nothing relevant.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/first floor/);
  });

  it('rejects malformed item phrases, duplicate parts, unmatched parts, empty, and >7 pairs', () => {
    expect(() =>
      parseFacilitySpec([
        'The first floor contains a hydrogen battery.',
        'The second floor contains nothing relevant.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/Invalid item phrase/);

    expect(() =>
      parseFacilitySpec([
        'The first floor contains a hydrogen generator and a hydrogen generator.',
        'The second floor contains a hydrogen-compatible microchip.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/Duplicate generator/);

    expect(() =>
      parseFacilitySpec([
        'The first floor contains a hydrogen generator.',
        'The second floor contains a hydrogen-compatible microchip and a hydrogen-compatible microchip.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/Duplicate microchip/);

    expect(() =>
      parseFacilitySpec([
        'The first floor contains a hydrogen generator.',
        'The second floor contains nothing relevant.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/Unmatched/);

    expect(() =>
      parseFacilitySpec([
        'The first floor contains a hydrogen-compatible microchip.',
        'The second floor contains nothing relevant.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/Unmatched/);

    expect(() =>
      parseFacilitySpec([
        'The first floor contains nothing relevant.',
        'The second floor contains nothing relevant.',
        'The third floor contains nothing relevant.',
        'The fourth floor contains nothing relevant.',
      ].join('\n')),
    ).toThrow(/At least 1/);

    const eightEls = ['aa', 'bb', 'cc', 'dd', 'ee', 'ff', 'gg', 'hh'];
    const tooMany = [
      `The first floor contains ${eightEls.map((e) => `a ${e} generator`).join(', ')}.`,
      `The second floor contains ${eightEls.map((e) => `a ${e}-compatible microchip`).join(', ')}.`,
      'The third floor contains nothing relevant.',
      'The fourth floor contains nothing relevant.',
    ].join('\n');
    expect(() => parseFacilitySpec(tooMany)).toThrow(/At most 7/);
  });
});
