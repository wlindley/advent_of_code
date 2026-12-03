export {
  computeSaturationBoost,
  damageMultiplier,
  effectivePower,
  findMinimumBoost,
  hasDamageableEnemies,
  potentialDamage,
  runCombatSimulation,
  simulateBattle,
  type FighterView,
  type RoundObserver,
} from './combat';
export { parseCombatGroups } from './parser';
export {
  ImmuneSystemSolver,
  MINIMUM_BOOST_POLICY,
  UNBOOSTED_BATTLE_POLICY,
  type CombatPolicy,
} from './policies';
export { traceMinimumBoost, traceUnboostedBattle } from './trace';
export {
  DEFAULT_MAX_TRACE_STEPS,
  type Army,
  type AttackLogEntry,
  type BattleOutcome,
  type BattleResult,
  type BoostProbeSummary,
  type CombatGroup,
  type CombatMode,
  type CombatTraceFrame,
  type GroupSnapshot,
  type MinimumBoostResult,
} from './types';
