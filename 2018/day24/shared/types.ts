export const DEFAULT_MAX_TRACE_STEPS = 120;
export type Army = 'immune-system' | 'infection';
export type BattleOutcome = Army | 'stalemate';
export type CombatMode = 'unboosted-battle' | 'minimum-boost';

export interface CombatGroup {
  readonly id: number;
  readonly army: Army;
  readonly groupNumber: number;
  readonly units: number;
  readonly hitPoints: number;
  readonly attackDamage: number;
  readonly attackType: string;
  readonly initiative: number;
  readonly weaknesses: ReadonlySet<string>;
  readonly immunities: ReadonlySet<string>;
}

export interface AttackLogEntry {
  readonly attackerId: number;
  readonly defenderId: number;
  readonly attackerArmy: Army;
  readonly attackerGroupNumber: number;
  readonly defenderGroupNumber: number;
  readonly damage: number;
  readonly killed: number;
}

export interface GroupSnapshot {
  readonly id: number;
  readonly army: Army;
  readonly groupNumber: number;
  readonly units: number;
  readonly initialUnits: number;
  readonly hitPoints: number;
  readonly attackDamage: number;
  readonly attackType: string;
  readonly initiative: number;
  readonly effectivePower: number;
  readonly targetId: number | null;
}

export interface BattleResult {
  readonly outcome: BattleOutcome;
  readonly rounds: number;
  readonly immuneUnits: number;
  readonly infectionUnits: number;
  readonly winningUnits: number;
}
export interface BoostProbeSummary {
  readonly boost: number;
  readonly outcome: BattleOutcome;
  readonly rounds: number;
  readonly remainingUnits: number;
}
export interface MinimumBoostResult {
  readonly boost: number;
  readonly battle: BattleResult;
  readonly probes: readonly BoostProbeSummary[];
}

export interface CombatTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: CombatMode;
  readonly round: number;
  readonly boost: number;
  readonly groups: readonly GroupSnapshot[];
  readonly attacks: readonly AttackLogEntry[];
  readonly immuneUnits: number;
  readonly infectionUnits: number;
  readonly outcome: BattleOutcome | 'ongoing';
  readonly boostProbes: readonly BoostProbeSummary[];
  readonly summary: string;
}
