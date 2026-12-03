export type Faction = 'E' | 'G';
export type CombatMode = 'standard' | 'flawless-elf';

export const INITIAL_UNIT_HP = 200;
export const DEFAULT_ATTACK_POWER = 3;
export const MIN_PART2_ATTACK_POWER = 4;
export const DEFAULT_MAX_TRACE_STEPS = 250;

function countFaction(units: readonly UnitSnapshot[], faction: Faction): number {
  let count = 0;
  for (let i = 0; i < units.length; i += 1) {
    if (units[i]!.faction === faction) count += 1;
  }
  return count;
}

function sumHp(units: readonly UnitSnapshot[]): number {
  let total = 0;
  for (let i = 0; i < units.length; i += 1) total += units[i]!.hp;
  return total;
}

/** Immutable snapshot of a single combatant's state. */
export class UnitSnapshot {
  readonly id: number;
  readonly faction: Faction;
  readonly x: number;
  readonly y: number;
  readonly hp: number;
  readonly attackPower: number;

  constructor(id: number, faction: Faction, x: number, y: number, hp: number, attackPower: number) {
    this.id = id;
    this.faction = faction;
    this.x = x;
    this.y = y;
    this.hp = hp;
    this.attackPower = attackPower;
    Object.freeze(this);
  }
}

/** Immutable snapshot of the cavern battlefield at a specific round or terminal point. */
export class BattleSnapshot {
  readonly round: number;
  readonly elfAttackPower: number;
  readonly units: readonly UnitSnapshot[];
  readonly initialElfCount: number;
  readonly initialGoblinCount: number;
  readonly lastEvent: string;

  constructor(
    round: number,
    elfAttackPower: number,
    units: readonly UnitSnapshot[],
    initialElfCount: number,
    initialGoblinCount: number,
    lastEvent: string,
  ) {
    this.round = round;
    this.elfAttackPower = elfAttackPower;
    this.units = Object.freeze([...units]);
    this.initialElfCount = initialElfCount;
    this.initialGoblinCount = initialGoblinCount;
    this.lastEvent = lastEvent;
    Object.freeze(this);
  }

  get elfCount(): number { return countFaction(this.units, 'E'); }
  get goblinCount(): number { return countFaction(this.units, 'G'); }
  get elfDeaths(): number { return this.initialElfCount - this.elfCount; }
  get goblinDeaths(): number { return this.initialGoblinCount - this.goblinCount; }
  get remainingHp(): number { return sumHp(this.units); }
  get outcome(): number { return this.round * this.remainingHp; }
}

/** Immutable summary of a completed or early-aborted battle simulation. */
export class BattleResult {
  readonly fullRounds: number;
  readonly elfAttackPower: number;
  readonly abortedOnElfDeath: boolean;
  readonly units: readonly UnitSnapshot[];
  readonly initialElfCount: number;
  readonly initialGoblinCount: number;

  constructor(
    fullRounds: number,
    elfAttackPower: number,
    abortedOnElfDeath: boolean,
    units: readonly UnitSnapshot[],
    initialElfCount: number,
    initialGoblinCount: number,
  ) {
    this.fullRounds = fullRounds;
    this.elfAttackPower = elfAttackPower;
    this.abortedOnElfDeath = abortedOnElfDeath;
    this.units = Object.freeze([...units]);
    this.initialElfCount = initialElfCount;
    this.initialGoblinCount = initialGoblinCount;
    Object.freeze(this);
  }

  get remainingHp(): number { return sumHp(this.units); }
  get outcome(): number { return this.fullRounds * this.remainingHp; }
  get elfDeaths(): number { return this.initialElfCount - countFaction(this.units, 'E'); }
  get goblinDeaths(): number { return this.initialGoblinCount - countFaction(this.units, 'G'); }

  get winner(): Faction | null {
    const elves = countFaction(this.units, 'E');
    const goblins = countFaction(this.units, 'G');
    if (elves > 0 && goblins === 0) return 'E';
    if (goblins > 0 && elves === 0) return 'G';
    return null;
  }

  get isFlawlessElfWin(): boolean {
    return this.winner === 'E' && this.elfDeaths === 0;
  }
}

/** Immutable record of a single Part 2 Elf attack-power trial. */
export class PowerTrial {
  readonly attackPower: number;
  readonly fullRounds: number;
  readonly elfDeaths: number;
  readonly outcome: number;
  readonly flawless: boolean;

  constructor(attackPower: number, fullRounds: number, elfDeaths: number, outcome: number, flawless: boolean) {
    this.attackPower = attackPower;
    this.fullRounds = fullRounds;
    this.elfDeaths = elfDeaths;
    this.outcome = outcome;
    this.flawless = flawless;
    Object.freeze(this);
  }
}

/** Immutable trace frame consumed by the Day 15 visualizer. */
export class CombatTraceFrame {
  readonly snapshot: BattleSnapshot;
  readonly trials: readonly PowerTrial[];
  readonly targetOutcome: number | null;

  constructor(snapshot: BattleSnapshot, trials: readonly PowerTrial[], targetOutcome: number | null) {
    this.snapshot = snapshot;
    this.trials = Object.freeze([...trials]);
    this.targetOutcome = targetOutcome;
    Object.freeze(this);
  }
}

/** Immutable 1-cell `#`-padded cavern map with initial unit placements. */
export class CaveMap {
  readonly width: number;
  readonly height: number;
  readonly stride: number;
  readonly #walls: Uint8Array;
  readonly initialUnits: readonly UnitSnapshot[];

  constructor(width: number, height: number, stride: number, walls: Uint8Array, initialUnits: readonly UnitSnapshot[]) {
    this.width = width;
    this.height = height;
    this.stride = stride;
    this.#walls = new Uint8Array(walls);
    this.initialUnits = Object.freeze([...initialUnits]);
    Object.freeze(this);
  }

  get elfCount(): number { return countFaction(this.initialUnits, 'E'); }
  get goblinCount(): number { return countFaction(this.initialUnits, 'G'); }

  isWall(x: number, y: number): boolean {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return true;
    return this.#walls[(y + 1) * this.stride + (x + 1)] === 1;
  }

  extractWallsCopy(): Uint8Array {
    return new Uint8Array(this.#walls);
  }
}
