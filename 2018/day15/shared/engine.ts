import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { BattleResult, BattleSnapshot, CaveMap, UnitSnapshot, type Faction } from './model';
import { BfsScratch, findNextStep } from './pathfinder';

export interface BattleConfig {
  readonly elfAttackPower: number;
  readonly goblinAttackPower: number;
  readonly stopOnElfDeath: boolean;
}

interface ActiveUnit {
  readonly id: number;
  readonly faction: Faction;
  pos: number;
  hp: number;
  readonly attackPower: number;
}

interface ArenaState {
  readonly stride: number;
  readonly dirs: readonly number[];
  readonly walls: Uint8Array;
  readonly unitAt: Int32Array;
  readonly units: readonly ActiveUnit[];
  readonly scratch: BfsScratch;
  readonly elfAttackPower: number;
  readonly initialElfCount: number;
  readonly initialGoblinCount: number;
  aliveElves: number;
  aliveGoblins: number;
  fullRounds: number;
  abortedOnElfDeath: boolean;
  ended: boolean;
}

function createArena(map: CaveMap, config: BattleConfig): ArenaState {
  const walls = map.extractWallsCopy();
  const unitAt = new Int32Array(walls.length).fill(-1);
  const units: ActiveUnit[] = map.initialUnits.map((u) => {
    const pos = (u.y + 1) * map.stride + (u.x + 1);
    unitAt[pos] = u.id;
    return {
      id: u.id,
      faction: u.faction,
      pos,
      hp: u.hp,
      attackPower: u.faction === 'E' ? config.elfAttackPower : config.goblinAttackPower,
    };
  });
  return {
    stride: map.stride,
    dirs: [-map.stride, -1, 1, map.stride],
    walls,
    unitAt,
    units,
    scratch: new BfsScratch(walls.length),
    elfAttackPower: config.elfAttackPower,
    initialElfCount: map.elfCount,
    initialGoblinCount: map.goblinCount,
    aliveElves: map.elfCount,
    aliveGoblins: map.goblinCount,
    fullRounds: 0,
    abortedOnElfDeath: false,
    ended: false,
  };
}

function snapshotUnits(state: ArenaState): readonly UnitSnapshot[] {
  const alive = state.units.filter((u) => u.hp > 0).sort((a, b) => a.pos - b.pos);
  return alive.map((u) => {
    const x = (u.pos % state.stride) - 1;
    const y = Math.floor(u.pos / state.stride) - 1;
    return new UnitSnapshot(u.id, u.faction, x, y, u.hp, u.attackPower);
  });
}

function pickAdjacentEnemy(state: ArenaState, unit: ActiveUnit): ActiveUnit | null {
  let best: ActiveUnit | null = null;
  for (let i = 0; i < 4; i += 1) {
    const id = state.unitAt[unit.pos + state.dirs[i]!]!;
    if (id < 0) continue;
    const candidate = state.units[id]!;
    if (candidate.faction !== unit.faction && (best === null || candidate.hp < best.hp)) {
      best = candidate;
    }
  }
  return best;
}

function collectEnemyCells(state: ArenaState, faction: Faction): number[] {
  const cells: number[] = [];
  for (let i = 0; i < state.units.length; i += 1) {
    const u = state.units[i]!;
    if (u.hp > 0 && u.faction !== faction) cells.push(u.pos);
  }
  return cells;
}

function applyAttack(state: ArenaState, unit: ActiveUnit, target: ActiveUnit, stopOnElfDeath: boolean): void {
  target.hp -= unit.attackPower;
  if (target.hp > 0) return;
  state.unitAt[target.pos] = -1;
  if (target.faction === 'E') {
    state.aliveElves -= 1;
    if (stopOnElfDeath) {
      state.abortedOnElfDeath = true;
      state.ended = true;
    }
  } else {
    state.aliveGoblins -= 1;
  }
}

function executeTurn(state: ArenaState, unit: ActiveUnit, stopOnElfDeath: boolean): boolean {
  let target = pickAdjacentEnemy(state, unit);
  let acted = false;
  if (target === null) {
    const enemies = collectEnemyCells(state, unit.faction);
    const nextStep = findNextStep(state.walls, state.unitAt, state.stride, unit.pos, enemies, state.scratch);
    if (nextStep !== -1) {
      state.unitAt[unit.pos] = -1;
      unit.pos = nextStep;
      state.unitAt[unit.pos] = unit.id;
      acted = true;
      target = pickAdjacentEnemy(state, unit);
    }
  }
  if (target !== null) {
    acted = true;
    applyAttack(state, unit, target, stopOnElfDeath);
  }
  return acted;
}

function runRound(state: ArenaState, stopOnElfDeath: boolean): number {
  const order = state.units.filter((u) => u.hp > 0).sort((a, b) => a.pos - b.pos);
  let actions = 0;
  for (let i = 0; i < order.length; i += 1) {
    const u = order[i]!;
    if (u.hp <= 0) continue;
    const enemyCount = u.faction === 'E' ? state.aliveGoblins : state.aliveElves;
    if (enemyCount === 0) { state.ended = true; return actions; }
    if (executeTurn(state, u, stopOnElfDeath)) actions += 1;
    if (state.ended) return actions;
  }
  if (actions === 0) throw new RangeError('Combat stalemate: no unit can move or attack');
  state.fullRounds += 1;
  return actions;
}

function buildSnapshot(state: ArenaState, lastEvent: string): BattleSnapshot {
  return new BattleSnapshot(
    state.fullRounds, state.elfAttackPower, snapshotUnits(state),
    state.initialElfCount, state.initialGoblinCount, lastEvent,
  );
}

/** Runs a full Beverage Bandits combat simulation and returns the terminal `BattleResult`. */
export function simulateBattle(map: CaveMap, config: BattleConfig): BattleResult {
  const state = createArena(map, config);
  while (!state.ended) runRound(state, config.stopOnElfDeath);
  return new BattleResult(
    state.fullRounds, config.elfAttackPower, state.abortedOnElfDeath,
    snapshotUnits(state), state.initialElfCount, state.initialGoblinCount,
  );
}

/** Simulates combat and returns up to `maxSteps` uniformly sampled `BattleSnapshot` frames. */
export function traceBattle(map: CaveMap, config: BattleConfig, maxSteps: number): readonly BattleSnapshot[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const state = createArena(map, config);
  const frames: BattleSnapshot[] = [buildSnapshot(state, 'Initial positions')];
  while (!state.ended) {
    const prevRounds = state.fullRounds;
    const actions = runRound(state, config.stopOnElfDeath);
    if (state.fullRounds > prevRounds) {
      frames.push(buildSnapshot(state, `After round ${state.fullRounds}`));
    } else if (actions > 0) {
      frames.push(buildSnapshot(state, 'Combat ended'));
    }
  }
  const indices = sampleTraceIndices(frames.length, limit);
  return Object.freeze(indices.map((idx) => frames[idx]!));
}
