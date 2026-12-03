# 2020 Day 25 Shared Module — Combo Breaker

## Consumer Documentation

Parses RFID card and hotel door public keys modulo `20201227`, recovers both secret loop sizes in `O(√P)` time using Baby-Step Giant-Step (BSGS), derives the shared Diffie-Hellman encryption key, and emits bounded multi-phase playback traces.

- **Public entrypoint**: `index.ts` (`parseHandshakeKeys`, `solveHandshake`, `traceHandshake`, `findDiscreteLog`, `modPow`, `HandshakeKeys`).

## Maintainer Documentation

- **Architecture**: Pure TypeScript with zero DOM/React dependencies; reuses `modInverseBigInt`, `validateMaxSteps`, and `sampleTraceIndices` from `shared/core`.
- **Invariants**: `HandshakeKeys` validates both public keys lie in `[1, 20201226]`; `solveHandshake` builds the `⌈√20201227⌉ = 4495`-entry baby-step table once and reuses it for both keys.
