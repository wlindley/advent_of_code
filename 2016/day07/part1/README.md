# 2016 Day 7 Part 1 — Internet Protocol Version 7

## User Guide

- **Input**: Non-empty newline-separated IPv7 addresses containing lowercase ASCII letters (`[a-z]`) and non-nested bracketed `[hypernet]` sequences.
- **Behavior**: Counts how many addresses support TLS (at least one 4-character `ABBA` in a supernet segment and zero `ABBA`s in any hypernet segment).
- **Visualizer**: Steps through parsed IPv7 addresses, rendering supernet and `[hypernet]` segments as labeled pills with highlighted ABBA matches, verdict badge, reason, and running supported count.

## Developer Notes

- `domain/solver.ts` instantiates `new Ipv7Solver(TLS_PROTOCOL_POLICY)` from `../../shared`.
- `index.ts` exports `manifest` with the 4 official TLS example addresses (`exampleAnswer: '2'`).
