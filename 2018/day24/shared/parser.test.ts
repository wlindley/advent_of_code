import { describe, expect, it } from 'vitest';
import { parseCombatGroups } from './parser';

const SAMPLE_INPUT = [
  'Immune System:',
  '17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2',
  '989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3',
  '',
  'Infection:',
  '801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1',
  '4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4',
].join('\r\n');

describe('parseCombatGroups', () => {
  it('parses armies, modifiers in both orders, and returns frozen records', () => {
    const groups = parseCombatGroups(`  ${SAMPLE_INPUT}  \n`);
    expect(groups).toHaveLength(4);
    expect(Object.isFrozen(groups)).toBe(true);
    expect(Object.isFrozen(groups[0])).toBe(true);

    expect(groups[0]).toMatchObject({
      id: 0,
      army: 'immune-system',
      groupNumber: 1,
      units: 17,
      hitPoints: 5390,
      attackDamage: 4507,
      attackType: 'fire',
      initiative: 2,
    });
    expect([...groups[0]!.weaknesses]).toEqual(['radiation', 'bludgeoning']);
    expect(groups[0]!.immunities.size).toBe(0);

    expect(groups[1]).toMatchObject({ id: 1, army: 'immune-system', groupNumber: 2 });
    expect([...groups[1]!.immunities]).toEqual(['fire']);
    expect([...groups[1]!.weaknesses]).toEqual(['bludgeoning', 'slashing']);

    expect(groups[2]).toMatchObject({ id: 2, army: 'infection', groupNumber: 1 });
    expect(groups[3]).toMatchObject({ id: 3, army: 'infection', groupNumber: 2 });
  });

  it('supports groups without modifiers and arbitrary alphabetic attack types', () => {
    const raw = [
      'Infection:',
      '10 units each with 20 hit points with an attack that does 5 plasma damage at initiative 7',
      'Immune System:',
      '12 units each with 30 hit points (immune to plasma) with an attack that does 4 sonic damage at initiative 3',
    ].join('\n');
    const groups = parseCombatGroups(raw);
    expect(groups[0]!.army).toBe('infection');
    expect(groups[0]!.weaknesses.size).toBe(0);
    expect(groups[0]!.immunities.size).toBe(0);
    expect(groups[1]!.immunities.has('plasma')).toBe(true);
  });

  it('rejects group lines before any army header', () => {
    const raw = '10 units each with 20 hit points with an attack that does 5 fire damage at initiative 1';
    expect(() => parseCombatGroups(raw)).toThrow(/before.*header/i);
  });

  it('rejects duplicate army headers', () => {
    const raw = [
      'Immune System:',
      '10 units each with 20 hit points with an attack that does 5 fire damage at initiative 1',
      'Immune System:',
    ].join('\n');
    expect(() => parseCombatGroups(raw)).toThrow(/duplicate.*header/i);
  });

  it('rejects missing or empty armies', () => {
    expect(() => parseCombatGroups('')).toThrow(/both armies/i);
    expect(() =>
      parseCombatGroups(
        'Immune System:\n10 units each with 20 hit points with an attack that does 5 fire damage at initiative 1\nInfection:',
      ),
    ).toThrow(/empty/i);
  });

  it('rejects malformed group lines and non-positive or unsafe integers', () => {
    expect(() => parseCombatGroups('Immune System:\ngarbage line')).toThrow(/invalid group/i);
    expect(() =>
      parseCombatGroups(
        'Immune System:\n0 units each with 20 hit points with an attack that does 5 fire damage at initiative 1\nInfection:\n1 units each with 1 hit points with an attack that does 1 fire damage at initiative 2',
      ),
    ).toThrow(/positive integer/i);
    expect(() =>
      parseCombatGroups(
        'Immune System:\n99999999999999999 units each with 20 hit points with an attack that does 5 fire damage at initiative 1\nInfection:\n1 units each with 1 hit points with an attack that does 1 fire damage at initiative 2',
      ),
    ).toThrow(/positive integer/i);
  });

  it('rejects duplicate initiatives across groups', () => {
    const raw = [
      'Immune System:',
      '10 units each with 20 hit points with an attack that does 5 fire damage at initiative 4',
      'Infection:',
      '10 units each with 20 hit points with an attack that does 5 fire damage at initiative 4',
    ].join('\n');
    expect(() => parseCombatGroups(raw)).toThrow(/duplicate initiative/i);
  });

  it('rejects malformed, duplicate, or overlapping modifier clauses', () => {
    const base = (mods: string) =>
      `Immune System:\n10 units each with 20 hit points (${mods}) with an attack that does 5 fire damage at initiative 1\nInfection:\n5 units each with 10 hit points with an attack that does 2 fire damage at initiative 2`;
    expect(() => parseCombatGroups(base('resistant to fire'))).toThrow(/modifier/i);
    expect(() => parseCombatGroups(base('weak to fire; weak to cold'))).toThrow(/duplicate weak/i);
    expect(() => parseCombatGroups(base('immune to fire; immune to cold'))).toThrow(/duplicate immune/i);
    expect(() => parseCombatGroups(base('weak to fire; immune to fire'))).toThrow(/both weak and immune/i);
  });
});
