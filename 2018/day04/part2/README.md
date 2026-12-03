# 2018 Day 4 Part 2 — Repose Record (Strategy 2)

## Consumer Documentation

Selects the guard who is most frequently asleep on the same minute during the midnight hour (`00:00`–`00:59`) and returns `guardId * minute`.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: Guard `#99` at minute `45` -> `4455`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `STRATEGY_2_POLICY` from `2018/day04/shared` into `ReposeRecordSolver` and `ReposeVisualizer`, with zero edits to `shared/` or `part1/`.
