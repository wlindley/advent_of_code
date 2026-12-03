import { simulateBattle, traceBattle, type BattleConfig } from './engine';
import {
  BattleResult,
  BattleSnapshot,
  CaveMap,
  CombatTraceFrame,
  DEFAULT_ATTACK_POWER,
  INITIAL_UNIT_HP,
  MIN_PART2_ATTACK_POWER,
  PowerTrial,
  type CombatMode,
} from './model';

export interface PolicyOutcome {
  readonly battle: BattleResult;
  readonly trials: readonly PowerTrial[];
}

export interface CombatPolicy {
  readonly mode: CombatMode;
  readonly label: string;
  solve(map: CaveMap): PolicyOutcome;
  trace(map: CaveMap, maxSteps: number): readonly CombatTraceFrame[];
}

const STANDARD_CONFIG: BattleConfig = {
  elfAttackPower: DEFAULT_ATTACK_POWER,
  goblinAttackPower: DEFAULT_ATTACK_POWER,
  stopOnElfDeath: false,
};

function wrapTraceFrames(
  snapshots: readonly BattleSnapshot[],
  trials: readonly PowerTrial[],
): readonly CombatTraceFrame[] {
  const lastIndex = snapshots.length - 1;
  const finalOutcome = snapshots[lastIndex]!.outcome;
  return Object.freeze(
    snapshots.map((snap, idx) => new CombatTraceFrame(snap, trials, idx === lastIndex ? finalOutcome : null)),
  );
}

/** Part 1 combat policy: standard AP 3 for all units, fight to elimination. */
export const STANDARD_COMBAT_POLICY: CombatPolicy = {
  mode: 'standard',
  label: 'Standard Combat (AP 3)',
  solve(map: CaveMap): PolicyOutcome {
    return {
      battle: simulateBattle(map, STANDARD_CONFIG),
      trials: Object.freeze([]),
    };
  },
  trace(map: CaveMap, maxSteps: number): readonly CombatTraceFrame[] {
    return wrapTraceFrames(traceBattle(map, STANDARD_CONFIG, maxSteps), []);
  },
};

/** Part 2 combat policy: minimum Elf AP >= 4 yielding a zero-death Elf victory. */
export const FLAWLESS_ELF_POLICY: CombatPolicy = {
  mode: 'flawless-elf',
  label: 'Flawless Elf Victory (AP >= 4)',
  solve(map: CaveMap): PolicyOutcome {
    if (map.elfCount === 0) {
      throw new RangeError('Cave map contains no Elves for flawless Elf victory');
    }
    const trials: PowerTrial[] = [];
    for (let ap = MIN_PART2_ATTACK_POWER; ap <= INITIAL_UNIT_HP; ap += 1) {
      const battle = simulateBattle(map, {
        elfAttackPower: ap,
        goblinAttackPower: DEFAULT_ATTACK_POWER,
        stopOnElfDeath: true,
      });
      trials.push(new PowerTrial(ap, battle.fullRounds, battle.elfDeaths, battle.outcome, battle.isFlawlessElfWin));
      if (battle.isFlawlessElfWin) {
        return { battle, trials: Object.freeze(trials) };
      }
    }
    throw new RangeError(`No flawless Elf victory found up to attack power ${INITIAL_UNIT_HP}`);
  },
  trace(map: CaveMap, maxSteps: number): readonly CombatTraceFrame[] {
    const outcome = this.solve(map);
    const config: BattleConfig = {
      elfAttackPower: outcome.battle.elfAttackPower,
      goblinAttackPower: DEFAULT_ATTACK_POWER,
      stopOnElfDeath: true,
    };
    return wrapTraceFrames(traceBattle(map, config, maxSteps), outcome.trials);
  },
};
