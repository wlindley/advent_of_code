# 2018 Day 15 Part 2 — Beverage Bandits

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a cavern battle map to compute the battle outcome for the lowest integer Elf attack power (`>= 4`) that wins with zero Elf deaths.

## Maintainer Documentation
- Thin wrapper over `2018/day15/shared` binding `FLAWLESS_ELF_POLICY` into `BeverageBanditsSolver` and `BattleVisualizer`.
- Zero edits to `shared/` or `part1/`.
