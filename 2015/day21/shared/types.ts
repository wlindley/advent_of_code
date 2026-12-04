export const PLAYER_MAX_HP = 100;

export type ItemSlot = 'weapon' | 'armor' | 'ring';

export interface ShopItem {
  readonly name: string;
  readonly slot: ItemSlot;
  readonly cost: number;
  readonly damage: number;
  readonly armor: number;
}

export interface FighterStats {
  readonly hp: number;
  readonly damage: number;
  readonly armor: number;
}

export interface LoadoutEvaluation {
  readonly weapon: ShopItem;
  readonly armorItem: ShopItem | null;
  readonly rings: readonly ShopItem[];
  readonly cost: number;
  readonly damage: number;
  readonly armor: number;
  readonly playerWins: boolean;
  readonly turnsToWin: number;
  readonly turnsToLose: number;
}

export interface CombatTurnStep {
  readonly stepIndex: number;
  readonly turn: number;
  readonly actor: 'start' | 'player' | 'boss';
  readonly damageDealt: number;
  readonly playerHp: number;
  readonly bossHp: number;
  readonly optimalLoadout: LoadoutEvaluation;
  readonly totalLoadouts: number;
  readonly matchingLoadouts: number;
}

export interface LoadoutObjectivePolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly targetOutcomeWin: boolean;
  isBetter(candidateCost: number, currentBestCost: number): boolean;
}
