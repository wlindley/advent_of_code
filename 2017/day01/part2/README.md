# AoC 2017 Day 1 — Part 2: Inverse Captcha

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Sums every digit in an even-length circular digit ring matching the digit `N / 2` steps ahead (`HALFWAY_DIGIT_POLICY`).

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`InverseCaptchaSolver(HALFWAY_DIGIT_POLICY)` and `CaptchaVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
