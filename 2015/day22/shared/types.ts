export type SpellId = 'magic-missile' | 'drain' | 'shield' | 'poison' | 'recharge';

export interface SpellSpec {
  readonly id: SpellId;
  readonly name: string;
  readonly cost: number;
  readonly damage: number;
  readonly heal: number;
  readonly shieldDuration: number;
  readonly poisonDuration: number;
  readonly rechargeDuration: number;
}

export interface BossStats {
  readonly hitPoints: number;
  readonly damage: number;
}

export interface PlayerConfig {
  readonly hitPoints: number;
  readonly mana: number;
}

export interface CombatState {
  readonly playerHp: number;
  readonly mana: number;
  readonly bossHp: number;
  readonly shieldTimer: number;
  readonly poisonTimer: number;
  readonly rechargeTimer: number;
}

export interface DifficultyPolicy {
  readonly mode: 'normal' | 'hard';
  readonly label: string;
  readonly playerTurnStartHpLoss: number;
}

export type RoundOutcome =
  | {
      readonly kind: 'win';
      readonly manaSpent: number;
      readonly state: CombatState;
      readonly winPhase: 'player-cast' | 'boss-effects' | 'next-player-effects';
    }
  | {
      readonly kind: 'loss';
      readonly lossPhase: 'boss-attack' | 'hard-drain';
    }
  | {
      readonly kind: 'continue';
      readonly manaSpent: number;
      readonly state: CombatState;
    };

export type BattlePhase = 'start' | 'player-turn' | 'boss-turn' | 'victory';

export interface BattleTraceFrame {
  readonly step: number;
  readonly turn: number;
  readonly phase: BattlePhase;
  readonly spellCast: SpellId | null;
  readonly armor: number;
  readonly manaSpent: number;
  readonly state: CombatState;
  readonly events: readonly string[];
}

export interface OptimalBattleResult {
  readonly minManaSpent: number;
  readonly spellSequence: readonly SpellId[];
  readonly statesExplored: number;
  readonly boss: BossStats;
}
