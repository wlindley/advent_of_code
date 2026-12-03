import type { Army, CombatGroup } from './types';

const GROUP_REGEX =
  /^(\d+) units each with (\d+) hit points (?:\(([^)]+)\) )?with an attack that does (\d+) ([a-z]+) damage at initiative (\d+)$/;

const MODIFIER_REGEX = /^(weak|immune) to ([a-z]+(?:, [a-z]+)*)$/;

function parsePositiveInt(token: string, label: string): number {
  const value = Number(token);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${token}`);
  }
  return value;
}

function parseHeader(line: string): Army | null {
  if (line === 'Immune System:') return 'immune-system';
  if (line === 'Infection:') return 'infection';
  return null;
}

function parseModifiers(rawMods: string | undefined): {
  readonly weaknesses: ReadonlySet<string>;
  readonly immunities: ReadonlySet<string>;
} {
  const weaknesses = new Set<string>();
  const immunities = new Set<string>();
  if (rawMods === undefined) return { weaknesses, immunities };

  for (const clause of rawMods.split(';')) {
    const trimmed = clause.trim();
    const match = MODIFIER_REGEX.exec(trimmed);
    if (match === null) {
      throw new Error(`Invalid modifier clause: ${trimmed}`);
    }
    const targetSet = match[1] === 'weak' ? weaknesses : immunities;
    if (targetSet.size > 0) {
      throw new Error(`Duplicate ${match[1]} modifier clause`);
    }
    for (const attackType of match[2]!.split(', ')) {
      targetSet.add(attackType);
    }
  }

  for (const attackType of weaknesses) {
    if (immunities.has(attackType)) {
      throw new Error(`Attack type "${attackType}" cannot be both weak and immune`);
    }
  }
  return { weaknesses, immunities };
}

function parseGroupLine(line: string, id: number, army: Army, groupNumber: number): CombatGroup {
  const match = GROUP_REGEX.exec(line);
  if (match === null) {
    throw new Error(`Invalid group line: ${line}`);
  }
  const { weaknesses, immunities } = parseModifiers(match[3]);
  return Object.freeze({
    id,
    army,
    groupNumber,
    units: parsePositiveInt(match[1]!, 'units'),
    hitPoints: parsePositiveInt(match[2]!, 'hitPoints'),
    attackDamage: parsePositiveInt(match[4]!, 'attackDamage'),
    attackType: match[5]!,
    initiative: parsePositiveInt(match[6]!, 'initiative'),
    weaknesses,
    immunities,
  });
}

function validateArmies(seenArmies: ReadonlySet<Army>, armyCounts: Record<Army, number>): void {
  if (seenArmies.size < 2) {
    throw new Error('Input must define both armies');
  }
  if (armyCounts['immune-system'] === 0 || armyCounts.infection === 0) {
    throw new Error('Army cannot be empty');
  }
}

/** Parses AoC 2018 Day 24 army blocks into frozen immutable `CombatGroup` records. */
export function parseCombatGroups(raw: string): readonly CombatGroup[] {
  const seenArmies = new Set<Army>();
  const usedInitiatives = new Set<number>();
  const armyCounts: Record<Army, number> = { 'immune-system': 0, infection: 0 };
  const groups: CombatGroup[] = [];
  let currentArmy: Army | null = null;

  for (const rawLine of raw.replace(/\r/g, '').split('\n')) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    const header = parseHeader(line);
    if (header !== null) {
      if (seenArmies.has(header)) throw new Error(`Duplicate army header: ${line}`);
      seenArmies.add(header);
      currentArmy = header;
      continue;
    }
    if (currentArmy === null) throw new Error(`Group encountered before army header: ${line}`);
    const groupNumber = armyCounts[currentArmy] + 1;
    const group = parseGroupLine(line, groups.length, currentArmy, groupNumber);
    if (usedInitiatives.has(group.initiative)) throw new Error(`Duplicate initiative: ${group.initiative}`);
    usedInitiatives.add(group.initiative);
    armyCounts[currentArmy] = groupNumber;
    groups.push(group);
  }

  validateArmies(seenArmies, armyCounts);
  return Object.freeze(groups);
}
