# 2016 Day 10 Shared Balance Bots Module

## Consumer / User Documentation

Provides the pure-TypeScript Balance Bots parser, deterministic BFS factory simulator, and query policies shared by Part 1 and Part 2:

- `parseFactorySpec(rawInput)`: parses `value <V> goes to bot <B>` and `bot <B> gives low to (bot|output) <L> and high to (bot|output) <H>` instructions into a frozen `FactorySpec`. Rejects empty input, blank lines, malformed syntax, unsafe integers, and duplicate bot rules.
- `createComparatorPolicy(chipA, chipB)`: constructs a `FactoryQueryPolicy` (`mode: 'comparator'`) that returns the bot ID comparing the normalized `(low, high)` chip pair.
- `createOutputProductPolicy(outputIds)`: constructs a `FactoryQueryPolicy` (`mode: 'output-product'`) that multiplies the first chip delivered to each listed output bin.
- `BalanceBotsSolver(policy)`: `PuzzleSolver<FactorySpec, number, BotTraceFrame>` implementation supporting `parse`, `solve`, and bounded `trace` (capped via `validateMaxSteps` and `sampleTraceIndices`).
- `viz/BalanceBotsVisualizer.tsx` & `viz/FactoryFlowView.tsx`: light-mode interactive step visualizer (imported only by UI layers).

## Developer / Maintainer Documentation

### Module DAG

```
types.ts  <--  parser.ts  <--  factory.ts  <--  index.ts (pure TS, no viz imports)
   ^                               ^
   +-------------------------------+--- viz/FactoryFlowView.tsx <--- viz/BalanceBotsVisualizer.tsx
```

### Key Invariants

1. **Deterministic BFS Order**: Initial `value` assignments are delivered first; bots holding 2 chips are enqueued in ascending bot ID order. Subsequent 2-chip bots are pushed FIFO as chips arrive.
2. **Capacity & Rule Safety**: Any bot receiving more than 2 chips or firing without a routing rule throws immediately.
3. **Immutability**: `FactorySpec`, `BotTransferEvent`, `SimulationResult`, and `BotTraceFrame` snapshots are `Object.freeze`d.
