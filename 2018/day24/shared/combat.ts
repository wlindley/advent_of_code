import type {
  AttackLogEntry,
  BattleOutcome,
  BattleResult,
  BoostProbeSummary,
  CombatGroup,
  MinimumBoostResult,
} from './types';

export interface FighterView {
  readonly group: CombatGroup;
  readonly attackDamage: number;
  readonly units: number;
}
interface MutableFighter {
  readonly group: CombatGroup;
  readonly attackDamage: number;
  units: number;
}
export type RoundObserver = (
  round: number,
  fighters: readonly FighterView[],
  targets: ReadonlyMap<number, number>,
  log: readonly AttackLogEntry[],
  outcome: BattleOutcome | 'ongoing',
) => void;

export const effectivePower = (units: number, attackDamage: number): number => units * attackDamage;
export const damageMultiplier = (attackType: string, defender: CombatGroup): number =>
  defender.immunities.has(attackType) ? 0 : defender.weaknesses.has(attackType) ? 2 : 1;
export const potentialDamage = (units: number, dmg: number, type: string, defender: CombatGroup): number =>
  effectivePower(units, dmg) * damageMultiplier(type, defender);

function validateInputs(groups: readonly CombatGroup[], boost: number): void {
  if (!groups.some((g) => g.army === 'immune-system') || !groups.some((g) => g.army === 'infection')) {
    throw new Error('Combat requires groups from both armies');
  }
  if (!Number.isSafeInteger(boost) || boost < 0) {
    throw new RangeError(`boost must be a non-negative safe integer, got ${boost}`);
  }
}

function pickBestTarget(atk: FighterView, living: readonly FighterView[], targeted: ReadonlySet<number>): FighterView | null {
  let best: FighterView | null = null;
  let bestDmg = 0;
  let bestPower = 0;
  for (const def of living) {
    if (def.group.army === atk.group.army || targeted.has(def.group.id)) continue;
    const dmg = potentialDamage(atk.units, atk.attackDamage, atk.group.attackType, def.group);
    if (dmg === 0) continue;
    const defPower = effectivePower(def.units, def.attackDamage);
    const better =
      best === null ||
      dmg > bestDmg ||
      (dmg === bestDmg && (defPower > bestPower || (defPower === bestPower && def.group.initiative > best.group.initiative)));
    if (better) {
      best = def;
      bestDmg = dmg;
      bestPower = defPower;
    }
  }
  return best;
}

function selectTargets(fighters: readonly FighterView[]): ReadonlyMap<number, number> {
  const living = fighters.filter((f) => f.units > 0);
  const order = [...living].sort(
    (a, b) => effectivePower(b.units, b.attackDamage) - effectivePower(a.units, a.attackDamage) || b.group.initiative - a.group.initiative,
  );
  const targeted = new Set<number>();
  const targets = new Map<number, number>();
  for (const attacker of order) {
    const best = pickBestTarget(attacker, living, targeted);
    if (best !== null) {
      targeted.add(best.group.id);
      targets.set(attacker.group.id, best.group.id);
    }
  }
  return targets;
}

function executeAttacks(
  fighters: readonly MutableFighter[],
  targets: ReadonlyMap<number, number>,
  recordLog: boolean,
): { readonly totalKilled: number; readonly log: readonly AttackLogEntry[] } {
  const byId = new Map(fighters.map((f) => [f.group.id, f]));
  const order = fighters.filter((f) => f.units > 0 && targets.has(f.group.id)).sort((a, b) => b.group.initiative - a.group.initiative);
  let totalKilled = 0;
  const log: AttackLogEntry[] = [];
  for (const atk of order) {
    if (atk.units <= 0) continue;
    const def = byId.get(targets.get(atk.group.id)!)!;
    const dmg = potentialDamage(atk.units, atk.attackDamage, atk.group.attackType, def.group);
    const killed = Math.min(def.units, Math.floor(dmg / def.group.hitPoints));
    def.units -= killed;
    totalKilled += killed;
    if (recordLog) {
      log.push(Object.freeze({
        attackerId: atk.group.id,
        defenderId: def.group.id,
        attackerArmy: atk.group.army,
        attackerGroupNumber: atk.group.groupNumber,
        defenderGroupNumber: def.group.groupNumber,
        damage: dmg,
        killed,
      }));
    }
  }
  return { totalKilled, log: Object.freeze(log) };
}

