# 2015 Day 21 Shared Module — RPG Simulator 20XX

## Consumer Documentation

Provides the immutable item shop catalog, boss stat parser, 660-loadout evaluator, policy-parameterized optimizer/solver, and interactive scatter + combat-replay visualizer shared across Day 21 parts.

### Exports (`2015/day21/shared/index.ts`)
- Constants & catalog: `PLAYER_MAX_HP`, `WEAPONS`, `ARMORS`, `RINGS`.
- Domain functions: `parseBossStats`, `enumerateLoadouts`, `findOptimalLoadout`, `simulateBattleTrace`, `assertPositiveInt`.
- Policies & solver: `CHEAPEST_VICTORY_POLICY`, `PRICIEST_DEFEAT_POLICY`, `RpgSimulatorSolver`.
- UI (`2015/day21/shared/viz/RpgShopVisualizer.tsx`): playback-driven combat summary, loadout scatter canvas, and turn log.

---

## Maintainer Documentation

- **Exact `O(1)` combat math**: With `playerNet = max(1, playerDmg - bossArm)` and `bossNet = max(1, bossDmg - playerArm)`, the player needs `ceil(bossHp / playerNet)` attacks and the boss needs `ceil(playerHp / bossNet)` attacks. Because the player attacks first, the player wins if and only if `turnsToWin <= turnsToLose`.
- **Pure domain boundary**: `shared/index.ts` has zero React/DOM imports; `shared/viz/` imports only from `shared/index.ts` and `shared/viz/canvasTokens`.
