# 2020 Day 25 Part 1 — Combo Breaker

## Consumer Documentation

Recovers both secret RFID loop sizes (`7^loop ≡ pk (mod 20201227)`) and derives the shared encryption key (`door_pk^card_loop mod 20201227`).

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: `5764801\n17807724` -> `14897079` (`cardLoopSize = 8`, `doorLoopSize = 11`).

## Maintainer Documentation

- **Architecture**: Thin wrapper delegating to `2020/day25/shared` (`solveHandshake` / `traceHandshake`) paired with a light-mode `HandshakeDiagramSvg` playback visualizer.
