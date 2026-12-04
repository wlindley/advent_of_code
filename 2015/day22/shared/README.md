# 2015 Day 22 Shared Module — Wizard Simulator 20XX

## Consumer Documentation

Provides the spell catalog, strict boss-stat parser, turn-based combat rules, Dijkstra minimum-mana optimizer, independent replay verifier, and interactive canvas visualizer shared across Day 22 parts.

### Exports (`2015/day22/shared/index.ts`)
- Constants & policies: `SPELLS`, `SPELL_BY_ID`, `SHIELD_ARMOR`, `POISON_DAMAGE`, `RECHARGE_MANA`, `DEFAULT_PLAYER_CONFIG`, `NORMAL_POLICY`, `HARD_POLICY`.
- Parsing & validation: `parseBossStats`, `validatePlayerConfig`.
- Combat rules: `tickEffects`, `canCastSpell`, `applySpellCast`, `stepRound`, `replaySpellSequence`.
- Search & solver: `stateKey`, `findOptimalBattle`, `simulateWizardTrace`, `WizardSimulatorSolver`, `DEFAULT_MAX_TRACE_STEPS`.
- UI (`2015/day22/shared/viz/`): `WizardBattleCanvas.tsx`, `WizardBattleVisualizer.tsx`.

---

## Maintainer Documentation

- **Pure domain boundary**: `2015/day22/shared/index.ts` has zero React/DOM imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
- **Exact Dijkstra search**: Every spell has strictly positive mana cost (`53..229`), so expanding states in `MinHeap` order by cumulative `manaSpent` and pushing terminal victories into the heap guarantees the first popped victory is globally optimal.
- **Independent verification**: `replaySpellSequence` validates cast legality and replays every turn phase to emit bounded `BattleTraceFrame` entries.
