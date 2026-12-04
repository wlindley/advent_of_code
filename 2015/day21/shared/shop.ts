import type { FighterStats, LoadoutEvaluation, ShopItem } from './types';

function freezeItems(items: readonly ShopItem[]): readonly ShopItem[] {
  return Object.freeze(items.map((item) => Object.freeze(item)));
}

export const WEAPONS: readonly ShopItem[] = freezeItems([
  { name: 'Dagger', slot: 'weapon', cost: 8, damage: 4, armor: 0 },
  { name: 'Shortsword', slot: 'weapon', cost: 10, damage: 5, armor: 0 },
  { name: 'Warhammer', slot: 'weapon', cost: 25, damage: 6, armor: 0 },
  { name: 'Longsword', slot: 'weapon', cost: 40, damage: 7, armor: 0 },
  { name: 'Greataxe', slot: 'weapon', cost: 74, damage: 8, armor: 0 },
]);

export const ARMORS: readonly ShopItem[] = freezeItems([
  { name: 'Leather', slot: 'armor', cost: 13, damage: 0, armor: 1 },
  { name: 'Chainmail', slot: 'armor', cost: 31, damage: 0, armor: 2 },
  { name: 'Splintmail', slot: 'armor', cost: 53, damage: 0, armor: 3 },
  { name: 'Bandedmail', slot: 'armor', cost: 75, damage: 0, armor: 4 },
  { name: 'Platemail', slot: 'armor', cost: 102, damage: 0, armor: 5 },
]);

export const RINGS: readonly ShopItem[] = freezeItems([
  { name: 'Damage +1', slot: 'ring', cost: 25, damage: 1, armor: 0 },
  { name: 'Damage +2', slot: 'ring', cost: 50, damage: 2, armor: 0 },
  { name: 'Damage +3', slot: 'ring', cost: 100, damage: 3, armor: 0 },
  { name: 'Defense +1', slot: 'ring', cost: 20, damage: 0, armor: 1 },
  { name: 'Defense +2', slot: 'ring', cost: 40, damage: 0, armor: 2 },
  { name: 'Defense +3', slot: 'ring', cost: 80, damage: 0, armor: 3 },
]);

function buildRingCombos(rings: readonly ShopItem[]): readonly (readonly ShopItem[])[] {
  const combos: (readonly ShopItem[])[] = [Object.freeze([])];
  for (let i = 0; i < rings.length; i += 1) {
    combos.push(Object.freeze([rings[i]!]));
    for (let j = i + 1; j < rings.length; j += 1) {
      combos.push(Object.freeze([rings[i]!, rings[j]!]));
    }
  }
  return Object.freeze(combos);
}

const ARMOR_CHOICES: readonly (ShopItem | null)[] = Object.freeze([null, ...ARMORS]);
const RING_CHOICES: readonly (readonly ShopItem[])[] = buildRingCombos(RINGS);

type StatKey = 'Hit Points' | 'Damage' | 'Armor';

const STAT_MIN_VALUE: Readonly<Record<StatKey, number>> = {
  'Hit Points': 1,
  Damage: 0,
  Armor: 0,
};

function parseStatLine(line: string): { readonly key: StatKey; readonly value: number } {
  const match = /^([^:]+):\s*(.+)$/.exec(line);
  if (match === null) throw new Error(`Invalid boss stat line: "${line}"`);
  const key = match[1]!.trim();
  const rawVal = match[2]!.trim();
  if (key !== 'Hit Points' && key !== 'Damage' && key !== 'Armor') {
    throw new Error(`Unknown boss stat key: "${key}"`);
  }
  const value = Number(rawVal);
  if (!/^\d+$/.test(rawVal) || value < STAT_MIN_VALUE[key]) {
    throw new Error(`Invalid ${key} value: "${rawVal}"`);
  }
  return { key, value };
}

/** Validates that a numeric parameter is a positive integer. */
export function assertPositiveInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

/** Parses AoC Day 21 boss stat lines (`Hit Points`, `Damage`, `Armor`) in any order. */
export function parseBossStats(input: string): FighterStats {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('Boss stats input cannot be empty');

  const stats = new Map<StatKey, number>();
  for (const line of lines) {
    const { key, value } = parseStatLine(line);
    if (stats.has(key)) throw new Error(`Duplicate boss stat: "${key}"`);
    stats.set(key, value);
  }
  const hp = stats.get('Hit Points');
  const damage = stats.get('Damage');
  const armor = stats.get('Armor');
  if (hp === undefined || damage === undefined || armor === undefined) {
    throw new Error('Missing required boss stat (Hit Points, Damage, or Armor)');
  }
  return Object.freeze({ hp, damage, armor });
}

function evaluateLoadout(
  boss: FighterStats,
  playerHp: number,
  weapon: ShopItem,
  armorItem: ShopItem | null,
  rings: readonly ShopItem[],
): LoadoutEvaluation {
  let cost = weapon.cost + (armorItem?.cost ?? 0);
  let damage = weapon.damage + (armorItem?.damage ?? 0);
  let armor = weapon.armor + (armorItem?.armor ?? 0);
  for (const ring of rings) {
    cost += ring.cost;
    damage += ring.damage;
    armor += ring.armor;
  }
  const playerNet = Math.max(1, damage - boss.armor);
  const bossNet = Math.max(1, boss.damage - armor);
  const turnsToWin = Math.ceil(boss.hp / playerNet);
  const turnsToLose = Math.ceil(playerHp / bossNet);
  return Object.freeze({
    weapon,
    armorItem,
    rings,
    cost,
    damage,
    armor,
    playerWins: turnsToWin <= turnsToLose,
    turnsToWin,
    turnsToLose,
  });
}

/** Enumerates all 660 valid equipment loadouts and evaluates each via O(1) combat math. */
export function enumerateLoadouts(boss: FighterStats, playerHp: number): readonly LoadoutEvaluation[] {
  assertPositiveInt(playerHp, 'playerHp');
  const results: LoadoutEvaluation[] = [];
  for (const weapon of WEAPONS) {
    for (const armorItem of ARMOR_CHOICES) {
      for (const rings of RING_CHOICES) {
        results.push(evaluateLoadout(boss, playerHp, weapon, armorItem, rings));
      }
    }
  }
  return Object.freeze(results);
}
