# 2016 Day 6 Part 1 — Signals and Noise

## User Guide

- **Input**: Non-empty newline-separated lines of equal-width lowercase ASCII letters (`^[a-z]+$`).
- **Behavior**: Tallies character frequencies in each column and picks the most frequent character per column (ties broken alphabetically ascending) to recover the signal.
- **Visualizer**: Steps through each column, showing the decoded signal slots, active column highlight, and ranked character frequency bars.

## Developer Notes

- `domain/solver.ts` instantiates `RepetitionCodeSolver(MOST_COMMON_POLICY)` from `../../shared`.
- `index.ts` exports `manifest` with the 16-line official example (`exampleAnswer: 'easter'`).
