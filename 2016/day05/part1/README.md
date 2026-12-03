# 2016 Day 5 Part 1 — How About a Nice Game of Chess?

## User Guide

- **Input**: A single Door ID string (1–40 printable ASCII characters, no whitespace).
- **Behavior**: Scans indices `0, 1, 2, ...`, hashing `<doorId><index>` with MD5 until 8 digests start with `00000`, collecting each digest's 6th hex digit sequentially.
- **Visualizer**: Steps through the initial blank state and each matching MD5 hit, showing the 8 password slots, matched candidate input, and highlighted MD5 prefix/nibbles.

## Developer Notes

- `domain/solver.ts` binds `SEQUENTIAL_PASSWORD_POLICY`, length `8`, and start index `0` into `DoorPasswordSolver` from `../../shared`.
- `index.ts` exports `manifest` with `exampleInput: 'abc'` and `exampleAnswer: '18f47a30'`.