function countUnits(fighters: readonly FighterView[]): { immuneUnits: number; infectionUnits: number } {
  let immuneUnits = 0;
  let infectionUnits = 0;
  for (const f of fighters) {
    if (f.group.army === 'immune-system') immuneUnits += f.units;
    else infectionUnits += f.units;
  }
  return { immuneUnits, infectionUnits };
}

/** Runs a full combat simulation with optional per-round observer callback. */
export function runCombatSimulation(groups: readonly CombatGroup[], boost: number, onRound: RoundObserver | null): BattleResult {
  validateInputs(groups, boost);
  const fighters: MutableFighter[] = groups.map((g) => ({
    group: g,
    attackDamage: g.attackDamage + (g.army === 'immune-system' ? boost : 0),
    units: g.units,
  }));
  let { immuneUnits, infectionUnits } = countUnits(fighters);
  if (onRound !== null) onRound(0, fighters, new Map(), Object.freeze([]), 'ongoing');
  let round = 0;
  let outcome: BattleOutcome = 'stalemate';
  while (immuneUnits > 0 && infectionUnits > 0) {
    const targets = selectTargets(fighters);
    const { totalKilled, log } = executeAttacks(fighters, targets, onRound !== null);
    round += 1;
    ({ immuneUnits, infectionUnits } = countUnits(fighters));
    const stepOutcome: BattleOutcome | 'ongoing' =
      totalKilled === 0 ? 'stalemate' : infectionUnits === 0 ? 'immune-system' : immuneUnits === 0 ? 'infection' : 'ongoing';
    if (stepOutcome !== 'ongoing') outcome = stepOutcome;
    if (onRound !== null) onRound(round, fighters, targets, log, stepOutcome);
    if (totalKilled === 0) break;
  }
  const winningUnits = outcome === 'immune-system' ? immuneUnits : outcome === 'infection' ? infectionUnits : 0;
  return Object.freeze({ outcome, rounds: round, immuneUnits, infectionUnits, winningUnits });
}

export const simulateBattle = (groups: readonly CombatGroup[], boost: number): BattleResult => runCombatSimulation(groups, boost, null);

export function hasDamageableEnemies(groups: readonly CombatGroup[]): boolean {
  const immuneTypes = new Set(groups.filter((g) => g.army === 'immune-system').map((g) => g.attackType));
  return groups.filter((g) => g.army === 'infection').every((inf) => [...immuneTypes].some((t) => !inf.immunities.has(t)));
}

export function computeSaturationBoost(groups: readonly CombatGroup[]): number {
  let maxInfHp = 0;
  let maxPower = 0;
  for (const g of groups) {
    if (g.army === 'infection') maxInfHp = Math.max(maxInfHp, g.units * g.hitPoints);
    maxPower = Math.max(maxPower, effectivePower(g.units, g.attackDamage));
  }
  return Math.max(maxInfHp, maxPower) + 1;
}

/** Finds the minimum integer boost allowing Immune System to win without stalemate. */
export function findMinimumBoost(groups: readonly CombatGroup[]): MinimumBoostResult {
  validateInputs(groups, 0);
  if (!hasDamageableEnemies(groups)) throw new Error('Immune System cannot damage all Infection groups at any boost');
  const maxBoost = computeSaturationBoost(groups);
  const probes: BoostProbeSummary[] = [];
  for (let boost = 1; boost <= maxBoost; boost += 1) {
    const battle = simulateBattle(groups, boost);
    const remainingUnits = battle.outcome === 'stalemate' ? battle.immuneUnits + battle.infectionUnits : battle.winningUnits;
    probes.push(Object.freeze({ boost, outcome: battle.outcome, rounds: battle.rounds, remainingUnits }));
    if (battle.outcome === 'immune-system') return Object.freeze({ boost, battle, probes: Object.freeze(probes) });
  }
  throw new Error('Immune System cannot win at any boost');
}
